// Build the client first. This suite owns each mock it restarts and its Vite preview.
import assert from 'node:assert/strict';
import {spawn, spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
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
async function signIn(email,password,tab=page) {
  await tab.getByLabel('Email',{exact:true}).fill(email+'@clubflow.test');
  await tab.getByLabel('Mật khẩu',{exact:true}).fill(password);
  await tab.getByRole('button',{name:'Đăng nhập',exact:true}).click();
}
async function logout() {
  await page.getByRole('button',{name:'Đăng xuất'}).click();
  await page.waitForURL(base+'/login');
}
async function fitting(tab=page) {
  const problems=await tab.evaluate(()=>{
    const main=document.querySelector('main');
    const modal=document.querySelector('dialog:modal');
    const visible=node=>node.getClientRects().length && getComputedStyle(node).visibility==='visible';
    const problems=[];
    if (document.querySelectorAll('main').length!==1 || main.querySelectorAll('h1').length!==1) problems.push('expected one main landmark and one h1');
    if (document.documentElement.scrollWidth>document.documentElement.clientWidth) problems.push('horizontal document overflow');
    let previous=modal?1:0;
    for (const node of (modal||main).querySelectorAll('h1,h2,h3,h4,h5,h6')) {
      if (!visible(node)) continue;
      const level=Number(node.tagName.slice(1));
      if (previous && level>previous+1) problems.push('skipped heading before '+node.textContent.trim());
      previous=level;
    }
    for (const node of (modal||main).querySelectorAll('input:not([type="hidden"]), select, textarea')) {
      if (!visible(node)) continue;
      if (![...node.labels].some(visible)) problems.push('input lacks a visible label: '+node.id);
    }
    if (innerWidth===360) {
      for (const node of (modal||document).querySelectorAll('button, a[href], label.check')) {
        if (!visible(node) || node.classList.contains('skip-link') || node === document.activeElement && node.matches(':active')) continue;
        const height=node.getBoundingClientRect().height;
        if (height<43.9) problems.push('tap target '+height.toFixed(1)+'px: '+(node.getAttribute('aria-label')||node.textContent.trim()));
      }
    }
    return problems;
  });
  assert.deepEqual(problems,[],tab.url()+' at '+tab.viewportSize().width+'px: '+problems.join(' | '));
}

async function checkMockModes() {
  const campaign=/CLB Truyền thông HCMUS/;
  const interviews=/Lịch phỏng vấn chưa được xác nhận/;
  const beforeConfirmation=/Hồ sơ này chưa có buổi phỏng vấn đã xác nhận/;
  const cases=[
    ['/',null,/Hướng dẫn ứng tuyển/,/Chưa có ban tuyển thành viên/],
    ['/executive','exec',campaign,campaign],
    ['/executive/campaign','exec',/Tên đợt tuyển/,/Chưa có ban nào/],
    ['/executive/setup','exec',/Thời lượng mỗi buổi/,/Chưa có người phỏng vấn/],
    ['/executive/applications','exec',/Tìm kiếm/,/Không có hồ sơ nào phù hợp/],
    ['/executive/schedule','exec',/Tạo lịch nháp/,/Chưa có hồ sơ nào qua vòng CV để xếp lịch/],
    ['/executive/results','exec',/Chưa công bố/,/Chưa có hồ sơ nào qua vòng CV để ghi nhận kết quả/],
    ['/applicant','studenta',campaign,campaign],
    ['/applicant/apply?position=position-content','studenta',/Bạn đã nộp hồ sơ A01/,/Chưa có vị trí tuyển/],
    ['/applicant/applications','studenta',/A01/,/Bạn chưa có hồ sơ nào/],
    ['/applicant/applications/A01','studenta',/Thông tin ứng viên/,/Thông tin ứng viên/],
    ['/applicant/applications/A02','studenta',/Thông tin ứng viên/,/Thông tin ứng viên/],
    ['/interviewer','int-content',campaign,campaign],
    ['/interviewer/interviews','int-content',interviews,interviews],
    ['/interviewer/interviews/A01','int-content',beforeConfirmation,beforeConfirmation],
    ['/interviewer/interviews/A02','int-comms',beforeConfirmation,beforeConfirmation]
  ];
  const tabs=[];
  const view=(tab,text)=>tab.locator('main').getByText(text).first();
  const navigate=(tab,path)=>tab.goto(base+path,{waitUntil:'domcontentloaded'});
  async function onTabs(check) {
    for (let index=0;index<tabs.length;index+=4) {
      await Promise.all(tabs.slice(index,index+4).map(check));
    }
  }
  try {
    // Each tab signs in through the real UI and keeps its session across mock restarts.
    for (const [path,account,normal,empty] of cases) {
      const tab=await context.newPage();
      tab.setDefaultTimeout(10000);
      tab.on('pageerror',error=>errors.push(error.message));
      tabs.push({tab,path,account,normal,empty});
    }
    await onTabs(async ({tab,account})=>{
      if (!account) return;
      await navigate(tab,'/login');
      await signIn(account,account+'-demo',tab);
      await tab.waitForURL(url=>url.pathname!=='/login');
      await view(tab,campaign).waitFor();
    });
    await restartMock('slow');
    await onTabs(async ({tab,path,normal})=>{
      await navigate(tab,path);
      await view(tab,/Đang tải dữ liệu/).waitFor();
      await view(tab,normal).waitFor();
      await view(tab,/Đang tải dữ liệu/).waitFor({state:'hidden'});
    });
    await restartMock('empty');
    await onTabs(async ({tab,path,empty})=>{
      await navigate(tab,path);
      try {
        await view(tab,empty).waitFor();
      } catch (error) {
        throw new Error('Empty mode '+path+': '+(await tab.locator('main').innerText()),{cause:error});
      }
      const stats=tab.locator('.apps-stat-value,.sch-stat-value');
      for (const value of await stats.allTextContents()) assert.equal(value,'0',path);
      await view(tab,/Đang tải dữ liệu/).waitFor({state:'hidden'});
    });
    await restartMock('error');
    const failure=tab=>tab.getByRole('alert').filter({hasText:'Máy chủ tạm thời gặp lỗi.'});
    await onTabs(async ({tab,path})=>{
      await navigate(tab,path);
      await failure(tab).first().getByRole('button',{name:'Thử lại'}).waitFor();
      if (path==='/applicant/applications') {
        await failure(tab).nth(1).getByRole('button',{name:'Thử lại'}).waitFor();
      }
    });
    await restartMock('normal');
    await onTabs(async ({tab,path,normal})=>{
      const origin=await tab.evaluate(()=>performance.timeOrigin);
      const retries=path==='/applicant/applications'?2:1;
      for (let index=retries-1;index>=0;index--) {
        await failure(tab).nth(index).getByRole('button',{name:'Thử lại'}).click();
      }
      await view(tab,normal).waitFor();
      await failure(tab).first().waitFor({state:'hidden'});
      assert.equal(await tab.evaluate(()=>performance.timeOrigin),origin,path);
    });
    for (const width of [360,768,1280]) {
      await onTabs(async ({tab})=>{
        await tab.setViewportSize({width,height:850});
        await fitting(tab);
      });
    }
    console.log('PASS: slow, empty, error and Retry without reload on '+cases.length+' data routes.');
  } finally {
    await Promise.all(tabs.map(({tab})=>tab.close()));
  }
}
const validated = new Set();
async function validateMarkup(state='') {
  const pathname = new URL(page.url()).pathname;
  const checked = state ? pathname+' ('+state+')' : pathname;
  if (!process.env.CLUBFLOW_VNU_JAR || validated.has(checked)) return;
  const result = spawnSync('java', ['-jar', process.env.CLUBFLOW_VNU_JAR, '--errors-only', '-'], {
    input: await page.content(), encoding:'utf8', timeout:30000
  });
  assert.equal(result.status,0,checked + ': ' + (result.error || result.stderr || result.stdout));
  validated.add(checked);
}
const link=(name)=>page.getByRole('link',{name,exact:true}).first();
const button=(name)=>page.getByRole('button',{name,exact:true});
const row=(id)=>page.getByRole('row').filter({hasText:id});

async function expectFieldError(control,message) {
  assert.equal(await control.getAttribute('aria-invalid'),'true');
  const error=await control.evaluate(node=>(node.getAttribute('aria-describedby')||'').split(/\s+/)
    .map(id=>document.getElementById(id)?.textContent).filter(Boolean).join(' '));
  assert.match(error,message);
}

async function rejectWrite(path,method,fields,action) {
  const pattern=url=>url.pathname===path;
  let intercepted=0;
  const handler=async route=>{
    if (route.request().method()!==method) return route.fallback();
    intercepted++;
    await route.fulfill({status:400,json:{error:{code:'VALIDATION',message:'Kiểm tra các trường được đánh dấu.',fields}}});
  };
  await page.route(pattern,handler);
  try {
    await action();
    assert.equal(intercepted,1,path);
  } finally {
    await page.unroute(pattern,handler);
  }
}

async function checkDownload(name,pattern) {
  const [download]=await Promise.all([page.waitForEvent('download'),button(name).click()]);
  assert.match(download.suggestedFilename(),/\.csv$/);
  const chunks=[];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const text=Buffer.concat(chunks).toString('utf8');
  assert.match(text,pattern);
  await download.delete();
  return text;
}

async function fitOpenState() {
  for (const width of [360,768,1280]) {
    await page.setViewportSize({width,height:850});
    await fitting();
  }
}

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

async function publishCampaign() {
  await page.goto(base+'/executive/campaign');
  const deadline=page.getByLabel('Hạn nộp',{exact:true});
  await deadline.fill('2026-12-01T09:00');
  await button('Công bố đợt tuyển').click();
  await expectFieldError(deadline,/trước giờ phỏng vấn/);
  await deadline.fill('2026-11-30T22:00');
  await button('Thêm vị trí').first().click();
  await page.getByLabel('Tên vị trí',{exact:true}).nth(1).fill('Vị trí kiểm thử');
  const quota=page.getByLabel('Chỉ tiêu',{exact:true}).nth(1);
  await quota.fill('0');
  await page.getByLabel('Mô tả công việc',{exact:true}).nth(1).fill('Viết bài cho câu lạc bộ.');
  await page.getByLabel('Yêu cầu',{exact:true}).nth(1).fill('Viết tiếng Việt rõ ràng.');
  await button('Công bố đợt tuyển').click();
  await expectFieldError(quota,/chỉ tiêu/i);
  assert.equal(await page.getByLabel('Chỉ tiêu',{exact:true}).first().getAttribute('aria-invalid'),'false');
  await quota.fill('1');
  await rejectWrite('/api/campaigns/current/publish','POST',{'departments.0.positions.1.quota':'Chỉ tiêu do API từ chối.'},async()=>{
    await button('Công bố đợt tuyển').click();
    await page.getByText('Chỉ tiêu do API từ chối.',{exact:true}).waitFor();
    await expectFieldError(quota,/API từ chối/);
    assert.equal(await quota.inputValue(),'1');
  });
  await button('Công bố đợt tuyển').click();
  await page.getByText('Đã công bố đợt tuyển.').waitFor();
}

async function advanceDemoClock(now) {
  const login=await context.request.post(base+'/api/auth/login',{
    data:{email:'exec@clubflow.test',password:'exec-demo'}
  });
  assert.equal(login.status(),200);
  const {token}=await login.json();
  const response=await context.request.patch(base+'/api/demo/clock',{
    headers:{Authorization:'Bearer '+token},data:{now}
  });
  assert.equal(response.status(),200);
  assert.deepEqual(await response.json(),{now});
}

async function assess(applicationId,recommendation) {
  await page.getByRole('link',{name:'Xem hồ sơ và đánh giá '+applicationId}).click();
  if (applicationId==='A01') {
    await page.getByText(/Có thể gửi đánh giá sau khi buổi phỏng vấn kết thúc/).waitFor();
    assert.equal(await button('Gửi đánh giá').count(),0);
    await advanceDemoClock('2026-12-01T11:00');
    await button('Kiểm tra lại').click();
    await button('Gửi đánh giá').waitFor();
  }
  const [cv]=await Promise.all([
    page.waitForResponse(response=>new URL(response.url()).pathname==='/api/applications/'+applicationId+'/cv'),
    button('Mở CV (PDF)').click()
  ]);
  assert.equal(cv.status(),200);
  assert.equal(cv.headers()['content-type'],'application/pdf');
  await button('Gửi đánh giá').click();
  assert.equal(await page.getByLabel('Điểm (1–5)').getAttribute('aria-invalid'),'true');
  await page.getByLabel('Điểm (1–5)').selectOption('4');
  await page.getByRole('radio',{name:recommendation,exact:true}).check();
  await page.getByLabel('Nhận xét',{exact:true}).fill('Đã hoàn thành buổi phỏng vấn '+applicationId+'.');
  if (applicationId==='A01') {
    const summary=page.getByLabel('Nhận xét',{exact:true});
    await rejectWrite('/api/interviews/A01/assessment','POST',{summary:'Nhận xét do API từ chối.'},async()=>{
      await button('Gửi đánh giá').click();
      await page.getByText('Nhận xét do API từ chối.',{exact:true}).waitFor();
      await expectFieldError(summary,/API từ chối/);
      assert.match(await summary.inputValue(),/A01/);
    });
    await fitOpenState();
    await validateMarkup('assessment form');
  }
  await button('Gửi đánh giá').click();
  await page.getByText(/Đã gửi đánh giá/).waitFor();
}

async function teamFlow() {
  await publishCampaign();
  await logout();
  await page.goto(base+'/');
  await page.locator('.position').filter({hasText:'Vị trí kiểm thử'}).getByRole('link',{name:'Ứng tuyển'}).click();
  await signIn('studenta','studenta-demo');
  await button('Nộp hồ sơ ứng tuyển').click();
  assert.equal(await page.getByLabel('Mã số sinh viên').getAttribute('aria-invalid'),'true');
  await page.getByLabel('Mã số sinh viên').fill('24127001');
  await page.getByLabel('Email liên hệ').fill('studenta@clubflow.test');
  await page.getByLabel('Ngành học').fill('Kỹ thuật phần mềm');
  const motivation=page.getByLabel(/Bài giới thiệu động lực/);
  const cv=page.getByLabel(/Tải lên CV/);
  await motivation.fill('thử '.repeat(301));
  await cv.setInputFiles({name:'cv.txt',mimeType:'text/plain',buffer:Buffer.from('test')});
  await button('Nộp hồ sơ ứng tuyển').click();
  await expectFieldError(motivation,/300/);
  await expectFieldError(cv,/PDF/);
  await motivation.fill('Em muốn đóng góp cho các hoạt động của câu lạc bộ.');
  await cv.setInputFiles({name:'cv.pdf',mimeType:'application/pdf',buffer:Buffer.alloc(5*1024*1024+1,65)});
  await button('Nộp hồ sơ ứng tuyển').click();
  await expectFieldError(cv,/5 MB/);
  await cv.setInputFiles(fileURLToPath(new URL('../mock/data/sample-cv.pdf',import.meta.url)));
  await rejectWrite('/api/applications','POST',{major:'Ngành học do API từ chối.'},async()=>{
    await button('Nộp hồ sơ ứng tuyển').click();
    await page.getByText('Ngành học do API từ chối.',{exact:true}).waitFor();
    await expectFieldError(page.getByLabel('Ngành học'),/API từ chối/);
    assert.equal(await page.getByLabel('Ngành học').inputValue(),'Kỹ thuật phần mềm');
  });
  await fitOpenState();
  await validateMarkup('filled application form');
  let submissions=0;
  const countSubmission=request=>{
    if (request.method()==='POST' && new URL(request.url()).pathname==='/api/applications') submissions++;
  };
  page.on('request',countSubmission);
  await button('Nộp hồ sơ ứng tuyển').dblclick();
  await link('Xem chi tiết hồ sơ A10').waitFor();
  page.off('request',countSubmission);
  assert.equal(submissions,1);
  await link('Đến Hồ sơ của tôi').click();
  await row('A10').waitFor();
  await row('A01').waitFor();
  await row('A02').waitFor();
  await checkRoutes([
    ['/applicant/apply?position=position-content',()=>link('Xem chi tiết hồ sơ A01')],
    ['/applicant/applications',()=>row('A01')],
    ['/applicant/applications/A01',()=>page.getByText('Chưa có lịch phỏng vấn được xác nhận.')]
  ]);
  await page.goto(base+'/applicant/apply?position=position-content');
  await link('Xem chi tiết hồ sơ A01').click();
  await page.getByRole('heading',{level:1,name:'Chi tiết hồ sơ A01'}).waitFor();
  await page.getByRole('link',{name:'Quay lại Hồ sơ của tôi'}).click();
  await row('A01').getByRole('link',{name:'Chi tiết'}).click();
  await page.getByRole('heading',{level:1,name:'Chi tiết hồ sơ A01'}).waitFor();
  await logout();
  await signIn('exec','exec-demo');
  await page.waitForURL(base+'/executive');
  await page.locator('main a[href="/executive/applications"]').click();
  const search=page.getByLabel('Tìm kiếm',{exact:true});
  await search.waitFor();
  await page.getByLabel('Sắp xếp').selectOption('oldest');
  await row('A01').waitFor();
  await button('Trang sau').click();
  await page.getByText(/Trang 2 \/ 2/).waitFor();
  await button('Trang trước').click();
  await page.getByText(/Trang 1 \/ 2/).waitFor();
  let applicationReads=0;
  let campaignReads=0;
  const countSearch=request=>{
    if (request.method()!=='GET') return;
    const pathname=new URL(request.url()).pathname;
    if (pathname==='/api/applications') applicationReads++;
    if (pathname==='/api/campaigns/current') campaignReads++;
  };
  page.on('request',countSearch);
  await Promise.all([
    page.waitForResponse(response=>response.url().includes('search=A01') && response.ok()),
    search.pressSequentially('A01',{delay:30})
  ]);
  await page.off('request',countSearch);
  assert.equal(applicationReads,1);
  assert.equal(campaignReads,0);
  for (const [id,decision] of [['A01','Cho qua vòng CV'],['A05','Loại hồ sơ'],['A07','Loại hồ sơ'],['A08','Loại hồ sơ'],['A10','Loại hồ sơ']]) {
    await search.fill(id);
    const opener=row(id).getByRole('button',{name:'Xem hồ sơ'});
    await opener.click();
    if (id==='A01') {
      await page.locator('#review-drawer-title:focus').waitFor();
      await page.keyboard.press('Escape');
      assert.ok(await opener.evaluate(node=>node===document.activeElement));
      const cvPath=url=>url.pathname==='/api/applications/A01/cv';
      const failCv=async route=>{
        await route.fulfill({status:500,json:{error:{code:'SERVER_ERROR',message:'Lỗi tải CV kiểm thử.',fields:{}}}});
      };
      await page.route(cvPath,failCv,{times:1});
      await opener.click();
      const drawer=page.locator('.apps-drawer');
      await drawer.getByText('Lỗi tải CV kiểm thử.').waitFor();
      const holdPdf=async route=>{
        await new Promise(resolve=>setTimeout(resolve,400));
        await route.continue();
      };
      await page.route(cvPath,holdPdf,{times:1});
      const [pdf]=await Promise.all([
        page.waitForResponse(response=>cvPath(new URL(response.url())) && response.ok()),
        (async()=>{
          await drawer.getByRole('button',{name:'Thử lại'}).click();
          await drawer.getByRole('status').filter({hasText:'Đang tải dữ liệu'}).waitFor();
        })()
      ]);
      assert.equal(pdf.headers()['content-type'],'application/pdf');
      const preview=drawer.locator('iframe[title="Xem trước CV A01"]');
      await preview.waitFor();
      const blobUrl=await preview.getAttribute('src');
      assert.match(blobUrl,/^blob:/);
      const displayedBytes = await page.evaluate(async url => {
        const response = await fetch(url);
        return Array.from(new Uint8Array(await response.arrayBuffer()));
      }, blobUrl);
      const displayedPdf = Buffer.from(displayedBytes);
      assert.match(displayedPdf.toString('latin1', 0, 5), /^%PDF-/);
      assert.deepEqual(displayedPdf, await readFile(new URL('../mock/data/sample-cv.pdf', import.meta.url)));
      assert.equal(await drawer.getByRole('link',{name:'Mở PDF trong tab mới'}).getAttribute('href'),blobUrl);
      await fitOpenState();
      const note=page.getByLabel('Ghi chú nội bộ');
      await note.fill('Ghi chú kiểm thử nội bộ');
      await rejectWrite('/api/applications/A01/screening','PATCH',{internalNote:'Ghi chú do API từ chối.'},async()=>{
        await button('Lưu ghi chú').click();
        await page.getByText('Ghi chú do API từ chối.',{exact:true}).waitFor();
        await expectFieldError(note,/API từ chối/);
        assert.equal(await note.inputValue(),'Ghi chú kiểm thử nội bộ');
      });
      await button('Lưu ghi chú').click();
      await page.getByText('Đã lưu ghi chú cho A01.').waitFor();
      const csv=await checkDownload('Xuất CSV',/"A01"/);
      assert.doesNotMatch(csv,/"A02"/);
      await validateMarkup();
      await button('Đóng chi tiết').click();
      await page.waitForFunction(async url=>{
        try { await fetch(url); return false; } catch { return true; }
      },blobUrl);
      await opener.click();
    }
    await button(decision).click();
    await page.getByText(id==='A01'?'Đã duyệt A01 qua vòng CV.':'Đã loại hồ sơ '+id+'.').waitFor();
    await button('Đóng chi tiết').click();
    assert.equal(await search.inputValue(),id);
  }
  await advanceDemoClock('2026-11-30T22:01');
  await page.getByRole('navigation',{name:'Các bước tuyển thành viên'}).getByRole('link',{name:/Duyệt hồ sơ/}).click();
  await link('Tiếp tục xếp lịch phỏng vấn').click();
  const windowEnd=page.getByLabel('Kết thúc',{exact:true});
  await windowEnd.fill('08:00');
  await button('Tạo lịch nháp').click();
  await expectFieldError(windowEnd,/giờ bắt đầu/i);
  await windowEnd.fill('11:00');
  await rejectWrite('/api/campaigns/current/schedule/generate','POST',{windowEnd:'Giờ kết thúc do API từ chối.'},async()=>{
    await button('Tạo lịch nháp').click();
    await page.getByText('Giờ kết thúc do API từ chối.',{exact:true}).waitFor();
    await expectFieldError(windowEnd,/API từ chối/);
    assert.equal(await windowEnd.inputValue(),'11:00');
  });
  await button('Tạo lịch nháp').click();
  await page.getByText(/Đã tạo lịch nháp/).waitFor();
  await page.goto(base+'/executive/setup');
  await page.getByLabel('Thời lượng mỗi buổi').selectOption('30');
  await button('Lưu cấu hình').click();
  await page.getByText('Đã lưu cấu hình phỏng vấn.').waitFor();
  await page.goto(base+'/executive/schedule');
  await page.getByText('Cấu hình phỏng vấn đã đổi. Hãy tạo lại lịch nháp.',{exact:true}).first().waitFor();
  assert.equal(await button('Sửa A01').isDisabled(),true);
  assert.equal(await button('Phê duyệt & xác nhận lịch').isDisabled(),true);
  assert.equal(await page.getByLabel('Thời lượng mỗi buổi').inputValue(),'30');
  await page.getByLabel('Thời lượng mỗi buổi').selectOption('20');
  await button('Tạo lại lịch nháp').click();
  await page.getByRole('dialog').getByRole('button',{name:'Tạo lại lịch nháp'}).click();
  await page.getByText(/Đã tạo lịch nháp/).waitFor();
  await button('Sửa A01').click();
  await fitOpenState();
  await validateMarkup('slot editor');
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({state:'hidden'});
  assert.ok(await button('Sửa A01').evaluate(node=>node===document.activeElement));
  await button('Sửa A01').click();
  await page.getByLabel('Giờ bắt đầu').selectOption('2026-12-01T10:00');
  await page.getByLabel('Phòng',{exact:true}).selectOption('room-i24');
  await button('Áp dụng').click();
  await rejectWrite('/api/campaigns/current/schedule','PUT',{'rows.0.roomId':'Phòng do API từ chối.'},async()=>{
    await button('Lưu thay đổi').click();
    await row('A01').getByText('Phòng do API từ chối.').waitFor();
    await button('Giải quyết A01').click();
    const room=page.getByLabel('Phòng',{exact:true});
    await expectFieldError(room,/API từ chối/);
    assert.equal(await room.inputValue(),'room-i24');
    await button('Hủy').click();
  });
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
  const lockDialog=page.getByRole('dialog');
  await lockDialog.waitFor();
  assert.match(await lockDialog.innerText(),/không thể hoàn tác/i);
  await lockDialog.getByRole('button',{name:'Hủy'}).click();
  assert.equal(await button('Phê duyệt & xác nhận lịch').isEnabled(),true);
  await button('Phê duyệt & xác nhận lịch').click();
  await lockDialog.getByRole('button',{name:'Xác nhận và khóa lịch'}).click();
  await page.getByText('Đã phê duyệt và xác nhận lịch phỏng vấn.').waitFor();
  await checkDownload('Xuất CSV',/"A01"[\s\S]*"A02"/);
  await page.reload();
  await row('A01').waitFor();
  assert.equal(await button('Tạo lại lịch nháp').isDisabled(),true);
  assert.equal(await button('Sửa A01').count(),0);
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
  const pass=row('A01').getByRole('button',{name:'Đạt (Pass)',exact:true});
  await rejectWrite('/api/applications/A01/outcome','PATCH',{outcome:'Kết quả do API từ chối.'},async()=>{
    await pass.click();
    await row('A01').getByText('Kết quả do API từ chối.',{exact:true}).waitFor();
    assert.equal(await pass.getAttribute('aria-describedby'),'outcome-error-A01');
  });
  await pass.click();
  await page.getByText(/Đã ghi nhận kết quả.*A01/).waitFor();
  await row('A02').getByRole('button',{name:'Không đạt (Fail)',exact:true}).click();
  await page.getByText(/Đã ghi nhận kết quả.*A02/).waitFor();
  await button('Công bố kết quả (2)').click();
  const publishDialog=page.getByRole('dialog');
  await publishDialog.waitFor();
  assert.match(await publishDialog.innerText(),/2 thông báo/);
  assert.match(await publishDialog.innerText(),/A01/);
  assert.match(await publishDialog.innerText(),/A02/);
  await publishDialog.getByRole('button',{name:'Xác nhận công bố'}).click();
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
  await checkMockModes();
  for (const width of [360,768,1280]) {
    await page.setViewportSize({width,height:850});
    await page.goto(base+'/');
    await link('Ứng tuyển').waitFor();
    await fitting();
    await validateMarkup();
  }
  await link('Ứng tuyển').click();
  await rejectWrite('/api/auth/login','POST',{email:'Email đăng nhập do API từ chối.'},async()=>{
    await signIn('studenta','studenta-demo');
    await page.getByText('Email đăng nhập do API từ chối.',{exact:true}).waitFor();
    await expectFieldError(page.getByLabel('Email',{exact:true}),/API từ chối/);
    assert.equal(await page.getByLabel('Email',{exact:true}).inputValue(),'studenta@clubflow.test');
  });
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
  await rejectWrite('/api/campaigns/current/interview-setup','PUT',{
    roomIds:'Phòng cấu hình do API từ chối.',
    duration:'Thời lượng do API từ chối.'
  },async()=>{
    await button('Lưu cấu hình').click();
    await page.getByText('Phòng cấu hình do API từ chối.',{exact:true}).waitFor();
    const room=page.getByRole('group',{name:'Phòng có thể sử dụng'}).getByRole('checkbox').first();
    await expectFieldError(room,/API từ chối/);
    const duration=page.getByLabel('Thời lượng mỗi buổi');
    await expectFieldError(duration,/API từ chối/);
    assert.equal(await duration.inputValue(),'30');
  });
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
