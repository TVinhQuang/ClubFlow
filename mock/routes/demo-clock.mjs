import {validDate} from '../../shared/validation.js';
import {validate} from '../http.mjs';

export default [{
  method:'PATCH', path:'/api/demo/clock', roles:['executive'],
  async handle({state,json}) {
    const {now} = await json();
    if (!validDate(now)) validate({now:'Nhập ngày và giờ mô phỏng hợp lệ.'});
    if (now < state.clock.now) validate({now:'Giờ mô phỏng chỉ có thể tiến về phía trước.'});
    state.clock.now = now;
    return {now};
  }
}];
