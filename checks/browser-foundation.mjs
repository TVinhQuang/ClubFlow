// Build the client first. This suite owns each mock it restarts and its Vite preview.
import assert from 'node:assert/strict';
import {spawn, spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
const clientRoot = new URL('../client/', import.meta.url);
const resolveClient = createRequire(new URL('package.json', clientRoot));
const {preview} = await import(pathToFileURL(resolveClient.resolve('vite')));
const {chromium} = await import(process.env.CLUBFLOW_PLAYWRIGHT ? pathToFileURL(process.env.CLUBFLOW_PLAYWRIGHT) : 'playwright');
const browser = await chromium.launch({headless:true, executablePath:process.env.CLUBFLOW_BROWSER || undefined});
let base, previewServer, mock, closed;
async function restartMock(mode) {
  if (mock) {mock.kill(); await closed;}
  mock = spawn(process.execPath, ['mock/server.mjs'], {
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    env: {...process.env, PORT:'3001', MOCK_MODE:mode},
    stdio: ['ignore','pipe','inherit']
  });
  closed = once(mock, 'exit');
  const [line] = await Promise.race([
    once(mock.stdout,'data'),
    closed.then(() => { throw Error('QA mock exited before listening. Check that port 3001 is free.'); })
  ]);
  assert.match(String(line), /listening on 3001/);
  mock.stdout.resume();
}
const errors=[];
const context=await browser.newContext({locale:'vi-VN'});
await context.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
const page=await context.newPage();
page.setDefaultTimeout(6500);
page.on('pageerror',error=>errors.push(error.message));
async function signIn(email,password) {
  await page.getByLabel('Email',{exact:true}).fill(email+'@clubflow.test');
  await page.getByLabel('Mật khẩu',{exact:true}).fill(password);
  await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();
}
async function logout() {
  await page.getByRole('button',{name:'Đăng xuất'}).click();
  await page.waitForURL(base+'/login');
}
async function fitting() {
  assert.equal(await page.locator('h1').count(),1);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true,page.url());
}
const validated = new Set();
async function validateMarkup() {
  const pathname = new URL(page.url()).pathname;
  if (!process.env.CLUBFLOW_VNU_JAR || validated.has(pathname)) return;
  const result = spawnSync('java', ['-jar', process.env.CLUBFLOW_VNU_JAR, '--errors-only', '-'], {
    input: await page.content(), encoding:'utf8', timeout:30000
  });
  assert.equal(result.status,0,pathname + ': ' + (result.error || result.stderr || result.stdout));
  validated.add(pathname);
}
const link=(name)=>page.getByRole('link',{name,exact:true}).first();
const button=(name)=>page.getByRole('button',{name,exact:true});
const row=(id)=>page.getByRole('row').filter({hasText:id});

async function checkRoutes(routes) {
  for (const width of [360,768,1280]) {
    await page.setViewportSize({width,height:850});
    for (const [path,ready] of routes) {
      await page.goto(base+path);
      await ready().waitFor();
      await fitting();
      if (width===1280) await validateMarkup();
    }
  }
}

async function publishCampaign(deadline, addPosition = false) {
  await page.goto(base+'/executive/campaign');
  await page.getByLabel('Hạn nộp',{exact:true}).fill(deadline);
  if (addPosition) {
    await button('Thêm vị trí').first().click();
    await page.getByLabel('Tên vị trí',{exact:true}).nth(1).fill('Vị trí kiểm thử');
    await page.getByLabel('Chỉ tiêu',{exact:true}).nth(1).fill('1');
    await page.getByLabel('Mô tả công việc',{exact:true}).nth(1).fill('Viết bài cho câu lạc bộ.');
    await page.getByLabel('Yêu cầu',{exact:true}).nth(1).fill('Viết tiếng Việt rõ ràng.');
  }
  await button('Công bố đợt tuyển').click();
  await page.getByText('Đã công bố đợt tuyển.').waitFor();
}

async function assess(applicationId,recommendation) {
  await page.getByRole('link',{name:'Xem hồ sơ và đánh giá '+applicationId}).click();
  await button('Gửi đánh giá').click();
  assert.equal(await page.getByLabel('Điểm (1–5)').getAttribute('aria-invalid'),'true');
  await page.getByLabel('Điểm (1–5)').selectOption('4');
  await page.getByRole('radio',{name:recommendation,exact:true}).check();
  await page.getByLabel('Nhận xét',{exact:true}).fill('Đã hoàn thành buổi phỏng vấn '+applicationId+'.');
  await button('Gửi đánh giá').click();
  await page.getByText(/Đã gửi đánh giá/).waitFor();
}

async function teamFlow() {
  await publishCampaign('2099-11-30T22:00',true);
  await logout();
  await page.goto(base+'/');
  await page.locator('.position').filter({hasText:'Vị trí kiểm thử'}).getByRole('link',{name:'Ứng tuyển'}).click();
  await signIn('studenta','studenta-demo');
  await button('Nộp hồ sơ ứng tuyển').click();
  assert.equal(await page.getByLabel('Mã số sinh viên').getAttribute('aria-invalid'),'true');
  await page.getByLabel('Mã số sinh viên').fill('24127001');
  await page.getByLabel('Email liên hệ').fill('studenta@clubflow.test');
  await page.getByLabel('Ngành học').fill('Kỹ thuật phần mềm');
  await page.getByLabel(/Bài giới thiệu động lực/).fill('Em muốn đóng góp cho các hoạt động của câu lạc bộ.');
  await page.getByLabel(/Tải lên CV/).setInputFiles(fileURLToPath(new URL('../mock/data/sample-cv.pdf',import.meta.url)));
  await button('Nộp hồ sơ ứng tuyển').click();
  await link('Xem chi tiết hồ sơ A09').waitFor();
  await link('Đến Hồ sơ của tôi').click();
  await row('A09').waitFor();
  await row('A01').waitFor();
  await row('A02').waitFor();
  await checkRoutes([
    ['/applicant/apply?position=position-content',()=>link('Xem chi tiết hồ sơ A01')],
    ['/applicant/applications',()=>row('A01')],
    ['/applicant/applications/A01',()=>page.getByText('Chưa có lịch phỏng vấn được xác nhận.')]
  ]);
  await logout();
  await signIn('exec','exec-demo');
  await page.waitForURL(base+'/executive');
  await page.locator('main a[href="/executive/applications"]').click();
  const search=page.getByLabel('Tìm kiếm',{exact:true});
  for (const [id,decision] of [['A01','Cho qua vòng CV'],['A05','Loại hồ sơ'],['A07','Loại hồ sơ'],['A08','Loại hồ sơ'],['A09','Loại hồ sơ']]) {
    await search.fill(id);
    await row(id).getByRole('button',{name:'Xem hồ sơ'}).click();
    if (id==='A01') {
      await fitting();
      await page.getByLabel('Ghi chú nội bộ').fill('Ghi chú kiểm thử nội bộ');
      await button('Lưu ghi chú').click();
      await page.getByText('Đã lưu ghi chú cho A01.').waitFor();
      await validateMarkup();
    }
    await button(decision).click();
    await page.getByText(id==='A01'?'Đã duyệt A01 qua vòng CV.':'Đã loại hồ sơ '+id+'.').waitFor();
    await button('Đóng chi tiết').click();
    assert.equal(await search.inputValue(),id);
  }
  await publishCampaign('2026-11-28T22:00');
  await page.getByRole('navigation',{name:'Các bước tuyển thành viên'}).getByRole('link',{name:/Duyệt hồ sơ/}).click();
  await link('Tiếp tục xếp lịch phỏng vấn').click();
  await button('Tạo lịch nháp').click();
  await page.getByText(/Đã tạo lịch nháp/).waitFor();
  await button('Sửa A01').click();
  await page.getByLabel('Giờ bắt đầu').selectOption('2026-12-01T10:00');
  await page.getByLabel('Phòng',{exact:true}).selectOption('room-i24');
  await button('Áp dụng').click();
  await button('Lưu thay đổi').click();
  await page.getByText('Đã lưu bản nháp.',{exact:true}).waitFor();
  assert.equal(await button('Phê duyệt & xác nhận lịch').isDisabled(),true);
  await button('Giải quyết A01').click();
  await page.getByLabel('Giờ bắt đầu').selectOption('2026-12-01T09:40');
  await page.getByLabel('Phòng',{exact:true}).selectOption('room-i23');
  await button('Áp dụng').click();
  await button('Lưu thay đổi').click();
  await page.getByText('Đã lưu bản nháp.',{exact:true}).waitFor();
  await button('Phê duyệt & xác nhận lịch').click();
  await page.getByText('Đã phê duyệt và xác nhận lịch phỏng vấn.').waitFor();
  await checkRoutes([
    ['/executive/applications',()=>page.getByLabel('Tìm kiếm')],
    ['/executive/schedule',()=>row('A01')],
    ['/executive/results',()=>row('A01')]
  ]);
  await logout();

  await signIn('int-content','int-content-demo');
  await page.waitForURL(base+'/interviewer');
  await page.locator('main a[href="/interviewer/interviews"]').click();
  await assess('A01','Đạt');
  await checkRoutes([
    ['/interviewer/interviews',()=>link('Xem đánh giá A01')],
    ['/interviewer/interviews/A01',()=>page.getByText('Đã hoàn thành buổi phỏng vấn A01.')]
  ]);
  await page.goto(base+'/interviewer/interviews/A02');
  await page.getByText('Buổi phỏng vấn này được giao cho người khác.').waitFor();
  await logout();

  await signIn('int-comms','int-comms-demo');
  await page.waitForURL(base+'/interviewer');
  await page.locator('main a[href="/interviewer/interviews"]').click();
  await assess('A02','Không đạt');
  await validateMarkup();
  await logout();

  await signIn('exec','exec-demo');
  await page.waitForURL(base+'/executive');
  await page.locator('main a[href="/executive/results"]').click();
  await row('A01').getByRole('button',{name:'Đạt (Pass)',exact:true}).click();
  await page.getByText(/Đã ghi nhận kết quả.*A01/).waitFor();
  await row('A02').getByRole('button',{name:'Không đạt (Fail)',exact:true}).click();
  await page.getByText(/Đã ghi nhận kết quả.*A02/).waitFor();
  await button('Công bố kết quả (2)').click();
  await page.getByText(/Đã công bố kết quả cho 2 hồ sơ/).waitFor();
  await logout();

  await signIn('studenta','studenta-demo');
  await page.waitForURL(base+'/applicant');
  await page.locator('main a[href="/applicant/applications"]').click();
  await page.getByRole('heading',{name:'Thông báo (2 chưa đọc)'}).waitFor();
  assert.match(await row('A01').innerText(), /09:40[\s\S]*Đạt/);
  assert.match(await row('A02').innerText(), /10:00[\s\S]*Không đạt/);
  console.log('PASS: C5–C11 from applicant submission through screening, conflict resolution, both assessments and distinct published results.');
}

try {
  await restartMock('normal');
  previewServer = await preview({
    root:fileURLToPath(clientRoot), configLoader:'native', logLevel:'error',
    preview:{host:'127.0.0.1',port:0}
  });
  base = 'http://127.0.0.1:' + previewServer.httpServer.address().port;
  for (const width of [360,768,1280]) {
    await page.setViewportSize({width,height:850});
    await page.goto(base+'/');
    await link('Ứng tuyển').waitFor();
    await fitting();
    await validateMarkup();
  }
  await link('Ứng tuyển').click();
  await signIn('studenta','wrong');
  await page.getByRole('alert').waitFor();
  await validateMarkup();
  await signIn('studenta','studenta-demo');
  await page.waitForURL(base+'/applicant/apply?position=position-content');
  await page.reload();
  await page.getByRole('heading',{level:1,name:'Ứng tuyển'}).waitFor();
  await validateMarkup();
  await page.goto(base+'/executive/campaign');
  await page.waitForURL(base+'/applicant');
  await page.getByRole('link',{name:'Xem đợt tuyển'}).waitFor();
  await validateMarkup();
  await logout();
  await page.reload();
  await page.goto(base+'/executive/setup');
  await signIn('exec','exec-demo');
  await page.waitForURL(base+'/executive/setup');
  await link('Ban điều hành').click();
  await link('Cấu hình phỏng vấn').click();
  await page.waitForURL(base+'/executive/setup');
  const workflow = page.getByRole('navigation',{name:'Các bước tuyển thành viên'});
  await workflow.getByRole('link',{name:/Chuẩn bị đợt tuyển/}).waitFor();
  await page.getByLabel('Thời lượng mỗi buổi').selectOption('30');
  await page.getByRole('button',{name:'Lưu cấu hình'}).click();
  await page.getByText('Đã lưu cấu hình phỏng vấn.').waitFor();
  await page.reload();
  assert.equal(await page.getByLabel('Thời lượng mỗi buổi').inputValue(),'30');
  await page.goto(base+'/executive/campaign');
  const name=page.getByLabel('Tên đợt tuyển',{exact:true});
  const livePreview=page.getByRole('complementary',{name:'Xem trước trang ứng tuyển'});
  await livePreview.waitFor();
  const editorBox=await name.boundingBox();
  const previewBox=await livePreview.boundingBox();
  assert.ok(previewBox.x > editorBox.x + editorBox.width, 'Desktop preview sits beside the campaign form');
  await name.fill('');
  await page.getByRole('button',{name:'Công bố đợt tuyển'}).click();
  assert.equal(await name.getAttribute('aria-invalid'),'true');
  await name.fill('Đợt tuyển thử giao diện');
  await livePreview.getByText('Đợt tuyển thử giao diện',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Thêm ban',exact:true}).click();
  await page.getByRole('button',{name:'Xóa ban',exact:true}).last().click();
  await page.getByRole('button',{name:'Lưu bản nháp'}).click();
  await page.getByText('Đã lưu bản nháp.').waitFor();
  await page.getByRole('button',{name:'Xem trước'}).click();
  await page.getByRole('heading',{name:'Đợt tuyển thử giao diện'}).waitFor();
  await page.getByRole('button',{name:'Quay lại biểu mẫu'}).click();
  await page.getByRole('button',{name:'Công bố đợt tuyển'}).click();
  await page.getByText('Đã công bố đợt tuyển.').waitFor();
  for (const width of [360,768,1280]) {
    await page.setViewportSize({width,height:850});
    for (const [path,label] of [['/executive/campaign','Tên đợt tuyển'],['/executive/setup','Thời lượng mỗi buổi']]) {
      await page.goto(base+path);
      await page.getByLabel(label,{exact:true}).waitFor();
      await fitting();
      await validateMarkup();
    }
  }
  await page.goto(base+'/');
  await page.getByRole('heading',{name:'Đợt tuyển thử giao diện'}).waitFor();
  await logout();
  for (const account of ['int-content','int-comms']) {
    await signIn(account,account+'-demo');
    await page.waitForURL(base+'/interviewer');
    await link('Xem đợt tuyển').waitFor();
    await validateMarkup();
    await page.goto(base+'/executive/setup');
    await page.waitForURL(base+'/interviewer');
    await logout();
  }
  await signIn('exec','exec-demo');
  await page.waitForURL(base+'/executive');
  await link('Cấu hình phỏng vấn').waitFor();
  await validateMarkup();
  await restartMock('slow');
  await page.goto(base+'/executive/setup');
  await page.getByRole('status').filter({hasText:'Đang tải dữ liệu'}).waitFor();
  await page.getByLabel('Thời lượng mỗi buổi').waitFor();
  await restartMock('empty');
  await page.reload();
  await page.getByText('Chưa có người phỏng vấn.').waitFor();
  await page.goto(base+'/');
  await page.getByText('Chưa có ban tuyển thành viên.').waitFor();
  await restartMock('error');
  await page.goto(base+'/executive/campaign');
  await page.getByRole('button',{name:'Thử lại'}).waitFor();
  const beforeRetry = await page.evaluate(()=>performance.timeOrigin);
  await restartMock('normal');
  await page.getByRole('button',{name:'Thử lại'}).click();
  await page.getByLabel('Tên đợt tuyển',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>performance.timeOrigin),beforeRetry);
  await teamFlow();
  assert.deepEqual(errors,[]);
  if (process.env.CLUBFLOW_VNU_JAR) console.log('Nu Html Checker passed for ' + validated.size + ' rendered routes: ' + [...validated].join(', '));
  console.log('PASS: four accounts, C1–C4, feature discovery, role guards, reload, offline resources, three widths, four modes and Retry without reload.');
} catch (error) {
  console.error(page.url(), errors);
  throw error;
} finally {
  if (mock && mock.exitCode === null && mock.signalCode === null) { mock.kill(); await closed; }
  try { await previewServer?.close(); } finally { await browser.close(); }
}
