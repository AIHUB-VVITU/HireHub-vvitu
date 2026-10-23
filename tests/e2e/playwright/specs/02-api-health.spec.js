// @ts-check
import { test, expect } from '@playwright/test';
import { registerPhase1Test } from '../helpers/qaSteps.js';

const apiURL = process.env.PLAYWRIGHT_API_URL || 'http://localhost:8000';

test.describe('API availability (needs backend + Mongo for full app)', () => {
  test('Step 1: OpenAPI docs respond when API is up', async ({ request }, testInfo) => {
    registerPhase1Test(testInfo, 'QA-API-01');

    await test.step('GET /docs', async () => {
      const res = await request.get(`${apiURL}/docs`, { timeout: 5_000 }).catch(() => null);
      if (!res) {
        test.skip(true, 'Backend not running at ' + apiURL);
        return;
      }
      expect(res.status()).toBe(200);
      await testInfo.attach('proof: API response metadata', {
        body: JSON.stringify({ url: `${apiURL}/docs`, status: res.status() }, null, 2),
        contentType: 'application/json',
      });
    });
  });

  test('Step 2: CDC applicants route requires auth', async ({ request }, testInfo) => {
    registerPhase1Test(testInfo, 'QA-API-02');

    await test.step('GET applicants without token → 401/403', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request
        .get(`${apiURL}/api/cdc/notifications/${fakeId}/applicants`, { timeout: 5_000 })
        .catch(() => null);
      if (!res) {
        test.skip(true, 'Backend not running');
        return;
      }
      const status = res.status();
      expect([401, 403, 422]).toContain(status);
      await testInfo.attach('proof: API response metadata', {
        body: JSON.stringify({ status, expected: [401, 403, 422] }, null, 2),
        contentType: 'application/json',
      });
    });
  });
});
