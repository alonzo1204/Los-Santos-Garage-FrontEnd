/* global document,console,performance,process,fetch,setTimeout */
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const server = spawn(
  process.execPath,
  [
    'node_modules/@angular/cli/bin/ng.js',
    'serve',
    '--host',
    '127.0.0.1',
    '--port',
    '4282',
    '--prebundle=false',
  ],
  { windowsHide: true, stdio: 'inherit' },
);
try {
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw Error('Servidor no disponible');
    if (
      await fetch('http://127.0.0.1:4282/design-system')
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (/NG0913|NG05\d+|hydration mismatch/i.test(m.text())) errors.push(m.text());
    });
    for (const [route, name] of [
      ['', 'inicio'],
      ['catalogo', 'catalogo'],
      ['catalogo/lsg-demo-kaw-001', 'detalle'],
    ]) {
      const response = await page.goto('http://127.0.0.1:4282/' + route);
      assert.equal(response.status(), 200);
      assert((await response.text()).includes('[DEMO]'));
      await page.waitForSelector('app-root[ng-version]');
      const pic = page.locator('main img[src*="demo-images"]').first();
      await pic.scrollIntoViewIfNeeded();
      await pic.evaluate((img) => img.decode());
      for (const width of [375, 1440]) {
        await page.setViewportSize({ width, height: 940 });
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({
          path: '.angular/review/macro03/dev-' + name + '-' + width + '.png',
          fullPage: true,
        });
      }
      console.log(
        name,
        await page.evaluate(() => ({
          dom: performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd,
          paint: performance.getEntriesByType('paint').map((p) => [p.name, p.startTime]),
        })),
      );
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
} finally {
  server.kill();
}
