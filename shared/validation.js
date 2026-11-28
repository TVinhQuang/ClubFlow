// Pure validation is shared by the form and the mock. The mock always rechecks.
export function loginErrors(body) {
  const fields = {};
  if (typeof body.email !== 'string' || !body.email.trim() || body.email.trim().length > 254) fields.email = 'Nhập email (tối đa 254 ký tự).';
  if (typeof body.password !== 'string' || !body.password || body.password.length > 128) fields.password = 'Nhập mật khẩu (tối đa 128 ký tự).';
  return fields;
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return false;
  const date = new Date(value + ':00Z');
  return Number.isFinite(+date) && date.toISOString().slice(0, 16) === value;
}

export function campaignErrors(campaign, publish, expectedId) {
  const errors = {};
  const ids = new Set();
  function identifier(id, path) {
    if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id) || ids.has(id)) errors[path] = 'Mã phải hợp lệ và duy nhất.';
    ids.add(id);
  }
  function text(value, path, limit) {
    if (typeof value !== 'string' || value.length > limit || (publish && !value.trim())) errors[path] = 'Nhập nội dung hợp lệ (tối đa ' + limit + ' ký tự).';
  }
  function rows(value, path) {
    if (Array.isArray(value) && (!publish || value.length)) return value;
    errors[path] = 'Thêm ít nhất một dòng.';
    return [];
  }
  identifier(campaign.id, 'id');
  if (campaign.id !== expectedId) errors.id = 'Sai mã đợt tuyển.';
  for (const field of ['name', 'club']) text(campaign[field], field, 120);
  for (const field of ['description', 'instructions']) text(campaign[field], field, 2000);
  for (const field of ['opensAt', 'closesAt']) {
    if (!(campaign[field] === '' && !publish) && !validDate(campaign[field])) errors[field] = 'Chọn ngày và giờ hợp lệ.';
  }
  if (campaign.opensAt && campaign.closesAt && campaign.opensAt >= campaign.closesAt) errors.closesAt = 'Hạn nộp phải sau giờ mở đơn.';
  rows(campaign.departments, 'departments').forEach((department, i) => {
    const path = 'departments.' + i;
    identifier(department?.id, path + '.id');
    text(department?.name, path + '.name', 120);
    rows(department?.positions, path + '.positions').forEach((position, j) => {
      const key = path + '.positions.' + j;
      identifier(position?.id, key + '.id');
      text(position?.name, key + '.name', 120);
      for (const field of ['description','requirements']) text(position?.[field], key + '.' + field, 2000);
      const quota = position?.quota;
      if (!(quota === null && !publish) && !(Number.isInteger(quota) && quota >= 1 && quota <= 999)) errors[key + '.quota'] = 'Chỉ tiêu phải là số nguyên từ 1 đến 999.';
    });
  });
  return errors;
}

export function setupErrors(settings, {rooms, slots, interviewers, departments}) {
  const errors = {};
  const choices = (ids, options) => Array.isArray(ids) && ids.length > 0 && new Set(ids).size === ids.length && ids.every(id => options.some(item => item.id === id));
  if (![15,20,30].includes(settings.duration)) errors.duration = 'Chọn 15, 20 hoặc 30 phút.';
  if (!choices(settings.roomIds, rooms)) errors.roomIds = 'Chọn ít nhất một phòng hợp lệ.';
  const positions = departments.flatMap(item => item.positions);
  const seen = new Set();
  if (!Array.isArray(settings.assignments)) errors.assignments = 'Danh sách phân công không hợp lệ.';
  else settings.assignments.forEach((item, i) => {
    const path = 'assignments.' + i;
    if (!interviewers.some(person => person.id === item?.interviewerId) || seen.has(item?.interviewerId)) errors[path + '.interviewerId'] = 'Người phỏng vấn không hợp lệ hoặc bị lặp.';
    seen.add(item?.interviewerId);
    if (!choices(item?.positionIds, positions)) errors[path + '.positionIds'] = 'Chọn ít nhất một vị trí hợp lệ.';
    if (!choices(item?.slotIds, slots)) errors[path + '.slotIds'] = 'Chọn ít nhất một khung giờ hợp lệ.';
  });
  return errors;
}
