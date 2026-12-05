import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { base, restartServer } from '../server/test/http-fixture.mjs';

const client = new URL('../client/', import.meta.url);
const resolveClient = createRequire(new URL('package.json', client));
const { preview } = await import(pathToFileURL(resolveClient.resolve('vite')));
const { chromium } = await import(process.env.CLUBFLOW_PLAYWRIGHT
  ? pathToFileURL(process.env.CLUBFLOW_PLAYWRIGHT) : 'playwright');

async function signIn(page, name, password = name + '-demo') {
  await page.getByLabel('Email', { exact: true }).fill(name + '@clubflow.test');
  await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
}

test('C1–C4 public campaign, role redirects, publication, setup and sign-in after an Express restart', async t => {
  const site = await preview({
    root: fileURLToPath(client), configLoader: 'native',
    preview: { host: '127.0.0.1', port: 0, proxy: { '/api': base } }
  });
  t.after(() => site.close());
  const url = 'http://127.0.0.1:' + site.httpServer.address().port;
  const browser = await chromium.launch({ executablePath: process.env.CLUBFLOW_BROWSER || undefined });
  t.after(() => browser.close());
  const visitor = await browser.newPage();
  const editor = await browser.newPage();
  const original = 'Tuyển thành viên mùa Thu 2026';
  const published = 'Tuyển thành viên cho ban nội dung';
  const publicHeading = name => visitor.getByRole('heading', { name, exact: true });
  await visitor.goto(url);
  await publicHeading(original).waitFor();
  const apply = visitor.getByRole('link', { name: 'Ứng tuyển', exact: true }).first();
  const positionUrl = await apply.getAttribute('href');
  assert.equal(positionUrl, '/applicant/apply?position=position-content');
  await apply.click();
  await signIn(visitor, 'studenta', 'incorrect');
  await visitor.getByRole('alert').filter({ hasText: 'Email hoặc mật khẩu chưa đúng.' }).waitFor();
  await signIn(visitor, 'studenta');
  await visitor.waitForURL(url + positionUrl);
  await visitor.goto(url + '/executive/campaign');
  await visitor.waitForURL(url + '/applicant');
  await visitor.getByRole('button', { name: 'Đăng xuất' }).click();
  await signIn(visitor, 'int-content');
  await visitor.waitForURL(url + '/interviewer');
  await visitor.goto(url + '/executive/setup');
  await visitor.waitForURL(url + '/interviewer');
  await visitor.getByRole('button', { name: 'Đăng xuất' }).click();
  await visitor.waitForURL(url + '/login');

  await editor.goto(url + '/executive/campaign');
  await signIn(editor, 'exec');
  const name = editor.getByLabel('Tên đợt tuyển', { exact: true });
  await name.fill(published);
  await editor.getByRole('button', { name: 'Lưu bản nháp' }).click();
  await editor.getByText('Đã lưu bản nháp.', { exact: true }).waitFor();
  await editor.reload();
  assert.equal(await name.inputValue(), published);
  await visitor.goto(url);
  await publicHeading(original).waitFor();
  assert.equal(await publicHeading(published).count(), 0);
  await editor.getByRole('button', { name: 'Công bố đợt tuyển' }).click();
  await editor.getByText('Đã công bố đợt tuyển.', { exact: true }).waitFor();
  await visitor.reload();
  await publicHeading(published).waitFor();

  await editor.goto(url + '/executive/setup');
  const duration = editor.getByLabel('Thời lượng mỗi buổi');
  assert.equal(await duration.inputValue(), '20');
  await duration.selectOption('30');
  await editor.getByRole('button', { name: 'Lưu cấu hình', exact: true }).click();
  await editor.getByText('Đã lưu cấu hình phỏng vấn.', { exact: true }).waitFor();

  await restartServer({ signingKey: randomBytes(32).toString('hex'), port: new URL(base).port });
  const refused = editor.waitForResponse(response =>
    new URL(response.url()).pathname === '/api/campaigns/current/interview-setup' && response.status() === 401);
  await editor.reload();
  await refused;
  await editor.waitForURL(url + '/login');
  await editor.getByRole('alert').filter({ hasText: 'Vui lòng đăng nhập lại.' }).waitFor();
  await signIn(editor, 'exec');
  await editor.waitForURL(url + '/executive/setup');
  assert.equal(await duration.inputValue(), '30');
  await visitor.reload();
  await publicHeading(published).waitFor();
});
