// Run from the application root with a built client and a disposable PostgreSQL DATABASE_URL.
// Each case goes through Express in a new seeded schema. No shared demo state.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {base, login, json} from '../server/test/http-fixture.mjs';

const {chromium} = await import(process.env.CLUBFLOW_PLAYWRIGHT
  ? pathToFileURL(process.env.CLUBFLOW_PLAYWRIGHT) : 'playwright');
const client = fileURLToPath(new URL('../client/', import.meta.url));
const resolveClient = createRequire(new URL('../client/package.json', import.meta.url));
const {preview} = await import(pathToFileURL(resolveClient.resolve('vite')));
const cv = fileURLToPath(new URL('../mock/data/sample-cv.pdf', import.meta.url));
const button = (page, name) => page.getByRole('button', {name, exact:true});
const row = (page, id) => page.locator('tbody tr').filter({hasText:id});
const dialog = page => page.getByRole('dialog');

async function launch(t) {
  const site = await preview({root:client, configLoader:'native',
    preview:{host:'127.0.0.1', port:0, proxy:{'/api':base}}});
  t.after(() => site.close());
  const url = 'http://127.0.0.1:' + site.httpServer.address().port;
  const browser = await chromium.launch({executablePath:process.env.CLUBFLOW_BROWSER || undefined});
  t.after(() => browser.close());
  const errors = [];
  t.after(() => assert.deepEqual(errors, []));
  async function open(path, name='exec') {
    const page = await browser.newPage({viewport:{width:1440,height:960}});
    page.setDefaultTimeout(6500);
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url+path);
    await page.getByLabel('Email', {exact:true}).fill(name+'@clubflow.test');
    await page.getByLabel('Mật khẩu', {exact:true}).fill(name+'-demo');
    await button(page, 'Đăng nhập').click();
    await page.waitForURL(url+path);
    return page;
  }
  const {token} = await login('exec');
  const read = path => json(path, token);
  async function send(path, method, body, auth=token) {
    const headers = {authorization:'Bearer '+auth, 'content-type':'application/json'};
    const res = await fetch(base+'/api'+path, {method, headers, body:JSON.stringify(body)});
    assert.ok(res.ok, method+' '+path+' answered '+res.status);
    return res.json();
  }
  return {open, read, send};
}

function assessedSchedule() {
  execFileSync(process.execPath, ['checks/contract-check.mjs','--base',base,'--only','07-interviews.md','--strict-values']);
}

test('R3 F5 a duplicate from another window opens the original application without a reload', async t => {
  const {open,read} = await launch(t);
  async function form() {
    const page = await open('/applicant/apply?position=position-comms','studentb');
    await page.getByLabel('Mã số sinh viên').fill('QA-555');
    await page.getByLabel('Email liên hệ').fill('studentb@clubflow.test');
    await page.getByLabel('Ngành học').fill('Audit');
    await page.locator('#apply-motivation').fill('I like testing.');
    await page.locator('input[type=file]').setInputFiles(cv);
    return page;
  }
  const a = await form(), b = await form();
  for (const [page,status] of [[a,201],[b,409]]) {
    const [r] = await Promise.all([
      page.waitForResponse(r => r.request().method()==='POST' && r.url().endsWith('/applications')),
      button(page,'Nộp hồ sơ ứng tuyển').click()
    ]);
    assert.equal(r.status(),status);
    if (status===409) assert.equal((await r.json()).error.code,'DUPLICATE');
    await page.locator('a[href="/applicant/applications/A10"]').waitFor();
    assert.equal(await button(page,'Nộp hồ sơ ứng tuyển').count(),0);
  }
  assert.equal((await read('/applications?search=A10')).total,1);
});

test('R4 F7 the decision includes the unsaved note and does not change the other application', async t => {
  const {open,read} = await launch(t);
  const p = await open('/executive/applications');
  const other = await read('/applications/A02');
  await p.locator('#review-search').fill('A01');
  await button(row(p,'A01'),'Xem hồ sơ').click();
  for (const [label,status] of [['Cho qua vòng CV','shortlisted'],['Loại hồ sơ','rejected']]) {
    const note = 'Audit note '+status;
    await p.locator('#drawer-internal-note').fill(note);
    const [response] = await Promise.all([
      p.waitForResponse(r => r.request().method()==='PATCH' && r.url().endsWith('/A01/screening')),
      button(p,label).click()
    ]);
    assert.equal(response.status(),200);
    const {application} = await read('/applications/A01');
    assert.equal(application.status,status);
    assert.equal(application.internalNote,note);
    assert.deepEqual(await read('/applications/A02'),other);
  }
});

test('F7 canceling close retains the edited note and the list fits a 375 px viewport', async t => {
  const {open} = await launch(t);
  const p = await open('/executive/applications');
  await p.setViewportSize({width:375,height:812});
  await button(p,'Xem hồ sơ').first().click();
  await p.locator('#drawer-internal-note').fill('Keep me');
  await button(p,'Đóng chi tiết').click();
  await button(dialog(p),'Tiếp tục sửa').click();
  assert.equal(await p.locator('#drawer-internal-note').inputValue(),'Keep me');
  await p.keyboard.press('Escape');
  await button(dialog(p),'Bỏ thay đổi').click();
  await p.locator('#drawer-internal-note').waitFor({state:'hidden'});
  assert.ok(await p.locator('.apps-table-wrap').evaluate(el => el.scrollWidth<=el.clientWidth+1));
});

test('F7 removing the last pending item of page two also disables Previous', async t => {
  const {open,send} = await launch(t);
  for (const id of ['A02','A03']) await send('/applications/'+id+'/screening','PATCH',{status:'submitted'});
  const p = await open('/executive/applications');
  await p.getByRole('button',{name:/Chờ duyệt.*6/}).click();
  await p.getByText('Trang 1 / 2').waitFor();
  await button(p,'Trang sau').click();
  await p.getByText('Trang 2 / 2').waitFor();
  await button(p,'Xem hồ sơ').click();
  await button(p,'Loại hồ sơ').click();
  await p.getByText('Trang 1 / 1').waitFor();
  assert.ok(await button(p,'Trang trước').isDisabled());
  assert.ok(await button(p,'Trang sau').isDisabled());
});

const schedule = '/campaigns/current/schedule';
const settings = {date:'2026-12-01',windowStart:'09:00',windowEnd:'11:00',duration:20};

test('R7 F8 changed rooms make old placements visibly stale and keep confirmation locked', async t => {
  const {open,read,send} = await launch(t);
  const setup = '/campaigns/current/interview-setup';
  const inputs = (await read(setup)).settings;
  const draft = await send(schedule+'/generate','POST',settings);
  const target = draft.rows.find(r => r.roomId);
  await send(setup,'PUT',{...inputs,roomIds:inputs.roomIds.filter(id => id!==target.roomId)});
  const p = await open('/executive/schedule');
  const text = await row(p,target.applicationId).first().innerText();
  assert.doesNotMatch(text,/Đề xuất/);
  assert.match(text,/Cần xếp lại/);
  assert.ok(await button(p,'Phê duyệt & xác nhận lịch').isDisabled());
});

test('R7 F9 only the Executive advances the real clock, cancel keeps the draft editable', async t => {
  const {open,read,send} = await launch(t);
  for (const id of ['A01','A05','A07','A08']) await send('/applications/'+id+'/screening','PATCH',{status:'rejected'});
  await send(schedule+'/generate','POST',settings);
  const p = await open('/executive/schedule');
  const confirm = button(p,'Phê duyệt & xác nhận lịch');
  await confirm.waitFor();
  assert.ok(await confirm.isDisabled());
  await button(p,'Đồng hồ demo').click();
  await button(dialog(p),'Sau hạn nộp').click();
  const time = dialog(p).locator('input[type=datetime-local]');
  assert.equal(await time.inputValue(),'2026-11-30T22:01');
  assert.equal((await read(schedule)).review.applicationsClosed,false);
  await button(dialog(p),'Áp dụng thời gian').click();
  await confirm.click();
  await button(dialog(p),'Hủy').click();
  assert.equal((await read(schedule)).confirmed,false);
  await confirm.click();
  await button(dialog(p),'Xác nhận và khóa lịch').click();
  await p.getByText('Đã phê duyệt và xác nhận lịch phỏng vấn.').waitFor();
  const state = await read(schedule);
  assert.equal(state.confirmed,true);
  await button(p,'Đồng hồ demo').click();
  await button(dialog(p),'Sau phỏng vấn').click();
  const last = state.rows.map(r=>r.endsAt).sort().at(-1);
  assert.ok(await time.inputValue()>last);
  await time.fill('2026-11-30T11:00');
  await button(dialog(p),'Áp dụng thời gian').click();
  await dialog(p).getByText(/chỉ có thể tiến/).waitFor();
  await button(dialog(p),'Sau phỏng vấn').click();
  await button(dialog(p),'Áp dụng thời gian').click();
  await dialog(p).waitFor({state:'hidden'});
  const interviewer = await open('/interviewer/interviews/A03','int-content');
  await interviewer.locator('textarea').waitFor();
  assert.equal(await button(interviewer,'Đồng hồ demo').count(),0);
});

test('R8 F11 a second Executive cannot add hidden results to the first publication', async t => {
  const {open,read,send} = await launch(t);
  assessedSchedule();
  const it = await login('int-content');
  await send('/interviews/A03/assessment','POST',{rating:5,recommendation:'pass',summary:'QA review. '.repeat(64)},it.token);
  const first = await open('/executive/results');
  await button(row(first,'A01'),'Đạt (Pass)').click();
  const publish = button(first,'Công bố kết quả (1)');
  await publish.waitFor();
  const second = await open('/executive/results');
  await button(row(second,'A03'),'Không đạt (Fail)').click();
  await button(second,'Công bố kết quả (2)').waitFor();
  await publish.click();
  await button(dialog(first),'Hủy').click();
  assert.equal((await read('/applications/A01')).application.outcomePublished,false);
  await publish.click();
  const summary = await dialog(first).innerText();
  assert.match(summary,/A01/);
  assert.doesNotMatch(summary,/A03/);
  const [response] = await Promise.all([
    first.waitForResponse(r=>r.url().endsWith('/outcomes/publish')),
    button(dialog(first),'Xác nhận công bố').click()
  ]);
  assert.deepEqual(response.request().postDataJSON(),{applicationIds:['A01']});
  assert.equal((await response.json()).publishedCount,1);
  assert.equal((await read('/applications/A03')).application.outcomePublished,false);
  const a = await login('studenta');
  assert.deepEqual((await json('/notifications',a.token)).notifications.map(n=>n.applicationId),['A01']);
});

test('F6 F11 both applicant pages show the interviewer, only the Executive sees the assessment', async t => {
  const {open,read,send} = await launch(t);
  assessedSchedule();
  const it = await login('int-content');
  const summary = 'A detailed assessment. '.repeat(35)+'End of review';
  await send('/interviews/A03/assessment','POST',{rating:5,recommendation:'fail',summary},it.token);
  const name = (await read('/applications/A01')).application.interview.interviewerName;
  const p = await open('/applicant/applications','studenta');
  assert.ok((await row(p,'A01').innerText()).includes(name));
  assert.equal(await button(p,'Đồng hồ demo').count(),0);
  await p.goto(new URL('/applicant/applications/A01',p.url()).href);
  await p.getByText(name,{exact:false}).first().waitFor();
  const results = await open('/executive/results');
  const target = row(results,'A03');
  const text = await target.innerText();
  assert.ok(text.includes(name) && text.includes('5/5') && text.includes('Đề xuất không đạt'));
  assert.ok(!text.includes('End of review'));
  await target.getByText('Xem đầy đủ').click();
  assert.ok((await target.innerText()).includes('End of review'));
});

test('F11 the Executive can reach the 51st shortlisted application through the real API', async t => {
  const {open,read,send} = await launch(t);
  const {campaign} = await read('/campaigns/current/draft');
  const positions = campaign.departments[0].positions;
  const extra = Array.from({length:48},(_,i)=>({...positions[0],id:'audit-'+i,name:'Audit '+i}));
  positions.push(...extra);
  await send('/campaigns/current/publish','POST',campaign);
  const {token} = await login('studentb');
  const file = new Blob([await readFile(cv)],{type:'application/pdf'});
  for (const pos of extra) {
    const body = new FormData();
    const fields = {positionId:pos.id,studentName:'Student B',studentId:'QA-B',email:'studentb@clubflow.test',
      year:'2',major:'Testing',motivation:'QA',slotIds:'["slot-am1"]'};
    for (const [key,value] of Object.entries(fields)) body.set(key,value);
    body.set('cv',file,'test.pdf');
    const res = await fetch(base+'/api/applications',{method:'POST',headers:{authorization:'Bearer '+token},body});
    assert.equal(res.status,201);
    const {application} = await res.json();
    await send('/applications/'+application.id+'/screening','PATCH',{status:'shortlisted'});
  }
  const p = await open('/executive/results');
  await p.locator('tbody tr').first().waitFor();
  const seen = new Set();
  for (let page=1; page<=51; page++) {
    const ids = await p.locator('tbody tr td:first-child').allTextContents();
    for (const id of ids) seen.add(id.trim());
    const next = button(p,'Trang sau');
    if (!(await next.count()) || await next.isDisabled()) break;
    await next.click();
    await p.getByText(new RegExp('Trang '+(page+1)+' /')).waitFor();
  }
  assert.equal(seen.size,51);
});

test('R2 Express returns Vietnamese JSON and filter errors with the contracted codes', async () => {
  const {token} = await login('exec');
  const headers = {authorization:'Bearer '+token,'content-type':'application/json'};
  const bad = await fetch(base+'/api/applications/A01/screening',{method:'PATCH',body:'{',headers});
  assert.equal(bad.status,400);
  const {error} = await bad.json();
  assert.equal(error.code,'BAD_JSON');
  assert.match(error.message,/hợp lệ/);
  const invalid = await fetch(base+'/api/applications?sort=other',{headers});
  assert.equal(invalid.status,400);
  const result = await invalid.json();
  assert.equal(result.error.code,'VALIDATION');
  assert.match(result.error.fields.sort,/sắp xếp/i);
});
