// @ts-check
import { test, expect } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepareMintedSession } from '../helpers/mintSession.js';
import { registerPhase2Test, proofStep } from '../helpers/qaSteps.js';
import { seedPhase2Data } from '../helpers/phase2Seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const proofFixture = path.resolve(__dirname, '../../fixtures/qa-email-proof.png');

test.describe.configure({ timeout: 90_000 });

test.describe('Phase 2 — External proof', () => {
  let seed;

  test.beforeAll(() => {
    seed = seedPhase2Data();
  });

  test('QA-P2-03: Student sees external applied state (proof via seed)', async ({ page }, testInfo) => {
    registerPhase2Test(testInfo, 'QA-P2-03');
    if (!seed?.externalDriveId) test.skip(true, 'Phase 2 seed failed');

    const session = await prepareMintedSession(page, 'student', 'student@vvit.net');
    if (!session) test.skip(true, 'Student mint failed');

    const company = seed.companies?.external || 'QA P2 External';

    await proofStep(page, testInfo, 'Open student drives — external track visible', async () => {
      await page.goto('/student/drives');
      await expect(page.getByText(company, { exact: false }).first()).toBeVisible({ timeout: 25_000 });
      await expect(page.getByText(/applied|proof|submitted/i).first()).toBeVisible({ timeout: 15_000 });
    });
  });

  test('QA-P2-04: CDS views proof on expanded drive', async ({ page }, testInfo) => {
    registerPhase2Test(testInfo, 'QA-P2-04');
    if (!seed?.companies?.external) test.skip(true, 'Phase 2 seed failed');

    const session = await prepareMintedSession(page, 'cdc_member', 'cdc@vvit.net');
    if (!session) test.skip(true, 'CDC mint failed');

    const company = seed.companies.external;

    await proofStep(page, testInfo, 'Open CDC jobs and locate external drive', async () => {
      await page.goto('/cdc/jobs');
      await expect(page.getByText(/Placement Drives/i).first()).toBeVisible({ timeout: 20_000 });
      const filters = page.getByRole('button', { name: 'Filters' });
      if (await filters.isVisible().catch(() => false)) {
        await filters.click();
        await page.getByPlaceholder(/Search by company/i).fill(company);
      }
      const row = page.getByText(company, { exact: false }).first();
      await expect(row).toBeVisible({ timeout: 25_000 });
    });

    await proofStep(page, testInfo, 'Expand Details and see Proof column', async () => {
      const card = page.locator('main').filter({ hasText: company }).first();
      await card.getByRole('button', { name: 'Details' }).click();
      await expect(page.getByText('Proof', { exact: true }).first()).toBeVisible({ timeout: 25_000 });
      const viewProof = page.getByRole('button', { name: /View|Proof/i }).first();
      if (await viewProof.isVisible().catch(() => false)) {
        await viewProof.click();
      }
    });
  });
});
