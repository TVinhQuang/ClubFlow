import { validDate } from '../../shared/validation.js';

export const databaseUrl = process.env.DATABASE_URL;
export const jwtSecret = process.env.JWT_SECRET;
export const port = Number(process.env.PORT ?? 3001);
export const uploadDir = process.env.UPLOAD_DIR ?? './uploads';

export function initialDemoMinute() {
  const minute = process.env.APP_TODAY ?? '2026-11-30T12:00';
  if (!validDate(minute)) throw new Error('APP_TODAY must be a valid local time in YYYY-MM-DDTHH:mm format.');
  return minute;
}
