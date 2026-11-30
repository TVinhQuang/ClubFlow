import {isDeepStrictEqual} from 'node:util';
import {requireCampaign, validate} from '../http.mjs';
import {setupErrors} from '../../shared/validation.js';
const roles = ['executive'];
const path = '/api/campaigns/:id/interview-setup';
function view(state, id) {
  const campaign = requireCampaign(state,id);
  return {...state.setup, departments:campaign.draft.departments, confirmed:campaign.confirmed};
}
export default [
  {method:'GET', path, roles, handle:({state,params}) => view(state,params.id)},
  {method:'PUT', path, roles, async handle({state,params,json}) {
    const body = await json();
    requireCampaign(state,params.id,true);
    validate(setupErrors(body,view(state,params.id)));
    if (state.schedule.settings && !isDeepStrictEqual(body,state.setup.settings)) {
      state.schedule.needsRegeneration = true;
    }
    state.setup.settings = body;
    return view(state,params.id);
  }}
];
