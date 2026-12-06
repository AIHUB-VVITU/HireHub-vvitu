// @ts-check
import { test, expect } from '@playwright/test';
import { prepareMintedSession } from '../helpers/mintSession.js';
import { registerPhase1Test, proofStep } from '../helpers/qaSteps.js';

test.describe('CDS authenticated QA (Mongo + seed required)', () => {
  test.beforeEach(async ({ page }) => {
    const session = await prepareMintedSession(page, 'cdc_member', 'cdc@vvit.net');
    if (!session) {
      test.skip(true, 'Could not mint CDC session — start Mongo, seed users, and API');
    }
  });

  test('Step 1–4: CDS placement drives list loads', async ({ page }, testInfo) => {
    registerPhase1Test(testInfo, 'QA-CDC-01');

    await proofStep(page, testInfo, 'Open CDC jobs / drives page', async () => {
      await page.goto('/cdc/jobs');
      await page.waitForLoadState('domcontentloaded');
    });

    await proofStep(page, testInfo, 'Placement drives heading and metrics', async () => {
      await expect(page.getByRole('heading', { name: 'Placement Drives', exact: true })).toBeVisible({
        timeout: 20_000,
      });
      await expect(page.getByText(/Total:/i).first()).toBeVisible();
    });
  });
});
