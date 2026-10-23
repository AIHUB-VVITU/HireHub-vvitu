// @ts-check
import { test, expect } from '@playwright/test';
import { prepareMintedSession } from '../helpers/mintSession.js';
import { registerPhase2Test, proofStep } from '../helpers/qaSteps.js';
import { seedPhase2Data } from '../helpers/phase2Seed.js';

test.describe.configure({ timeout: 90_000 });

test.describe('Phase 2 — Final results', () => {
  let seed;

  test.beforeAll(() => {
    seed = seedPhase2Data();
  });

  test('QA-P2-05: CDC View Final Results', async ({ page }, testInfo) => {
    registerPhase2Test(testInfo, 'QA-P2-05');
    if (!seed?.companies?.final) test.skip(true, 'Phase 2 seed failed');

    const session = await prepareMintedSession(page, 'cdc_member', 'cdc@vvit.net');
    if (!session) test.skip(true, 'CDC mint failed');

    const company = seed.companies.final;

    await proofStep(page, testInfo, 'Find final-results seed drive', async () => {
      await page.goto('/cdc/jobs');
      await expect(page.getByText(/Placement Drives/i).first()).toBeVisible({ timeout: 20_000 });
      const filters = page.getByRole('button', { name: 'Filters' });
      if (await filters.isVisible().catch(() => false)) {
        await filters.click();
        await page.getByPlaceholder(/Search by company/i).fill(company);
      }
      await expect(page.getByText(company, { exact: false }).first()).toBeVisible({ timeout: 25_000 });
    });

    await proofStep(page, testInfo, 'Open final results dialog', async () => {
      const card = page.locator('main').filter({ hasText: company }).first();
      await card.getByRole('button', { name: 'Details' }).click();
      await card.getByRole('button', { name: 'View Final Results' }).click();
      await expect(page.getByRole('dialog').getByText(/Final|Selected|Result/i).first()).toBeVisible({
        timeout: 20_000,
      });
    });
  });

  test('QA-P2-06: Student View Final Results on application', async ({ page }, testInfo) => {
    registerPhase2Test(testInfo, 'QA-P2-06');
    if (!seed?.companies?.final) test.skip(true, 'Phase 2 seed failed');

    const session = await prepareMintedSession(page, 'student', 'student@vvit.net');
    if (!session) test.skip(true, 'Student mint failed');

    const company = seed.companies.final;

    await proofStep(page, testInfo, 'Open My Applications', async () => {
      await page.goto('/student/applications');
      await page.getByPlaceholder(/Search company or position/i).fill(company);
      await expect(page.getByText(company, { exact: false }).first()).toBeVisible({ timeout: 25_000 });
    });

    await proofStep(page, testInfo, 'Open student final results panel', async () => {
      await page.getByRole('button', { name: 'Details' }).first().click();
      await page.getByRole('button', { name: 'View Final Results' }).first().click();
      await expect(page.getByRole('dialog').getByText(/Final|Result|Round/i).first()).toBeVisible({
        timeout: 20_000,
      });
    });
  });
});
