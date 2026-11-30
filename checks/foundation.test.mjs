import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFile,spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';
import {requireCampaign, sendResult} from '../mock/http.mjs';
const root = fileURLToPath(new URL('../',import.meta.url));
async function withMock(mode, run) {
  const child = spawn(process.execPath,['mock/server.mjs'],{cwd:root,env:{...process.env,MOCK_MODE:mode,PORT:'0'},stdio:['ignore','pipe','inherit']});
  const closed = once(child,'exit');
  try {
    const [line] = await Promise.race([once(child.stdout,'data'),closed.then(() => {throw Error('Mock failed to start');})]);
    const base = 'http://127.0.0.1:' + /listening on (\d+)/.exec(String(line))[1];
    await run(base);
  } finally {child.kill(); await closed;}
}
test('official contract, including response values', () => withMock('normal', async base => {
  const {stdout} = await promisify(execFile)(process.execPath,['checks/contract-check.mjs','--base',base],{cwd:root});
  process.stdout.write(stdout);
  const fileEndpoints = new Set(['/api/applications/export?search=A01&sort=oldest','/api/applications/A01/cv']);
  let endpoint;
  for (const line of stdout.split(/\r?\n/)) {
    if (/^PASS\s/.test(line)) endpoint = /\sGET (\S+) → 200/.exec(line)?.[1];
    const note = /^\s+note\s*:\s*(.*)/.exec(line)?.[1];
    if (!note || note.includes('stand-in')) continue;
    // The official parser treats any documented body as JSON. Separate tests verify file bytes.
    if (note.startsWith('the example shows no body, the answer has ') && fileEndpoints.delete(endpoint)) continue;
    assert.fail('Unexpected contract response value: '+line);
  }
  assert.equal(fileEndpoints.size,0,'The checker must exercise both successful file responses.');
}));
test('draft is isolated from publication; invalid publish is atomic', () => withMock('normal',async base => {
  const path = base + '/api/campaigns/current';
  const original = (await (await fetch(path)).json()).campaign;
  const headers = {Authorization:'Bearer demo-u-exec','Content-Type':'application/json'};
  const changed = {...original,name:''};
  assert.equal((await fetch(path + '/draft',{method:'PUT',headers,body:JSON.stringify(changed)})).status,200);
  assert.equal((await fetch(path + '/publish',{method:'POST',headers,body:JSON.stringify(changed)})).status,400);
  assert.deepEqual((await (await fetch(path)).json()).campaign,original);
  const tooLate = await fetch(path + '/publish',{
    method:'POST',headers,body:JSON.stringify({...original,closesAt:'2026-12-01T09:00'})
  });
  assert.equal(tooLate.status,400);
  assert.match((await tooLate.json()).error.fields.closesAt,/trước giờ phỏng vấn/);
  assert.deepEqual((await (await fetch(path)).json()).campaign,original);
  assert.equal((await fetch(path + '/draft')).status,401);
}));
test('demo clock advances only for an Executive and never moves backwards', () => withMock('normal',async base => {
  const step = (role, now) => fetch(base + '/api/demo/clock', {
    method:'PATCH', headers:{Authorization:'Bearer demo-' + role,'Content-Type':'application/json'},
    body:JSON.stringify({now})
  });
  assert.equal((await step('u-studenta','2026-11-30T22:01')).status,403);
  const advanced = await step('u-exec','2026-11-30T22:01');
  assert.equal(advanced.status,200);
  assert.deepEqual(await advanced.json(),{now:'2026-11-30T22:01'});
  const earlier = await step('u-exec','2026-11-30T12:00');
  assert.equal(earlier.status,400);
  const invalid = await step('u-exec','2026-11-31T12:00');
  assert.equal(invalid.status,400);
}));
test('same token after restarting in slow, error and empty modes', async () => {
  let token;
  await withMock('error',async base => {
    const signed = await fetch(base + '/api/auth/login',{method:'POST',body:JSON.stringify({email:'exec@clubflow.test',password:'exec-demo'})});
    token = (await signed.json()).token;
    assert.ok(token);
    assert.equal((await fetch(base + '/api/campaigns/current')).status,500);
  });
  for (const mode of ['slow','empty','normal']) await withMock(mode,async base => {
    const start = Date.now();
    const result = await fetch(base + '/api/campaigns/current/draft',{headers:{Authorization:'Bearer ' + token}});
    assert.equal(result.status,200);
    const {campaign} = await result.json();
    assert.equal(campaign.id,'campaign-media-2026');
    assert.equal(campaign.departments.length === 0,mode === 'empty');
    if (mode === 'slow') assert.ok(Date.now()-start >= 1900);
  });
});
test('schedule confirmation locks campaign writes', () => {
  const state = {campaign:{draft:{id:'test'},confirmed:true}};
  assert.throws(()=>requireCampaign(state,'current',true),err=>err.status===409);
  assert.equal(requireCampaign(state,'current').confirmed,true);
});

test('team handlers can return a CSV or a Response with a nested list in empty mode', async () => {
  const capture = {
    writeHead(status, headers) { this.status = status; this.headers = new Headers(headers); },
    end(body) { this.body = body; }
  };
  const csv = 'Hồ sơ,Vị trí\r\nA01,Nội dung';
  await sendResult(capture, new Response(csv, {
    status: 200, headers: {'Content-Type':'text/csv; charset=utf-8', 'Content-Disposition':'attachment; filename="applications.csv"'}
  }), 200, true);
  assert.equal(Buffer.from(capture.body).toString(), csv);
  assert.match(capture.headers.get('content-disposition'), /applications\.csv/);
  const payload = JSON.stringify({page:{items:['A01','A02']}});
  await sendResult(capture, new Response(payload, {
    status:201, headers:{'content-type':'application/json','content-length':String(Buffer.byteLength(payload))}
  }), 200, true);
  assert.equal(capture.status,201);
  assert.deepEqual(JSON.parse(capture.body),{page:{items:[]}});
  const length = capture.headers.get('content-length');
  assert.ok(length === null || Number(length) === Buffer.byteLength(capture.body));
});
