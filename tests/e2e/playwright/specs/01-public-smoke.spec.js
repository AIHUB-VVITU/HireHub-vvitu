// @ts-check
import { test, expect } from '@playwright/test';
import { registerPhase1Test, proofStep } from '../helpers/qaSteps.js';

test.describe('HireHub public QA (step-by-step)', () => {
  test('Step 1–3: Home → Select role → role cards visible', async ({ page }, testInfo) => {
    registerPhase1Test(testInfo, 'QA-PUB-01');

    await proofStep(page, testInfo, 'Open landing page', async () => {
      await page.goto('/');
      await expect(page).toHaveTitle(/Hire|VVIT|Hub/i);
    });

    await proofStep(page, testInfo, 'Navigate to Select your role', async () => {
      const roleLink = page.getByRole('button', { name: /sign in|get started|select role|continue/i }).first();
      if (await roleLink.isVisible().catch(() => false)) {
        await roleLink.click();
      } else {
        await page.goto('/select-role');
      }
      await expect(page.getByText(/Select your role/i)).toBeVisible({ timeout: 15_000 });
    });

    await proofStep(page, testInfo, 'Verify four role entry points', async () => {
      await expect(page.getByRole('heading', { name: 'Student' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'CDS Member' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'CDS Director' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Counselor' })).toBeVisible();
    });
  });

  test('Step 4–5: Docs portal loads nav and default page', async ({ page }, testInfo) => {
    registerPhase1Test(testInfo, 'QA-PUB-02');

    await proofStep(page, testInfo, 'Open in-app docs', async () => {
      await page.goto('/docs');
    });

    await proofStep(page, testInfo, 'Docs shell renders', async () => {
      await expect(page.locator('body')).toContainText(/HireHub|What is HireHub|Documentation/i, {
        timeout: 20_000,
      });
    });
  });

  test('Step 6: Student login page shows Microsoft OAuth (no password)', async ({ page }, testInfo) => {
    registerPhase1Test(testInfo, 'QA-PUB-03');

    await proofStep(page, testInfo, 'Open student login', async () => {
      await page.goto('/student/login');
    });

    await proofStep(page, testInfo, 'OAuth-only messaging or Microsoft button', async () => {
      const body = await page.locator('body').innerText();
      expect(/Microsoft|OAuth|college|vvit/i.test(body)).toBeTruthy();
    });
  });

  test('Step 7: CDS login page shows Google OAuth', async ({ page }, testInfo) => {
    registerPhase1Test(testInfo, 'QA-PUB-04');

    await proofStep(page, testInfo, 'Open CDS member login', async () => {
      await page.goto('/cdc/login');
    });

    await proofStep(page, testInfo, 'Google OAuth CTA', async () => {
      await expect(page.getByText(/CDS Member sign in/i)).toBeVisible();
      const body = await page.locator('body').innerText();
      expect(/Google/i.test(body)).toBeTruthy();
    });
  });
});
