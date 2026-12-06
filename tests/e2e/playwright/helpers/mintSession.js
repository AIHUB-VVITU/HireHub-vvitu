import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../../..');

/** Mint JWT + user_info via tests/e2e/mint_qa_session.py (Mongo must be up). */
export function tryMintSession(role, email) {
  try {
    const script = path.join(repoRoot, 'tests/e2e/mint_qa_session.py');
    const out = execSync(`python3 "${script}" ${role} ${email}`, {
      encoding: 'utf8',
      timeout: 20_000,
      env: { ...process.env, PYTHONPATH: path.join(repoRoot, 'backend') },
    });
    const line = out
      .trim()
      .split('\n')
      .filter((l) => l.startsWith('{'))
      .pop();
    return line ? JSON.parse(line) : null;
  } catch {
    return null;
  }
}

export async function injectSession(page, session) {
  await page.addInitScript(
    ({ token, userInfo }) => {
      sessionStorage.setItem('access_token', token);
      sessionStorage.setItem('user_info', JSON.stringify(userInfo));
    },
    { token: session.access_token, userInfo: session.user_info }
  );
}

/** Establish origin + sessionStorage before navigating to protected routes. */
export async function prepareMintedSession(page, role, email) {
  const session = tryMintSession(role, email);
  if (!session?.access_token) return null;
  await injectSession(page, session);
  await page.goto('/');
  await page.waitForLoadState('domcontentloaded');
  await page.evaluate(
    ({ token, userInfo }) => {
      sessionStorage.setItem('access_token', token);
      sessionStorage.setItem('user_info', JSON.stringify(userInfo));
    },
    { token: session.access_token, userInfo: session.user_info }
  );
  await page.reload({ waitUntil: 'domcontentloaded' });
  return session;
}
