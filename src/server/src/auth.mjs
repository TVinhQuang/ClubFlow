import jwt from 'jsonwebtoken';
import { scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { pool } from './db.mjs';
import { jwtSecret as secret } from './config.mjs';
import { loginErrors } from '../../shared/validation.js';
import { ApiError, validate } from '../../mock/http.mjs';

const derive = promisify(scrypt);
if (!secret?.trim()) throw new Error('JWT_SECRET is required.');
const roles = ['applicant', 'interviewer', 'executive'];
const maxSessionSeconds = 24 * 60 * 60;
export async function login(req, res) {
  const body = req.body ?? {};
  validate(loginErrors(body));
  const {rows:[user]} = await pool.query('SELECT id,name,role,password_hash FROM users WHERE email=$1', [body.email.trim().toLowerCase()]);
  const [salt, hash] = (user?.password_hash ?? '').split(':');
  // Use the same expensive derivation and public error for an unknown account.
  const candidate = await derive(body.password, salt || 'unknown-account', 64);
  if (!hash || !timingSafeEqual(candidate, Buffer.from(hash,'hex'))) throw new ApiError(401,'UNAUTHORIZED','Email hoặc mật khẩu chưa đúng.');
  res.json({ token: jwt.sign({role:user.role}, secret, {subject:user.id, algorithm:'HS256', expiresIn:'12h'}),
    user:{id:user.id,name:user.name,role:user.role} });
}
export function allow(...allowed) {
  return (req,res,next) => {
    try {
      const match = /^Bearer ([^ ]+)$/.exec(req.get('authorization') ?? '');
      if (!match) throw new Error();
      const token = jwt.verify(match[1],secret,{algorithms:['HS256']});
      if (typeof token.sub !== 'string' || !roles.includes(token.role)) throw new Error();
      const { iat, exp } = token;
      if (!Number.isSafeInteger(iat) || !Number.isSafeInteger(exp) ||
          iat > Math.floor(Date.now() / 1000) || exp <= iat || exp - iat > maxSessionSeconds) throw new Error();
      req.user = {id:token.sub, role:token.role};
    } catch {
      return next(new ApiError(401,'UNAUTHORIZED','Vui lòng đăng nhập.'));
    }
    if (!allowed.includes(req.user.role)) return next(new ApiError(403,'FORBIDDEN','Không có quyền truy cập.'));
    next();
  };
}
