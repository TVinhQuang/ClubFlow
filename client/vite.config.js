import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
const proxy = {'/api':'http://localhost:3001'};
export default defineConfig({
  server:{proxy, fs:{allow:[fileURLToPath(new URL('../',import.meta.url))]}},
  preview:{proxy}, esbuild:{jsx:'automatic'}
});
