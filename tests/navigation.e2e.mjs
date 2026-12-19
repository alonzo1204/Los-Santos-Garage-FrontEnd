/* global document, window, MutationObserver */
import { test, expect } from '@playwright/test';
import { startServer } from './server.mjs';

let server;
test.beforeAll(async () => {
  server = await startServer();
});
test.afterAll(async () => {
  await server?.close();
});

test('Hidratación pública, acceso administrativo y 404', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    const text = message.text();
    if (message.location().url === server.url + '/api/v1/auth/refresh' && text.includes('401'))
      return;
    if (
      message.location().url === server.url + '/missing' &&
      text.includes('Failed to load resource') &&
      text.includes('404')
    )
      return;
    if (message.type() === 'error' || /NG05\d+|hydration mismatch/i.test(text)) errors.push(text);
  });

  // Keep the actual parsed SSR node before the application module can execute.
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      const heading = document.querySelector('h1');
      if (heading) {
        window.initialHeading = heading;
        observer.disconnect();
      }
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  const home = await page.goto(server.url);
  expect(await home.text()).toMatch(/<h1[^>]*>Los Santos <span[^>]*>Garage<\/span><\/h1>/);
  await expect(page.locator('app-root')).toHaveAttribute('ng-version', /^22\./);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh', /.*/);
  await expect(page.getByRole('heading')).toHaveText('Los Santos Garage');
  expect(await page.evaluate(() => window.initialHeading === document.querySelector('h1'))).toBe(
    true,
  );
  await page.route('**/api/v1/auth/refresh', (r) =>
    r.fulfill({ status: 401, json: { success: false } }),
  );
  await page.goto(server.url + '/admin');
  await expect(page.getByRole('heading')).toHaveText('Iniciar sesión');
  await page.getByRole('link', { name: 'Volver al inicio' }).click();
  await expect(page).toHaveURL(server.url + '/');
  await expect(page.getByRole('heading')).toHaveText('Los Santos Garage');
  expect((await page.goto(server.url + '/missing')).status()).toBe(404);
  await expect(page.getByRole('heading')).toHaveText('Página no encontrada');
  await page.getByRole('link', { name: 'Volver al inicio' }).click();
  await expect(page.getByRole('heading')).toHaveText('Los Santos Garage');
  expect(errors).toEqual([]);
});
