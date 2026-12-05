import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { uploadDir } from './config.mjs';

const root = resolve(uploadDir);
export const samplePdf = fileURLToPath(new URL('../../mock/data/sample-cv.pdf', import.meta.url));
export function uploadPath(key) { return join(root, key + '.pdf'); }
export async function storePdf(bytes) {
  const key = randomUUID();
  await mkdir(root, { recursive: true });
  await writeFile(uploadPath(key), bytes, { flag: 'wx' });
  return key;
}
export async function removePdf(key) {
  try { await unlink(uploadPath(key)); } catch (error) { if (error.code !== 'ENOENT') throw error; }
}
