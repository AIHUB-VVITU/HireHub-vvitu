// @ts-check
import { test } from '@playwright/test';
import { getCatalogEntry } from './qaCatalog.js';

/** Attach professional QA metadata for the HTML report. */
export function registerQaTest(testInfo, qaId, phase = '1') {
  const entry = getCatalogEntry(qaId);
  testInfo.annotations.push({ type: 'qa-phase', description: String(phase) });
  testInfo.annotations.push({ type: 'qa-id', description: qaId });
  if (entry) {
    testInfo.annotations.push({ type: 'area', description: entry.area });
    testInfo.annotations.push({ type: 'hirehub-flow', description: entry.hireHubFlow });
    testInfo.annotations.push({ type: 'purpose', description: entry.purpose });
    testInfo.annotations.push({ type: 'why', description: entry.why });
    testInfo.annotations.push({ type: 'expected', description: entry.expected });
    testInfo.annotations.push({ type: 'preconditions', description: entry.preconditions });
  }
}

/** @deprecated use registerQaTest */
export function registerPhase1Test(testInfo, qaId) {
  registerQaTest(testInfo, qaId, '1');
}

export function registerPhase2Test(testInfo, qaId) {
  registerQaTest(testInfo, qaId, '2');
}

/**
 * Run a Playwright test.step and attach a PNG proof screenshot (evidence).
 */
export async function proofStep(page, testInfo, stepLabel, fn) {
  await test.step(stepLabel, async () => {
    await fn();
    const body = await page.screenshot({ fullPage: true });
    const safeName = stepLabel.replace(/[^\w\s-]/g, '').trim().slice(0, 80) || 'step';
    await testInfo.attach(`proof: ${safeName}`, {
      body,
      contentType: 'image/png',
    });
  });
}
