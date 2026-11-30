import {requireCampaign, validate} from '../http.mjs';
import {campaignErrors} from '../../shared/validation.js';
const roles = ['executive'];
const firstInterview = state => state.setup.slots.map(slot => slot.startsAt).sort()[0] ?? null;
const draftView = (record, interviewStartsAt) => ({campaign: record.draft, confirmed: record.confirmed, interviewStartsAt});
async function save({state, params, json}, publish) {
  const body = await json();
  const record = requireCampaign(state, params.id, true);
  const interviewStartsAt = firstInterview(state);
  validate(campaignErrors(body, publish, record.draft.id, interviewStartsAt));
  const positions = new Set(body.departments.flatMap(d => d.positions.map(p => p.id)));
  const settings = state.setup.settings;
  settings.assignments = settings.assignments.map(row => ({
    ...row, positionIds: row.positionIds.filter(id => positions.has(id))
  })).filter(row => row.positionIds.length);
  record.draft = body;
  if (publish) record.published = structuredClone(body);
  return draftView(record, interviewStartsAt);
}
export default [
  {method:'GET', path:'/api/campaigns/current', roles:[], handle:({state}) => ({
    campaign:state.campaign.published, slots:state.setup.slots, confirmed:state.campaign.confirmed
  })},
  {method:'GET', path:'/api/campaigns/:id/draft', roles, handle:({state,params}) => draftView(requireCampaign(state,params.id), firstInterview(state))},
  {method:'PUT', path:'/api/campaigns/:id/draft', roles, handle:ctx => save(ctx,false)},
  {method:'POST', path:'/api/campaigns/:id/publish', roles, handle:ctx => save(ctx,true)}
];
