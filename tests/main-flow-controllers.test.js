import test from 'node:test';
import assert from 'node:assert/strict';
import {mount as mountCampaign} from '../src/features/campaign/controller.js';
import {mount as mountApplications} from '../src/features/applications/index.js';
import {mount as mountSchedule} from '../src/features/schedule/index.js';
import {createCampaignStore} from '../src/features/campaign/store.js';
import {createApplicationsStore} from '../src/features/applications/store.js';
import {createScheduleStore} from '../src/features/schedule/store.js';
import {initialCampaign} from '../src/features/campaign/seed.js';
import {initialApplications} from '../src/features/applications/seed.js';
import {scheduleSnapshot} from '../src/features/schedule/snapshot.js';

const memory=()=>{const values=new Map();return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};};

// Controllers use the native DOM. Supply only their browser boundaries; stores,
// renderers, events and the resulting user-facing output remain real.
function browser(t,session=memory()){
  const dialog={addEventListener(){},removeEventListener(){}};
  const restore=[],cleanups=[];
  for(const [key,value] of Object.entries({sessionStorage:session,document:{querySelector:()=>dialog},window:{addEventListener(){},removeEventListener(){}}})){
    const descriptor=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true,writable:true});
    restore.push(()=>descriptor?Object.defineProperty(globalThis,key,descriptor):delete globalThis[key]);
  }
  t.after(()=>{for(const cleanup of cleanups)cleanup();for(const reset of restore)reset();});
  return cleanup=>cleanups.push(cleanup);
}
function surface(nodes={}){
  const handlers={};
  return {innerHTML:'',handlers,querySelector:selector=>nodes[selector]||null,addEventListener:(name,handler)=>{handlers[name]=handler;},removeEventListener(){}};
}

test('a confirmed campaign shows its published snapshot instead of an unsaved session copy',t=>{
  const storage=memory(),store=createCampaignStore(storage);
  store.publish({...initialCampaign,name:'Published campaign'});
  const session=memory();
  session.setItem('clubflow.pa2.campaign.working.v1',JSON.stringify({schemaVersion:1,campaign:{...initialCampaign,name:'Unsaved working campaign'},savedAt:store.getMeta().persistedSavedAt}));
  const after=browser(t,session);
  const form={querySelectorAll:()=>[],insertAdjacentHTML(){}};
  const container=surface({'#campaign-form':form});
  const cleanup=mountCampaign(container,{campaignStore:store,ui:{},scheduleStore:{isConfirmed:()=>true}});
  after(cleanup);
  assert.ok(container.innerHTML.includes('value="Published campaign"'));
  assert.ok(!container.innerHTML.includes('Unsaved working campaign'));
});

test('failed note persistence does not tell the reviewer the note was saved',t=>{
  const after=browser(t);
  const store=createApplicationsStore({getItem:()=>null,setItem(){throw Error('storage full');}});
  const saved={innerHTML:''},warning={innerHTML:'',hidden:true,querySelector:()=>({textContent:''})};
  const container=surface({'#note-saved':saved,'#applications-storage-warning':warning});
  const cleanup=mountApplications(container,{applicationsStore:store,ui:{}});
  after(cleanup);
  container.handlers.input({target:{id:'review-note',dataset:{app:'HS-001'},value:'My review note'}});
  assert.equal(store.getById('HS-001').note,'My review note','the tab keeps the working note');
  assert.match(saved.innerHTML,/Chưa lưu/);
  assert.doesNotMatch(saved.innerHTML,/Đã lưu ghi chú/);
  assert.equal(warning.hidden,false);
});

test('changing schedule date, time or duration immediately refreshes the interview summary',t=>{
  const after=browser(t);
  const summary={textContent:''},main={innerHTML:''},save={lastChild:{textContent:''}};
  const container=surface({'#schedule-session-summary':summary,'#schedule-main':main,'#schedule-save-state':save});
  const cleanup=mountSchedule(container,{ui:{},scheduleStore:createScheduleStore(memory()),applicationsStore:createApplicationsStore(memory())});
  after(cleanup);
  for(const [key,value] of [['date','2026-11-24'],['start','09:00'],['end','12:00'],['duration','30']]){
    container.handlers.change({target:{dataset:{config:key},value,removeAttribute(){}}});
  }
  assert.match(summary.textContent,/24\/11\/2026/);
  assert.match(summary.textContent,/09:00–12:00/);
  assert.match(summary.textContent,/30 phút/);
});

test('renamed positions keep old and new applications in one ID filter and use current labels',t=>{
  const after=browser(t),storage=memory(),applications=createApplicationsStore(storage);
  const campaign=structuredClone(initialCampaign);
  campaign.positions.find(p=>p.id==='position-content').name='Biên tập viên';
  const campaigns=createCampaignStore(storage);
  campaigns.publish(campaign);
  applications.create({...initialApplications[0],studentId:'25129999',name:'Người ứng tuyển mới',role:'Biên tập viên'});
  const table={innerHTML:''},footer={innerHTML:''};
  const container=surface({'#application-rows':table,'#list-footer':footer});
  after(mountApplications(container,{applicationsStore:applications,campaignStore:campaigns,ui:{}}));
  container.handlers.change({target:{id:'role-filter',value:'position-content'}});
  assert.match(footer.innerHTML,/trong 5 hồ sơ/);
  for(const id of ['HS-001','HS-003','HS-007','HS-009','HS-010'])assert.ok(table.innerHTML.includes(`data-row-app="${id}"`),id);
  assert.doesNotMatch(table.innerHTML,/Sáng tạo nội dung/);
  assert.match(table.innerHTML,/Biên tập viên/);
  container.handlers.change({target:{id:'role-filter',value:'all'}});
  container.handlers.input({target:{id:'application-search',value:'bien tap vien'}});
  assert.match(footer.innerHTML,/trong 5 hồ sơ/,'search also uses the current position name');
  assert.equal(applications.getById('HS-001').role,'Sáng tạo nội dung','presentation does not rewrite stored applications');
});

test('schedule table shows a published position rename without changing assignment identities',t=>{
  const after=browser(t),storage=memory(),applications=createApplicationsStore(storage);
  const campaign=structuredClone(initialCampaign);
  Object.assign(campaign.positions.find(p=>p.id==='position-content'),{name:'Biên tập viên',department:'Ban Biên tập'});
  const campaigns=createCampaignStore(storage),schedule=createScheduleStore(storage);
  campaigns.publish(campaign);
  const before=schedule.getAssignments(),container=surface();
  after(mountSchedule(container,{ui:{},scheduleStore:schedule,applicationsStore:applications,campaignStore:campaigns}));
  const row=container.innerHTML.match(/<tr id="schedule-row-HS-003"[\s\S]*?<\/tr>/)[0];
  assert.ok(row.includes('Biên tập viên'));
  assert.ok(row.includes('Ban Biên tập'));
  assert.ok(!row.includes('Sáng tạo nội dung'));
  assert.deepEqual(schedule.getAssignments(),before);
  assert.equal(applications.getById('HS-003').role,'Sáng tạo nội dung');
});

test('role schedule snapshots resolve current position labels while preserving IDs and assignments',()=>{
  const storage=memory(),applications=createApplicationsStore(storage),schedule=createScheduleStore(storage);
  const campaign=structuredClone(initialCampaign);
  Object.assign(campaign.positions.find(p=>p.id==='position-content'),{name:'Biên tập viên',department:'Ban Biên tập'});
  const campaigns=createCampaignStore(storage);
  campaigns.publish(campaign);
  const before=schedule.getAssignments();
  const snapshot=scheduleSnapshot({applicationsStore:applications,scheduleStore:schedule,campaignStore:campaigns});
  const row=snapshot.rows.find(r=>r.candidate.id==='HS-003');
  assert.equal(row.candidate.positionId,'position-content');
  assert.equal(row.candidate.role,'Biên tập viên');
  assert.equal(row.candidate.department,'Ban Biên tập');
  assert.deepEqual(row.assignment,{applicationId:'HS-003',start:'08:00',interviewerId:'iv-linh',roomId:'room-i24'});
  assert.equal(snapshot.applications.find(a=>a.id==='HS-001').role,'Biên tập viên','applicant cards use the same current labels');
  assert.deepEqual(schedule.getAssignments(),before);
  assert.equal(applications.getById('HS-003').role,'Sáng tạo nội dung');
  assert.equal(scheduleSnapshot({applicationsStore:applications,scheduleStore:schedule}).rows.find(r=>r.candidate.id==='HS-003').candidate.role,'Sáng tạo nội dung','a snapshot without a campaign keeps stored labels');
});
