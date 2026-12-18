import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.e2e.mjs',
  workers: 1,
  timeout: 30000,
  use: { browserName: 'chromium' },
});
