/* global window, document, getComputedStyle */
import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { startServer } from './server.mjs';

const dev = 'http://127.0.0.1:4281';
function luminance(rgb) {
  const channels = rgb
    .match(/\d+/g)
    .map(Number)
    .map((value) => value / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
function contrast(foreground, background) {
  const a = luminance(foreground),
    b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
test('Logo idéntico en ambos entornos y showcase ausente en producción', async ({ request }) => {
  const server = await startServer();
  try {
    const path = '/brand/lsg-logo-original.png';
    const png = await readFile('public' + path);
    expect(createHash('sha256').update(png).digest('hex')).toBe(
      '3e753924140cb9399e3d06cfa47ecb48d1665054ab92cdf0f8a354009329d721',
    );
    for (const base of [server.url, dev]) {
      const response = await request.get(base + path);
      expect(response.status()).toBe(200);
      expect((await response.body()).equals(png)).toBe(true);
      for (const width of [96, 192, 384]) {
        const file = '/brand/lsg-logo-' + width + '.webp';
        const asset = await request.get(base + file);
        expect(asset.headers()['content-type']).toBe('image/webp');
        const buffer = await asset.body();
        expect(buffer.equals(await readFile('public' + file))).toBe(true);
        if (width <= 192) expect(buffer.length).toBeLessThan(30000);
      }
    }
    expect((await request.get(server.url + '/design-system')).status()).toBe(404);
  } finally {
    await server.close();
  }
});
test('Sistema visual en desarrollo', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.text().includes('NG0913')) errors.push(m.text());
  });
  page.on('request', (r) => {
    if (!r.url().startsWith(dev) || r.url().includes('lsg-logo-original.png')) errors.push(r.url());
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(dev + '/design-system');
  await expect(page.getByRole('heading', { name: 'Sistema visual' })).toBeVisible();
  await page.locator('.proof').last().scrollIntoViewIfNeeded();
  await page.locator('img').evaluateAll((images) =>
    Promise.all(
      images.map(async (img) => {
        await img.decode();
        if (!img.currentSrc.endsWith('.webp')) throw Error(img.currentSrc);
      }),
    ),
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => document.fonts.ready.then(() => true));
  expect(
    await page.evaluate(() =>
      [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family),
    ),
  ).toEqual(expect.arrayContaining(['Inter', 'Barlow Condensed']));
  await page.keyboard.press('Tab');
  const first = page.getByRole('button', { name: 'Público' });
  await expect(first).toBeFocused();
  await expect(first).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Admin' })).toHaveAttribute('aria-pressed', 'true');
  for (const name of ['Admin', 'Público']) {
    await page.getByRole('button', { name }).click();
    const samples = await page
      .locator('button[lsgButton],lsg-badge,lsg-alert,input')
      .evaluateAll((nodes) =>
        nodes.map((node) => {
          const style = getComputedStyle(node);
          return {
            color: style.color,
            background: style.backgroundColor,
            border: node.matches('input:enabled') ? style.borderTopColor : null,
          };
        }),
      );
    for (const { color, background, border } of samples) {
      expect(contrast(color, background)).toBeGreaterThanOrEqual(4.5);
      if (border) expect(contrast(border, background)).toBeGreaterThanOrEqual(3);
    }
    for (const width of [320, 768, 1280]) {
      await page.setViewportSize({ width, height: 850 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
    }
    expect(
      await page
        .locator('button,input')
        .evaluateAll((nodes) => nodes.every((n) => n.getBoundingClientRect().height >= 44)),
    ).toBe(true);
  }
  await page.getByRole('link', { name: 'Controles' }).click();
  await expect(page).toHaveURL(/design-system#controles/);
  await page.getByRole('button', { name: 'Principal' }).click();
  await expect(page.getByText('Selección · primary')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Desactivado' })).toBeDisabled();
  const input = page.getByLabel('Nombre', { exact: false });
  await input.fill('Á');
  await expect(input).toHaveAccessibleDescription('Faltan caracteres.');
  await input.fill('Ángel');
  await expect(input).toHaveAttribute('aria-invalid', 'false');
  await expect(page.getByLabel('Solo consulta')).toBeDisabled();
  expect(
    await page
      .locator('lsg-spinner,lsg-skeleton')
      .evaluateAll((nodes) => nodes.every((n) => getComputedStyle(n).animationName === 'none')),
  ).toBe(true);
  await page.setViewportSize({ width: 640, height: 850 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  expect(errors).toEqual([]);
});

test('Estados del formulario y accesibilidad de ambos temas', async ({ page }) => {
  await page.goto(dev + '/design-system');
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const theme of ['Público', 'Admin']) {
    await page.getByRole('button', { name: theme }).click();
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
    const action = page.getByRole('button', { name: 'Principal' });
    await action.hover();
    await expect(action).toHaveCSS('filter', 'brightness(0.9)');
    await page.mouse.down();
    await expect(action).toHaveCSS('filter', 'brightness(0.78)');
    await page.mouse.up();
    await page.setViewportSize({ width: 640, height: 850 });
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
    });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '';
    });
  }
  const name = page.getByLabel('Nombre', { exact: false });
  const submit = page.locator('button[type=submit]');
  await submit.click();
  await expect(name).toHaveAccessibleDescription('Escribe un nombre.');
  await name.fill('María');
  await page.getByLabel('Referencia').fill('ABC');
  await submit.focus();
  await page.keyboard.press('Enter');
  await expect(submit).toBeDisabled();
  await expect(submit).toHaveAttribute('aria-busy', 'true');
  await expect(page.getByText('Validación correcta. No se enviaron datos.')).toBeVisible();
  await page.getByRole('button', { name: 'Restablecer' }).click();
  await expect(name).toHaveValue('');
  await expect(page.getByLabel('Referencia')).toHaveValue('A–');
  await expect(name).toHaveAccessibleDescription('Escribe al menos tres caracteres.');
  await expect(page.getByText(/Sin visitar.*Sin cambios/)).toBeVisible();
});
