/* global window,document */
import { createRequire } from 'node:module';
import { test, expect } from '@playwright/test';
import { startServer } from './server.mjs';
let server;
test.beforeAll(async () => {
  server = await startServer();
});
test.afterAll(async () => {
  await server?.close();
});
const sizes = [320, 375, 390, 768, 1024, 1440, 1920];
test('Portada SSR, accesibilidad, tamaños y separación de áreas', async ({ page }) => {
  const requests = new Set(),
    errors = [];
  page.on('request', (r) => requests.add(r.url()));
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (m) => {
    if (/NG0913|NG05\d+|hydration mismatch/i.test(m.text())) errors.push(m.text());
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 800 });
  const response = await page.goto(server.url);
  const html = await response.text();
  expect(html).toContain('<header');
  expect(html).toContain('<footer');
  expect(html).not.toMatch(/Administración no disponible|app-showcase|lsg-logo-original/);
  await expect(page.getByRole('banner')).toHaveCount(1);
  await expect(page.getByRole('contentinfo')).toHaveCount(1);
  await expect(page.getByRole('main')).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Los Santos Garage · Inicio' })).toHaveAttribute(
    'href',
    '/',
  );
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh', /.*/);
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
  for (const width of sizes) {
    await page.setViewportSize({ width, height: 850 });
    await expect(page.locator('lsg-mobile-navigation button:visible')).toHaveCount(
      width < 768 ? 1 : 0,
    );
    await expect(page.getByRole('navigation', { name: 'Principal', exact: true })).toHaveCount(
      width >= 768 ? 1 : 0,
    );
    for (const size of ['100%', '200%']) {
      await page.evaluate((value) => {
        document.documentElement.style.fontSize = value;
      }, size);
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= window.innerWidth &&
            [...document.querySelectorAll('h1,.copy,.brand')].every(
              (n) => n.scrollWidth <= n.clientWidth + 1,
            ),
        ),
        String(width) + ' ' + size,
      ).toBe(true);
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '';
    });
    if (width === 320 || width === 1440) {
      if (width === 320) await page.locator('lsg-mobile-navigation button:visible').click();
      const violations = await page.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: {
              type: 'tag',
              values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
            },
          })
        ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      );
      expect.soft(violations).toEqual([]);
      if (width === 320) await page.keyboard.press('Escape');
    }
  }
  await expect(
    page
      .getByRole('navigation', { name: 'Principal', exact: true })
      .getByRole('link', { name: 'Inicio' }),
  ).toHaveAttribute('aria-current', 'page');
  expect(
    await page
      .locator('a')
      .evaluateAll((links) =>
        links
          .map((a) => a.getAttribute('href'))
          .every(
            (url) =>
              [
                '/',
                '#contenido',
                '/catalogo',
                '/cotizacion',
                '/performance',
                '/dinamometro',
                '/reprogramaciones',
                '/reprogramaciones#consulta',
                '/servicios',
                '/blog',
                '/proyectos',
                '/nosotros',
                '/contacto',
              ].includes(url) ||
              url.startsWith('/servicios/') ||
              url.startsWith('/catalogo?') ||
              url.startsWith('/catalogo/') ||
              url.startsWith('https://wa.me/'),
          ),
      ),
  ).toBe(true);
  expect([...requests].some((url) => url.endsWith('.webp'))).toBe(true);
  expect([...requests].some((url) => url.endsWith('.png'))).toBe(false);
  const initial = new Set(requests);
  expect([...initial].some((url) => url.includes('/api/v1/'))).toBe(false);
  for (const url of initial)
    if (url.endsWith('.js'))
      expect(await (await page.request.get(url)).text()).not.toMatch(
        /X-LSG-Client|catalog.html|mot[o]rcycles.manage|Acceso privado|Ficha del producto/i,
      );
  await page.route('**/api/v1/auth/refresh', (r) =>
    r.fulfill({ status: 401, json: { success: false } }),
  );
  await page.goto(server.url + '/admin');
  await expect(page.getByRole('heading')).toHaveText('Iniciar sesión');
  expect([...requests].some((url) => url.endsWith('.js') && !initial.has(url))).toBe(true);
  await expect(page.getByRole('banner')).toHaveCount(0);
  expect(errors).toEqual([]);
});
test('Salto, teclado, Escape y cierre al navegar desde el 404', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  expect((await page.goto(server.url + '/missing')).status()).toBe(404);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh', /.*/);
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Saltar al contenido' });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await skip.focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('header .brand')).toBeFocused();
  await page.keyboard.press('Tab');
  const button = page.locator('lsg-mobile-navigation button:visible');
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute('aria-controls', 'mobile-links');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('combobox')).toBeFocused();
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Volver al inicio' })).toBeFocused();
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(page.locator('#mobile-links a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
  await expect(page.locator('#mobile-links')).toBeHidden();
  await page.keyboard.press('Space');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#mobile-links')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('#mobile-links a').first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveTitle('Los Santos Garage');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await expect(page.locator('#mobile-links a').first()).toHaveAttribute('aria-current', 'page');
  await page.locator('#mobile-links a').first().click();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});
