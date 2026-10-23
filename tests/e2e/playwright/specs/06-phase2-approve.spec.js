// @ts-check
import { test, expect } from '@playwright/test';
import { prepareMintedSession } from '../helpers/mintSession.js';
import { registerPhase2Test, proofStep } from '../helpers/qaSteps.js';
import { seedPhase2Data } from '../helpers/phase2Seed.js';

test.describe.configure({ timeout: 90_000 });

test.describe('Phase 2 — Director approve member drive', () => {
  let seed;

  test.beforeAll(() => {
    seed = seedPhase2Data();
  });

  test.beforeEach(async ({ page }) => {
    const session = await prepareMintedSession(page, 'cdc_director', 'director@vvit.net');
    if (!session) test.skip(true, 'Mongo/API seed unavailable');
  });

  test('QA-P2-01: Approve pending QA drive', async ({ page }, testInfo) => {
    registerPhase2Test(testInfo, 'QA-P2-01');
    if (!seed?.companies?.pending) test.skip(true, 'Phase 2 seed failed');

    const company = seed.companies.pending;

    await proofStep(page, testInfo, 'Open pending approvals', async () => {
      await page.goto('/director/pending-approvals');
      await expect(page.getByRole('heading', { name: /Drive Approvals/i })).toBeVisible({ timeout: 20_000 });
    });

    await proofStep(page, testInfo, 'Locate seeded pending drive', async () => {
      await expect(page.getByText(company, { exact: false }).first()).toBeVisible({ timeout: 20_000 });
    });

    await proofStep(page, testInfo, 'Approve drive via UI', async () => {
      const row = page.locator('tr', { hasText: company }).first();
      await row.getByRole('button', { name: 'Approve' }).click();
      await expect(page.getByRole('heading', { name: 'Approve Drive Concept' })).toBeVisible();
      await page.getByRole('button', { name: 'Approve Drive' }).click();
      await expect(page.getByText(/approved|success/i).first()).toBeVisible({ timeout: 15_000 });
    });
  });
});
