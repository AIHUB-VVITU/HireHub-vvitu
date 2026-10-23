import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '../../../..');

/** @returns {Promise<import('./phase2Seed.types.js') | null>} */
export function seedPhase2Data() {
  try {
    const script = path.join(repoRoot, 'tests/e2e/seed_phase2_qa.py');
    const out = execSync(`python3 "${script}"`, {
      encoding: 'utf8',
      timeout: 120_000,
      env: {
        ...process.env,
        PYTHONPATH: path.join(repoRoot, 'backend'),
        PLAYWRIGHT_API_URL: process.env.PLAYWRIGHT_API_URL || 'http://localhost:8000',
      },
    });
    const line = out
      .trim()
      .split('\n')
      .filter((l) => l.startsWith('{'))
      .pop();
    const data = line ? JSON.parse(line) : null;
    if (!data?.ok) {
      console.warn('[phase2-seed]', data?.error || 'unknown seed error');
      return null;
    }
    return data;
  } catch (err) {
    console.warn('[phase2-seed]', err.message || err);
    return null;
  }
}
