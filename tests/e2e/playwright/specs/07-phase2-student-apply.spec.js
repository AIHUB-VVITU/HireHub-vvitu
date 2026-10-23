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

test.describe('Phase 2 — Student internal apply', () => {
  let seed;

  test.beforeAll(() => {
    seed = seedPhase2Data();
  });

  test.beforeEach(async ({ page }) => {
    const session = await prepareMintedSession(page, 'student', 'student@vvit.net');
    if (!session) test.skip(true, 'Student mint failed');
  });

  test('QA-P2-02: Apply to internal QA drive', async ({ page }, testInfo) => {
    registerPhase2Test(testInfo, 'QA-P2-02');
    if (!seed?.internalDriveId) test.skip(true, 'Phase 2 seed failed');

    const driveId = seed.internalDriveId;
    const company = seed.companies?.internal || 'QA P2 Internal';

    await proofStep(page, testInfo, 'Open drive detail', async () => {
      await page.goto(`/student/drives/${driveId}`);
      await expect(page.getByText(company, { exact: false }).first()).toBeVisible({ timeout: 20_000 });
    });

    await proofStep(page, testInfo, 'Apply via modal', async () => {
      const applyBtn = page.getByRole('button', { name: /Apply Now/i }).first();
      if (!(await applyBtn.isVisible().catch(() => false))) {
        await expect(page.getByText(/applied|eligible/i).first()).toBeVisible();
        return;
      }
      await applyBtn.click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible({ timeout: 10_000 });
      const fileInputs = dialog.locator('input[type="file"]');
      const count = await fileInputs.count();
      for (let i = 0; i < count; i += 1) {
        await fileInputs.nth(i).setInputFiles(proofFixture);
      }
      await dialog.getByRole('checkbox').check();
      const confirm = dialog.getByRole('button', { name: /Confirm Application/i });
      await expect(confirm).toBeEnabled({ timeout: 10_000 });
      await confirm.click();
      await expect(page.getByText(/success|applied|submitted/i).first()).toBeVisible({ timeout: 20_000 });
    });

    await proofStep(page, testInfo, 'Verify My Applications', async () => {
      await page.goto('/student/applications');
      await page.getByPlaceholder(/Search company or position/i).fill(company);
      await expect(page.getByText(company, { exact: false }).first()).toBeVisible({ timeout: 20_000 });
    });
  });
});
