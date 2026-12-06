// @ts-check
import { test, expect } from '@playwright/test';
import { prepareMintedSession } from '../helpers/mintSession.js';
import { registerPhase1Test, proofStep } from '../helpers/qaSteps.js';

test.describe('Student authenticated QA', () => {
  test.beforeEach(async ({ page }) => {
    const session = await prepareMintedSession(page, 'student', 'student@vvit.net');
    if (!session) {
      test.skip(true, 'Could not mint student session — seed student@vvit.net in Mongo');
    }
  });

  test('Step 1–3: Default route → Placement Drives catalog', async ({ page }, testInfo) => {
    registerPhase1Test(testInfo, 'QA-STU-01');

    await proofStep(page, testInfo, 'Open /student/drives and verify catalog', async () => {
      await page.goto('/student/drives', { waitUntil: 'domcontentloaded' });
      await expect(page).toHaveURL(/\/student\/drives/, { timeout: 20_000 });
      await expect(page.getByRole('heading', { name: 'Placement Drives', exact: true })).toBeVisible({
        timeout: 25_000,
      });
      await expect(page.getByText(/Browse and apply to placement opportunities/i)).toBeVisible();
      await expect(page.getByText(/Total Drives:/i).first()).toBeVisible();
    });
  });

  test('Step 4–5: My Applications page loads', async ({ page }, testInfo) => {
    registerPhase1Test(testInfo, 'QA-STU-02');

    await proofStep(page, testInfo, 'Navigate to applications', async () => {
      await page.goto('/student/applications');
      await page.waitForLoadState('domcontentloaded');
    });

    await proofStep(page, testInfo, 'Applications shell', async () => {
      await expect(page.getByRole('heading', { name: 'My Applications' })).toBeVisible({
        timeout: 20_000,
      });
    });
  });
});
