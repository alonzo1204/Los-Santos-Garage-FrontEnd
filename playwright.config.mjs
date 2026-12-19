import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.e2e.mjs',
  workers: 1,
  timeout: 30000,
  webServer: {
    command:
      'node node_modules/@angular/cli/bin/ng.js serve --host 127.0.0.1 --port 4281 --prebundle=false',
    url: 'http://127.0.0.1:4281/design-system',
    timeout: 120000,
    reuseExistingServer: false,
  },
  use: { browserName: 'chromium' },
});
