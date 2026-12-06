// @ts-check
import { test, expect } from '@playwright/test';
import { prepareMintedSession } from '../helpers/mintSession.js';
import { registerPhase1Test, proofStep } from '../helpers/qaSteps.js';

test.describe('CDC Director QA (approval workflow entry)', () => {
  test.beforeEach(async ({ page }) => {
    const session = await prepareMintedSession(page, 'cdc_director', 'director@vvit.net');
    if (!session) {
      test.skip(true, 'Could not mint director session — seed director@vvit.net');
    }
  });

  test('Step 1–3: Pending approvals queue', async ({ page }, testInfo) => {
    registerPhase1Test(testInfo, 'QA-DIR-01');

    await proofStep(page, testInfo, 'Open director pending approvals', async () => {
      await page.goto('/director/pending-approvals');
      await page.waitForLoadState('domcontentloaded');
    });

    await proofStep(page, testInfo, 'Approval workspace visible', async () => {
      await expect(page.getByRole('heading', { name: /Drive Approvals/i })).toBeVisible({
        timeout: 20_000,
      });
      await expect(page.getByRole('tab', { name: 'Pending' })).toBeVisible();
    });
  });

  test('Step 4–5: Director can view all placement drives', async ({ page }, testInfo) => {
    registerPhase1Test(testInfo, 'QA-DIR-02');

    await proofStep(page, testInfo, 'Open director drives list', async () => {
      await page.goto('/director/drives');
      await page.waitForLoadState('domcontentloaded');
    });

    await proofStep(page, testInfo, 'Same placement drives UI as CDS', async () => {
      await expect(page.getByRole('heading', { name: 'Placement Drives', exact: true })).toBeVisible({
        timeout: 20_000,
      });
    });
  });
});

test.describe('CDC Member create-drive entry', () => {
  test.beforeEach(async ({ page }) => {
    const session = await prepareMintedSession(page, 'cdc_member', 'cdc@vvit.net');
    if (!session) {
      test.skip(true, 'Could not mint CDC session');
    }
  });

  test('Step 1–2: Create job notification form loads', async ({ page }, testInfo) => {
    registerPhase1Test(testInfo, 'QA-CDC-02');

    await proofStep(page, testInfo, 'Open create drive', async () => {
      await page.goto('/cdc/create-job');
      await page.waitForLoadState('domcontentloaded');
    });

    await proofStep(page, testInfo, 'Company section of create-drive form', async () => {
      await expect(page.getByText(/Company/i).first()).toBeVisible({ timeout: 20_000 });
    });
  });
});
