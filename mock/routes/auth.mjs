import {ApiError, validate} from '../http.mjs';
import {loginErrors} from '../../shared/validation.js';
export default [{
  method: 'POST', path: '/api/auth/login', roles: [],
  async handle({state, json}) {
    const body = await json();
    validate(loginErrors(body));
    const account = state.accounts.find(row => row.email === body.email.trim().toLowerCase() && row.password === body.password);
    if (!account) throw new ApiError(401, 'UNAUTHORIZED', 'Email hoặc mật khẩu chưa đúng.');
    const {id, name, role} = account;
    return {token: 'demo-' + id, user: {id, name, role}};
  }
}];
