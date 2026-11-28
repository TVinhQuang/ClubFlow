import http from 'node:http';
import {readFile, readdir} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import {ApiError, readJson} from './http.mjs';

const dataDir = new URL('./data/', import.meta.url);
const routeDir = new URL('./routes/', import.meta.url);
const state = {};
for (const file of (await readdir(dataDir)).sort().filter(name => name.endsWith('.json'))) {
  state[file.slice(0,-5)] = JSON.parse(await readFile(new URL(file,dataDir),'utf8'));
}
const routes = [];
const signatures = new Set();
for (const file of (await readdir(routeDir)).sort().filter(name => name.endsWith('.mjs'))) {
  const module = await import(new URL(file,routeDir));
  for (const route of module.default) {
    if (!Array.isArray(route.roles) || typeof route.handle !== 'function' || !route.path.startsWith('/api/')) throw Error('Invalid route in ' + file);
    const parts = route.path.split('/');
    const signature = route.method + ' ' + parts.map(p => p.startsWith(':') ? ':' : p).join('/');
    if (signatures.has(signature)) throw Error('Duplicate route: ' + signature);
    signatures.add(signature);
    routes.push({...route, parts});
  }
}
routes.sort((a,b) => a.parts.filter(p=>p.startsWith(':')).length - b.parts.filter(p=>p.startsWith(':')).length);
const modes = ['normal','slow','error','empty'];
const mode = process.env.MOCK_MODE || 'normal';
if (!modes.includes(mode)) throw Error('Unknown MOCK_MODE: ' + mode);
function match(method, pathname) {
  const parts = pathname.split('/');
  for (const route of routes) {
    if (route.method !== method || route.parts.length !== parts.length) continue;
    const params = Object.create(null);
    const matches = route.parts.every((part,i) => {
      if (!part.startsWith(':')) return part === parts[i];
      params[part.slice(1)] = parts[i];
      return Boolean(parts[i]);
    });
    if (matches) return {route, params};
  }
  throw new ApiError(404,'NOT_FOUND','Không tìm thấy tài nguyên.');
}
const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  const login = request.method === 'POST' && url.pathname === '/api/auth/login';
  response.once('finish', () => console.log(request.method, url.pathname, response.statusCode));
  try {
    await delay(mode === 'slow' ? 2000 : 150);
    if (mode === 'error' && !login) throw new ApiError(500,'SERVER_ERROR','Máy chủ tạm thời gặp lỗi.');
    const {route, params} = match(request.method, url.pathname);
    const header = request.headers.authorization;
    const account = state.accounts.find(a => header === 'Bearer demo-' + a.id);
    if (route.roles.length && !account) throw new ApiError(401,'UNAUTHORIZED','Vui lòng đăng nhập.');
    if (route.roles.length && !route.roles.includes(account.role)) throw new ApiError(403,'FORBIDDEN','Bạn không có quyền truy cập.');
    const user = account ? {id:account.id, name:account.name, role:account.role} : null;
    const result = await route.handle({request, url, params, user, state, json:() => readJson(request)});
    if (result instanceof Response) {
      response.writeHead(result.status, Object.fromEntries(result.headers));
      if (mode === 'empty' && result.headers.get('content-type')?.includes('application/json')) {
        response.end(JSON.stringify(await result.json(), emptyLists));
      } else response.end(Buffer.from(await result.arrayBuffer()));
    } else {
      response.writeHead(route.status ?? 200, {'Content-Type':'application/json; charset=utf-8'});
      response.end(JSON.stringify(result, mode === 'empty' && !login ? emptyLists : undefined));
    }
  } catch (err) {
    const known = err instanceof ApiError;
    if (!known) console.error(err);
    response.writeHead(known ? err.status : 500, {'Content-Type':'application/json; charset=utf-8'});
    response.end(JSON.stringify({error:{code:known ? err.code : 'SERVER_ERROR', message:known ? err.message : 'Lỗi máy chủ.', fields:known ? err.fields : {}}}));
  }
});
function emptyLists(key, value) { return Array.isArray(value) ? [] : value; }
const port = Number(process.env.PORT ?? 3001);
server.listen(port, () => console.log('ClubFlow mock (' + mode + ') listening on ' + server.address().port));
