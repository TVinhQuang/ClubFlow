// Lint gate (PA5, owner: Lê Tấn Thành): ESLint's recommended rules for the Node code of the server,
// the shared rules, the mock and the checks. Run `npm run lint` from the application root.
// The React client is not linted yet; see pa/PA5/HARNESS.md.
import js from '@eslint/js';

const node = Object.fromEntries(
  [
    'process',
    'console',
    'Buffer',
    'URL',
    'URLSearchParams',
    'AbortSignal',
    'AbortController',
    'fetch',
    'FormData',
    'Blob',
    'Response',
    'Request',
    'Headers',
    'setTimeout',
    'clearTimeout',
    'setInterval',
    'clearInterval',
    'structuredClone',
    'TextEncoder',
    'TextDecoder',
    'performance',
    'queueMicrotask'
  ].map(name => [name, 'readonly'])
);
const browser = Object.fromEntries(
  [
    'window',
    'document',
    'location',
    'sessionStorage',
    'localStorage',
    'navigator',
    'HTMLElement',
    'getComputedStyle',
    'innerWidth'
  ].map(name => [name, 'readonly'])
);

export default [
  { ignores: ['client/**', '**/node_modules/**', '**/dist/**', '.tmp/**', 'server/uploads/**'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,mjs}'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: node },
    // `const {internalNote, ...rest} = app` drops private fields on purpose, so rest siblings count as used.
    rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none', ignoreRestSiblings: true }] }
  },
  // Playwright callbacks in the browser checks run inside the page.
  { files: ['checks/**/*.{js,mjs}'], languageOptions: { globals: { ...node, ...browser } } }
];
