export class ApiError extends Error {
  constructor(status, code, message, fields = {}) {
    super(message);
    Object.assign(this, {status, code, fields});
  }
}
export function validate(fields) {
  if (Object.keys(fields).length) throw new ApiError(400, 'VALIDATION', 'Kiểm tra các trường được đánh dấu.', fields);
}
export async function readJson(request) {
  let size = 0;
  const parts = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 1024 * 1024) throw new ApiError(400, 'BAD_JSON', 'Dữ liệu quá lớn.');
    parts.push(chunk);
  }
  try {
    const body = JSON.parse(Buffer.concat(parts).toString());
    if (body && typeof body === 'object' && !Array.isArray(body)) return body;
  } catch { /* Return the common error shape. */ }
  throw new ApiError(400, 'BAD_JSON', 'Cần một đối tượng JSON hợp lệ.');
}
export function requireCampaign(state, id, writing = false) {
  const record = state.campaign;
  if (id !== 'current' && id !== record.draft.id) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy đợt tuyển.');
  if (writing && record.confirmed) throw new ApiError(409, 'LOCKED', 'Lịch đã xác nhận. Đợt tuyển hiện chỉ đọc.');
  return record;
}

export async function sendResult(response, result, status, empty) {
  const emptyLists = (_key, value) => Array.isArray(value) ? [] : value;
  if (result instanceof Response) {
    const headers = new Headers(result.headers);
    let body;
    if (empty && result.body && headers.get('content-type')?.includes('application/json')) {
      body = JSON.stringify(await result.json(), emptyLists);
      headers.delete('content-length');
    } else {
      body = Buffer.from(await result.arrayBuffer());
    }
    response.writeHead(result.status, Object.fromEntries(headers));
    response.end(body);
    return;
  }
  const body = JSON.stringify(result, empty ? emptyLists : undefined);
  response.writeHead(status, {'Content-Type':'application/json; charset=utf-8'});
  response.end(body);
}
