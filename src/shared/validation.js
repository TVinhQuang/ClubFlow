// Pure validation is shared by the form and the mock. The mock always rechecks.
// PostgreSQL text and jsonb cannot hold a NUL character, so a string containing one is invalid input (S1).
const hasNul = value => typeof value === 'string' && value.includes('\u0000');
export function loginErrors(body) {
  const fields = {};
  if (typeof body.email !== 'string' || !body.email.trim() || body.email.trim().length > 254 || hasNul(body.email)) fields.email = 'Nhập email (tối đa 254 ký tự).';
  if (typeof body.password !== 'string' || !body.password || body.password.length > 128) fields.password = 'Nhập mật khẩu (tối đa 128 ký tự).';
  return fields;
}

export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return false;
  const date = new Date(value + ':00Z');
  return Number.isFinite(+date) && date.toISOString().slice(0, 16) === value;
}

export function campaignErrors(campaign, publish, expectedId, interviewStartsAt) {
  // Unknown keys are supplied by the caller, including names such as "__proto__".
  const errors = Object.create(null);
  function checkKeys(record, allowed, prefix = '') {
    if (!record || typeof record !== 'object' || Array.isArray(record)) return;
    for (const key of Object.keys(record)) {
      if (!allowed.includes(key)) errors[prefix + key] = 'Trường không được hỗ trợ.';
    }
  }
  const ids = new Set();
  function identifier(id, path) {
    if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id) || ids.has(id)) errors[path] = 'Mã phải hợp lệ và duy nhất.';
    ids.add(id);
  }
  function text(value, path, limit) {
    if (typeof value !== 'string' || value.length > limit || (publish && !value.trim()) || hasNul(value)) errors[path] = 'Nhập nội dung hợp lệ (tối đa ' + limit + ' ký tự).';
  }
  function rows(value, path) {
    if (Array.isArray(value) && (!publish || value.length)) return value;
    errors[path] = 'Thêm ít nhất một dòng.';
    return [];
  }
  checkKeys(campaign, ['id', 'name', 'club', 'description', 'opensAt', 'closesAt', 'instructions', 'departments']);
  identifier(campaign.id, 'id');
  if (campaign.id !== expectedId) errors.id = 'Sai mã đợt tuyển.';
  for (const field of ['name', 'club']) text(campaign[field], field, 120);
  for (const field of ['description', 'instructions']) text(campaign[field], field, 2000);
  for (const field of ['opensAt', 'closesAt']) {
    if (!(campaign[field] === '' && !publish) && !validDate(campaign[field])) errors[field] = 'Chọn ngày và giờ hợp lệ.';
  }
  if (campaign.opensAt && campaign.closesAt && campaign.opensAt >= campaign.closesAt) errors.closesAt = 'Hạn nộp phải sau giờ mở đơn.';
  if (publish && !errors.closesAt && interviewStartsAt && campaign.closesAt >= interviewStartsAt) {
    errors.closesAt = 'Hạn nộp phải trước giờ phỏng vấn đầu tiên.';
  }
  rows(campaign.departments, 'departments').forEach((department, i) => {
    const path = 'departments.' + i;
    checkKeys(department, ['id', 'name', 'positions'], path + '.');
    identifier(department?.id, path + '.id');
    text(department?.name, path + '.name', 120);
    rows(department?.positions, path + '.positions').forEach((position, j) => {
      const key = path + '.positions.' + j;
      checkKeys(position, ['id', 'name', 'quota', 'description', 'requirements'], key + '.');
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

export const MAX_CV_BYTES = 5 * 1024 * 1024;
export const MAX_MOTIVATION_WORDS = 300;

export function countWords(text) {
  if (typeof text !== 'string') return 0;
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function applicationErrors(input, { positions = [], slots = [], file = null } = {}) {
  const errors = {};
  const str = (key, label, max) => {
    const val = typeof input?.[key] === 'string' ? input[key].trim() : '';
    if (!val || val.length > max || hasNul(val)) errors[key] = `Nhập ${label} hợp lệ (tối đa ${max} ký tự).`;
    return val;
  };
  str('studentName', 'họ và tên', 120);
  str('studentId', 'mã số sinh viên', 40);
  const email = str('email', 'email', 254);
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Nhập địa chỉ email hợp lệ.';
  }
  str('year', 'năm học', 40);
  str('major', 'ngành học', 120);

  const posId = typeof input?.positionId === 'string' ? input.positionId.trim() : '';
  if (!posId || (positions.length && !positions.some(p => p.id === posId))) {
    errors.positionId = 'Chọn vị trí ứng tuyển hợp lệ.';
  }

  const motivation = typeof input?.motivation === 'string' ? input.motivation.trim() : '';
  const words = countWords(motivation);
  if (!motivation || hasNul(motivation)) {
    errors.motivation = 'Nhập bài giới thiệu động lực.';
  } else if (words > MAX_MOTIVATION_WORDS) {
    errors.motivation = `Bài động lực tối đa ${MAX_MOTIVATION_WORDS} từ (hiện tại ${words} từ).`;
  }

  const slotIds = Array.isArray(input?.slotIds) ? input.slotIds : [];
  if (!slotIds.length || new Set(slotIds).size !== slotIds.length || (slots.length && !slotIds.every(id => slots.some(s => s.id === id)))) {
    errors.slotIds = 'Chọn ít nhất một khung giờ phỏng vấn phù hợp.';
  }

  if (!file || !file.name) {
    errors.cv = 'Đính kèm CV định dạng PDF (tối đa 5 MB).';
  } else {
    const isPdfName = /\.pdf$/i.test(file.name);
    const isPdfType = !file.type || file.type === 'application/pdf';
    if (!isPdfName || !isPdfType) {
      errors.cv = 'CV phải là tệp định dạng PDF (.pdf).';
    } else if (file.size <= 0) {
      errors.cv = 'Tệp CV không được để trống.';
    } else if (file.size > MAX_CV_BYTES) {
      errors.cv = 'Dung lượng CV tối đa 5 MB.';
    }
  }

  return errors;
}
