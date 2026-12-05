import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));

export async function startTestServer(env, port = 0) {
  const child = spawn(process.execPath, ['src/start.mjs'], {
    cwd, env: { ...env, PORT: String(port) }, windowsHide: true, stdio: ['ignore', 'pipe', 'inherit']
  });
  const closed = once(child, 'close');
  const lines = createInterface({ input: child.stdout });
  async function stop() {
    if (child.exitCode === null && child.signalCode === null) child.kill();
    await closed;
  }
  try {
    const [line] = await Promise.race([
      once(lines, 'line', { signal: AbortSignal.timeout(10000) }),
      closed.then(([code]) => { throw new Error('Express exited during startup, code ' + code); })
    ]);
    const port = /ClubFlow listening on (\d+)/.exec(String(line))?.[1];
    if (!port) throw new Error('Unexpected Express startup output: ' + line);
    return { base: 'http://127.0.0.1:' + port, stop };
  } catch (error) {
    await stop();
    throw error;
  } finally {
    lines.close();
  }
}
