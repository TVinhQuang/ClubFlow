export class ApiError extends Error {
  constructor(status, message, fields = {}, code) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}
export async function request(path, {token, method='GET', body, signal} = {}) {
  if (!path.startsWith('/api/')) throw Error('Use a documented relative /api/ path.');
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  const multipart = body instanceof FormData;
  if (body !== undefined && !multipart) headers['Content-Type'] = 'application/json';
  const res = await fetch(path,{method,headers,signal,body:body === undefined || multipart ? body : JSON.stringify(body)});
  if (!res.ok) {
    const payload = await res.json().catch(() => null);
    throw new ApiError(res.status,payload?.error?.message || 'Không tải được dữ liệu.',payload?.error?.fields,payload?.error?.code);
  }
  if (res.status === 204) return null;
  return res.headers.get('content-type')?.includes('application/json') ? res.json() : res.blob();
}
