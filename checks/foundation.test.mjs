import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {requireCampaign} from '../mock/http.mjs';
const root = fileURLToPath(new URL('../',import.meta.url));
async function withMock(mode, run) {
  const child = spawn(process.execPath,['mock/server.mjs'],{cwd:root,env:{...process.env,MOCK_MODE:mode,PORT:'0'},stdio:['ignore','pipe','inherit']});
  const closed = once(child,'exit');
  try {
    const [line] = await Promise.race([once(child.stdout,'data'),closed.then(() => {throw Error('Mock failed to start');})]);
    const base = 'http://127.0.0.1:' + /listening on (\d+)/.exec(String(line))[1];
    await run(base);
  } finally {child.kill(); await closed;}
}
test('official contract, including response values', () => withMock('normal', async base => {
  const child = spawn(process.execPath,['checks/contract-check.mjs','--base',base,'--strict-values'],{cwd:root,stdio:'inherit'});
  const [code] = await once(child,'exit');
  assert.equal(code,0);
}));
test('draft is isolated from publication; invalid publish is atomic', () => withMock('normal',async base => {
  const path = base + '/api/campaigns/current';
  const original = (await (await fetch(path)).json()).campaign;
  const headers = {Authorization:'Bearer demo-u-exec','Content-Type':'application/json'};
  const changed = {...original,name:''};
  assert.equal((await fetch(path + '/draft',{method:'PUT',headers,body:JSON.stringify(changed)})).status,200);
  assert.equal((await fetch(path + '/publish',{method:'POST',headers,body:JSON.stringify(changed)})).status,400);
  assert.deepEqual((await (await fetch(path)).json()).campaign,original);
  assert.equal((await fetch(path + '/draft')).status,401);
}));
test('same token after restarting in slow, error and empty modes', async () => {
  let token;
  await withMock('error',async base => {
    const signed = await fetch(base + '/api/auth/login',{method:'POST',body:JSON.stringify({email:'exec@clubflow.test',password:'exec-demo'})});
    token = (await signed.json()).token;
    assert.ok(token);
    assert.equal((await fetch(base + '/api/campaigns/current')).status,500);
  });
  for (const mode of ['slow','empty','normal']) await withMock(mode,async base => {
    const start = Date.now();
    const result = await fetch(base + '/api/campaigns/current/draft',{headers:{Authorization:'Bearer ' + token}});
    assert.equal(result.status,200);
    const {campaign} = await result.json();
    assert.equal(campaign.id,'campaign-media-2026');
    assert.equal(campaign.departments.length === 0,mode === 'empty');
    if (mode === 'slow') assert.ok(Date.now()-start >= 1900);
  });
});
test('schedule confirmation locks campaign writes', () => {
  const state = {campaign:{draft:{id:'test'},confirmed:true}};
  assert.throws(()=>requireCampaign(state,'current',true),err=>err.status===409);
  assert.equal(requireCampaign(state,'current').confirmed,true);
});
