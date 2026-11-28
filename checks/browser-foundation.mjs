// Run against a fresh mock on port 3001 and a Vite preview. Optional local QA dependency.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const {chromium} = await import(process.env.CLUBFLOW_PLAYWRIGHT ? pathToFileURL(process.env.CLUBFLOW_PLAYWRIGHT) : 'playwright');
const browser = await chromium.launch({headless:true, executablePath:process.env.CLUBFLOW_BROWSER || undefined});
const base=process.env.CLUBFLOW_PREVIEW || 'http://127.0.0.1:4173';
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
const link=(name)=>page.getByRole('link',{name,exact:true}).first();
try {
  for (const width of [360,768,1280]) {
    await page.setViewportSize({width,height:850});
    await page.goto(base+'/');
    await link('Ứng tuyển').waitFor();
    await fitting();
  }
  await link('Ứng tuyển').click();
  await signIn('studenta','wrong');
  await page.getByRole('alert').waitFor();
  await signIn('studenta','studenta-demo');
  await page.waitForURL(base+'/applicant/apply?position=position-content');
  await page.reload();
  await page.getByRole('heading',{level:1,name:'Ứng tuyển'}).waitFor();
  await page.goto(base+'/executive/campaign');
  await page.waitForURL(base+'/applicant');
  await logout();
  await page.reload();
  await page.goto(base+'/executive/setup');
  await signIn('exec','exec-demo');
  await page.waitForURL(base+'/executive/setup');
  await page.getByLabel('Thời lượng mỗi buổi').selectOption('30');
  await page.getByRole('button',{name:'Lưu cấu hình'}).click();
  await page.getByText('Đã lưu cấu hình phỏng vấn.').waitFor();
  await page.reload();
  assert.equal(await page.getByLabel('Thời lượng mỗi buổi').inputValue(),'30');
  await page.goto(base+'/executive/campaign');
  const name=page.getByLabel('Tên đợt tuyển',{exact:true});
  await name.fill('');
  await page.getByRole('button',{name:'Công bố đợt tuyển'}).click();
  assert.equal(await name.getAttribute('aria-invalid'),'true');
  await name.fill('Đợt tuyển thử giao diện');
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
    }
  }
  await page.goto(base+'/');
  await page.getByRole('heading',{name:'Đợt tuyển thử giao diện'}).waitFor();
  await logout();
  for (const account of ['int-content','int-comms']) {
    await signIn(account,account+'-demo');
    await page.waitForURL(base+'/interviewer');
    await page.goto(base+'/executive/setup');
    await page.waitForURL(base+'/interviewer');
    await logout();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: four demo accounts, return URL, role guards, reload, C1–C4, offline resources and three widths.');
} catch (error) {console.error(page.url(), await page.locator('body').innerText(), errors);throw error;} finally {await browser.close();}
