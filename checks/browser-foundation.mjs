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
