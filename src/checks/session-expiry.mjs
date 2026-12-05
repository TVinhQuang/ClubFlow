import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

// Run against the built client served with its /api proxy and a seeded demo backend.
const base = new URL(process.argv[2] ?? 'http://127.0.0.1:4173');
const { chromium } = await import(process.env.CLUBFLOW_PLAYWRIGHT
  ? pathToFileURL(process.env.CLUBFLOW_PLAYWRIGHT) : 'playwright');
const browser = await chromium.launch({ executablePath: process.env.CLUBFLOW_BROWSER || undefined });
try {
  const page = await browser.newPage();
  await page.goto(new URL('/executive/setup', base).href);
  await page.getByLabel('Email', { exact: true }).fill('exec@clubflow.test');
  await page.getByLabel('Mật khẩu', { exact: true }).fill('exec-demo');
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
  await page.getByLabel('Thời lượng mỗi buổi').waitFor();
  const route = '**/api/campaigns/current/interview-setup';
  await page.route(route, request => request.fulfill({
    status: 401, contentType: 'application/json',
    body: JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Phiên đăng nhập đã hết hạn.', fields: {} } })
  }));
  const expired = page.waitForResponse(r => r.url().endsWith('/interview-setup') && r.status() === 401);
  await page.reload();
  await expired;
  try {
    await page.waitForURL(url => url.pathname === '/login', { timeout: 5000 });
  } catch (cause) {
    throw new Error('After an authenticated API returned 401, expected /login but stayed on ' + new URL(page.url()).pathname, { cause });
  }
  await page.getByText(/hết hạn|đăng nhập lại/i).first().waitFor();
  assert.equal(await page.getByRole('button', { name: 'Đăng xuất' }).count(), 0);
  console.log('PASS: expired session returns to sign-in with a message.');
} finally {
  await browser.close();
}
