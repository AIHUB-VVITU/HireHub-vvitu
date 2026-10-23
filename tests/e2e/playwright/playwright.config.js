// @ts-check
import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173';
const apiURL = process.env.PLAYWRIGHT_API_URL || 'http://localhost:8000';
const headed = process.env.HEADED === '1' || process.env.HEADED === 'true';
const slowMo = Number(process.env.PLAYWRIGHT_SLOW_MO || 0);

export default defineConfig({
  testDir: './specs',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { open: headed ? 'on-failure' : 'never', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'playwright-report/results.json' }],
    [
      './reporters/professional-qa-reporter.js',
      {
        outputFile: 'playwright-report/HireHub-QA-Phase1.html',
        phase: '1',
        reportTitle: 'Phase 1 E2E Test Report',
      },
    ],
    [
      './reporters/professional-qa-reporter.js',
      {
        outputFile: 'playwright-report/HireHub-QA-Phase2.html',
        phase: '2',
        reportTitle: 'Phase 2 E2E Test Report',
      },
    ],
  ],
  use: {
    baseURL,
    headless: !headed,
    launchOptions: {
      slowMo: headed ? slowMo || 200 : slowMo,
    },
    trace: headed ? 'on' : 'on-first-retry',
    screenshot: 'on',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {}),
      },
    },
  ],
  webServer: process.env.PLAYWRIGHT_SKIP_WEBSERVER
    ? undefined
    : {
        command: 'npm run dev',
        cwd: '../../../frontend',
        url: baseURL,
        reuseExistingServer: true,
        timeout: 120_000,
        env: {
          VITE_API_URL: apiURL,
        },
      },
});
