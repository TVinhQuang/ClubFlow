import test from 'node:test';
import assert from 'node:assert/strict';
import {mount as mountApply} from '../src/features/applicant/index.js';
import {buildInterviewItems} from '../src/features/interviews/index.js';
import {renderInterviews} from '../src/features/interviews/view.js';
import {renderEvents} from '../src/features/public/view.js';
import {mount as mountResults} from '../src/features/results/index.js';
import {createResultsStore} from '../src/features/results/store.js';
import {createApplicationsStore} from '../src/features/applications/store.js';
import {createSession,SESSION_KEY} from '../src/shared/session.js';
import {createNotifications,NOTIFICATIONS_KEY} from '../src/shared/notifications.js';
import {initialCampaign} from '../src/features/campaign/seed.js';
import {initialScheduleConfig} from '../src/features/schedule/seed.js';
import {initialAssignments} from '../src/features/schedule/seed.js';
import {accounts} from '../src/shared/accounts.js';

const applicant=accounts.find(a=>a.id==='app-khoa');
const denied={getItem:()=>null,setItem(){throw Error('Storage denied');}};

// Only browser boundaries are substituted: the controller, rules and application store stay real.
function applyHarness(t,storage){
  let clock=Date.parse('2026-11-09T02:00:00Z');
  const NativeDate=Date;
  t.mock.method(globalThis,'Date',class extends NativeDate{
    constructor(...args){super(...(args.length?args:[clock]));}
    static now(){return clock;}
  });
  const oldDocument=globalThis.document,oldLocation=globalThis.location,oldFormData=globalThis.FormData;
  const events={},errors={hidden:true,innerHTML:'',focus(){}};
  const values={positionId:'position-photo',name:'Bùi Đăng Khoa',email:'khoa@example.com',year:'Năm 1',major:'CNTT',motivation:'Muốn đồng hành cùng câu lạc bộ.',availability:['08:00-09:00']};
  const file={name:'cv.pdf',size:1000,type:'application/pdf'};
  globalThis.location={search:''};
  globalThis.document={getElementById:()=>null};
  globalThis.FormData=class{get(key){return values[key]??null;}getAll(key){return values[key]||[];}};
  t.after(()=>{globalThis.document=oldDocument;globalThis.location=oldLocation;globalThis.FormData=oldFormData;});
  const container={innerHTML:'',addEventListener(type,fn){events[type]=fn;},removeEventListener(){},querySelector(selector){return selector==='#apply-errors'?errors:null;},querySelectorAll:()=>[]};
  const store=createApplicationsStore(storage),messages=[];
  const services={session:{getUser:()=>applicant},campaignStore:{getPublished:()=>initialCampaign},scheduleStore:{getConfig:()=>initialScheduleConfig},applicationsStore:store,notifications:{add(items){messages.push(...items);}},ui:{toast(){}}};
  mountApply(container,services);
  const form={id:'apply-form',querySelector:()=>({files:[file]})};
  return {container,errors,store,messages,values,setNow(value){clock=Date.parse(value);},submit(){events.submit({target:form,preventDefault(){}});}};
}

test('an application left open past closing is refused without losing its form',t=>{
  const map=new Map(),h=applyHarness(t,{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)});
  h.setNow('2026-11-20T16:00:00Z'); // 23:00 in Vietnam: the closing instant is excluded.
  h.submit();
  assert.equal(h.store.getAll().length,9);
  assert.equal(h.errors.hidden,false);
  assert.match(h.errors.innerHTML,/đã đóng nhận đơn/);
  assert.match(h.container.innerHTML,/id="apply-form"/);
  assert.equal(h.messages.length,0);
});

test('failed application persistence keeps the form and sends no received notification',t=>{
  const h=applyHarness(t,denied);
  h.submit();
  assert.equal(h.errors.hidden,false);
  assert.match(h.errors.innerHTML,/lưu/);
  assert.match(h.container.innerHTML,/id="apply-form"/);
  assert.equal(h.store.getAll().length,9);
  assert.equal(h.messages.length,0);
});

test('an interview becomes assessable at its end, not while it is running',()=>{
  const user=accounts.find(a=>a.id==='iv-nam');
  const row={candidate:{id:'HS-002'},assignment:{interviewerId:user.id,start:'08:00'},end:'08:20'};
  const snap={confirmedAt:'2026-11-21T02:00:00Z',config:initialScheduleConfig,rows:[row]};
  for(const [now,allowed] of [['2026-11-23T07:59',false],['2026-11-23T08:00',false],['2026-11-23T08:19',false],['2026-11-23T08:20',true]]){
    assert.equal(buildInterviewItems(user,snap,[],now)[0].canAssess,allowed,now);
  }
  assert.match(renderInterviews({user,confirmed:true,config:snap.config,items:[{row,canAssess:false,assessment:null}]}),/Đánh giá sau 08:20/);
});

test('the public timeline waits for interviews after schedule confirmation',()=>{
  const html=renderEvents({role:'applicant',campaign:initialCampaign,config:initialScheduleConfig,confirmedAt:'2026-11-21T02:00:00Z',resultsAt:null,now:'2026-11-22T09:00'});
  assert.ok(!html.includes('Chưa mở nhận đơn'));
  assert.match(html,/Chờ.*phỏng vấn/);
  assert.match(html,/Mốc tiếp theo<\/span><strong>Ngày phỏng vấn/);
});

test('failed account writes do not claim a role switch that disappears on navigation',()=>{
  const session=createSession(denied);
  assert.equal(session.signIn('app-huy'),false);
  assert.equal(session.getUser().role,'executive');
  const signed={getItem:key=>key===SESSION_KEY?'{"userId":"app-huy"}':null,setItem:denied.setItem};
  const applicantSession=createSession(signed);
  assert.equal(applicantSession.signOut(),false);
  assert.equal(applicantSession.getUser().id,'app-huy');
});

test('malformed notification records cannot break the shared header',()=>{
  const raw=JSON.stringify([{id:'broken-a',userId:'exec-quang',message:'A'},{id:'broken-b',userId:'exec-quang',message:'B'},{id:'valid',userId:'exec-quang',message:'C',createdAt:'2026-11-09T02:00:00Z',read:false}]);
  const notifications=createNotifications({getItem:()=>raw,setItem(){}});
  assert.deepEqual(notifications.list('exec-quang').map(n=>n.id),['valid']);
  assert.equal(notifications.unread('exec-quang'),1);
  assert.equal(createNotifications(null).add([{userId:'exec-quang',message:'D'}]).persisted,false);
});

test('a failed result decision write tells the Executive it only exists in this tab',t=>{
  const previousDocument=globalThis.document,previousCss=globalThis.CSS;
  globalThis.document={querySelector:()=>({addEventListener(){},removeEventListener(){}})};
  globalThis.CSS={escape:value=>value};
  t.after(()=>{globalThis.document=previousDocument;globalThis.CSS=previousCss;});
  const events={},toasts=[],store=createResultsStore(denied);
  const container={innerHTML:'',addEventListener(type,fn){events[type]=fn;},removeEventListener(){},querySelector:()=>null};
  mountResults(container,{resultsStore:store,assessmentsStore:{getAll:()=>[{applicationId:'HS-002',score:4,recommendation:'pass'}]},campaignStore:{getPublished:()=>initialCampaign},applicationsStore:createApplicationsStore(null),scheduleStore:{getConfig:()=>initialScheduleConfig,getAssignments:()=>initialAssignments,getMeta:()=>({confirmedAt:'2026-11-21T02:00:00Z'})},ui:{toast:message=>toasts.push(message)}});
  const decision={dataset:{decide:'HS-002',value:'pass'},getAttribute:()=> 'false'};
  events.click({target:{closest:selector=>selector==='[data-decide]'?decision:null}});
  assert.equal(store.getDecisions()['HS-002'],'pass');
  assert.match(toasts.at(-1),/tab này/);
});
