/* global document, window,localStorage,URL */
import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { once } from 'node:events';
import process from 'node:process';
import { startServer } from './server.mjs';
const id = '12345678-1111-4222-8111-123456789012';
const ref = { id, name: 'Serie QA', slug: 'serie-qa' };
const image = { url: 'https://example.invalid/qa.webp', altText: 'Pieza de prueba' };
const match = {
  variantId: id,
  variant: 'Base QA',
  motorcycleBrand: 'Marca QA',
  motorcycleModel: 'Modelo QA',
  generation: 'Serie QA',
  yearFrom: 2020,
  yearTo: null,
  fitmentType: 'DIRECT',
  verificationStatus: 'VERIFIED',
};
let server, backend, amount, missing, requests;
function fixture(path) {
  const url = new URL(path, 'http://localhost'),
    key = url.pathname.replace('/api/v1/public/', '');
  const card = {
    id,
    slug: 'pieza-qa',
    title: 'Pieza de prueba QA',
    sku: 'QA-001',
    category: ref,
    brand: ref,
    regularPrice: '25.00',
    salePrice: amount,
    effectivePrice: amount,
    priceOnRequest: false,
    currency: 'PEN',
    availability: 'IN_STOCK',
    image,
    productType: 'PART',
    compatibilityType: 'SPECIFIC',
    match: url.searchParams.has('variantId')
      ? { kind: 'VERIFIED', fitmentTypes: ['DIRECT'] }
      : null,
  };
  const success = (data) => ({ success: true, data });
  const page = Number(url.searchParams.get('page') || 1);
  function list(data, total = data.length) {
    return {
      ...success(data),
      pagination: {
        total,
        limit: 12,
        totalPages: Math.ceil(total / 12),
        page,
        hasNextPage: total > page * 12,
        hasPreviousPage: page > 1,
      },
    };
  }
  if (key.startsWith('motorcycles/')) {
    const node = { ...ref, brandId: id, modelId: id, generationId: id };
    return key.endsWith(id) ? success(node) : list([node]);
  }
  if (key === 'products/brands' || key === 'products/categories') return list([ref]);
  if (key === 'products/featured') return list([card]);
  if (key === 'products')
    return url.searchParams.get('search') === 'vacío' ? list([]) : list([card], 13);
  if (key.endsWith('/compatibilities')) return list([match]);
  if (key.endsWith('/related')) return list([]);
  if (key === 'products/pieza-qa' && !missing)
    return success({
      ...card,
      images: [image, { ...image, url: 'https://example.invalid/dos.webp' }],
      attributes: [{ key: 'test', label: 'Medida QA', value: 42, unit: 'mm' }],
      description: 'Ficha de ensayo',
      compatibilities: [match],
      condition: 'NEW',
    });
  return { success: false, code: 'PRODUCT_NOT_FOUND' };
}
test.beforeAll(async () => {
  backend = createServer((req, res) => {
    const data = fixture(req.url);
    res.writeHead(data.success ? 200 : 404, { 'content-type': 'application/json' });
    res.end(JSON.stringify(data));
  });
  backend.listen(0, '127.0.0.1');
  await once(backend, 'listening');
  process.env.LSG_PUBLIC_API = 'http://127.0.0.1:' + backend.address().port + '/api/v1';
  server = await startServer();
});
test.afterAll(async () => {
  await server?.close();
  backend.closeAllConnections();
  backend.close();
  delete process.env.LSG_PUBLIC_API;
});
test.beforeEach(async ({ page }) => {
  amount = '19.90';
  missing = false;
  requests = [];
  page.on('pageerror', (e) => requests.push(e.message));
  page.on('console', (m) => {
    if (/NG05\d+|hydration mismatch/i.test(m.text())) requests.push(m.text());
  });
  await page.route('https://example.invalid/**', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320"><rect width="400" height="320" fill="#f3f3f4"/><circle cx="200" cy="150" r="92" fill="none" stroke="' +
        (route.request().url().endsWith('/a.webp') ? '#d40101' : '#303034') +
        '" stroke-width="34"/><circle cx="200" cy="150" r="57" fill="none" stroke="#aaa" stroke-width="6"/><text x="200" y="300" text-anchor="middle">QA · MUESTRA</text></svg>',
    }),
  );
  await page.route('**/api/v1/**', (route) => {
    const req = route.request();
    expect(req.url()).toContain('/public/');
    expect(req.headers().authorization).toBeUndefined();
    expect(req.method()).toBe('GET');
    const data = fixture(req.url());
    return route.fulfill({ status: data.success ? 200 : 404, json: data });
  });
});
test.afterEach(() => expect(requests).toEqual([]));
async function go(page, path) {
  const response = await page.goto(server.url + path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh', /.*/);
  return response;
}
const button = (p, name) => p.getByRole('button', { name, exact: true });
const shot = (page, name) =>
  page.screenshot({ path: '.angular/review/macro04/qa-' + name + '.png', fullPage: true });
async function check(page) {
  if (!(await page.evaluate(() => !!window.axe)))
    await page.addScriptTag({
      path: createRequire(import.meta.url).resolve('axe-core/axe.min.js'),
    });
  const violations = await page.evaluate(async () =>
    (
      await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })
    ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  );
  expect.soft(violations).toEqual([]);
}
test('SSR público, detalle, galería y 404', async ({ page }) => {
  const response = await go(page, '/catalogo/pieza-qa');
  const html = await response.text();
  expect(response.status()).toBe(200);
  expect(html).toContain('Ficha de ensayo');
  expect(html).toContain('application/ld+json');
  expect(html).not.toMatch(/internalNotes|storagePath|accessToken/);
  await expect(page.locator('h1')).toHaveText('Pieza de prueba QA');
  await button(page, 'Ver imagen 2').click();
  await button(page, 'Ampliar imagen').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(button(page, 'Ampliar imagen')).toBeFocused();
  expect((await go(page, '/catalogo/ausente')).status()).toBe(404);
});
test('Buscar, filtrar, paginar y regresar', async ({ page }) => {
  await go(page, '/');
  const input = page.getByRole('combobox', { name: 'Buscar repuestos' });
  await input.fill('QA');
  await expect(page.getByRole('option')).toHaveCount(1);
  await input.press('Escape');
  await input.press('Enter');
  await expect(page).toHaveURL(/search=QA/);
  await page.locator('aside').getByLabel('Moneda').selectOption('PEN');
  await button(page, 'Aplicar filtros').click();
  await expect(page).toHaveURL(/currency=PEN/);
  await button(page, 'Siguiente').click();
  await expect(page).toHaveURL(/page=2/);
  await page.locator('lsg-card a').first().click();
  await expect(page.locator('h1')).toHaveText('Pieza de prueba QA');
  await page.goBack();
  await expect(page).toHaveURL(/page=2/);
  await input.fill('vacío');
  await input.press('Enter');
  await expect(page.getByText(/Sin resultados. Prueba/)).toBeVisible();
});
test('Selección, ajuste y restauración', async ({ page }) => {
  await go(page, '/');
  await button(page, 'Mi moto').click();
  const dialog = page.getByRole('dialog');
  for (let i = 0; i < 4; i++) await dialog.locator('select').nth(i).selectOption(id);
  await dialog.locator('input').fill('2023');
  await shot(page, 'selector');
  await button(page, 'Guardar mi moto').click();
  await expect(page).toHaveURL(/variantId=/);
  await expect(page.locator('lsg-card').first()).toContainText('ajuste directo');
  await page.reload();
  await expect(button(page, 'Cambiar moto')).toContainText('Cambiar moto');
  await page.locator('header').getByRole('button', { name: 'Cambiar moto' }).click();
  await button(page, 'Quitar selección').click();
  await expect(page).not.toHaveURL(/variantId=/);
});
test('Cotización móvil, consolidación, recuperación, cambio de precio y retirada', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await go(page, '/catalogo/pieza-qa');
  for (let i = 0; i < 2; i++) {
    await button(page, 'Agregar a cotización').click();
    const dialog = page.getByRole('dialog', { name: 'Resumen de cotización' });
    await expect(dialog).toBeVisible();
    if (!i) {
      await page.keyboard.press('Escape');
      await expect(page.locator('lsg-mini')).toHaveCount(0);
    }
  }
  await page.getByText('Revisar cotización', { exact: false }).click();
  await expect(page.locator('article')).toHaveCount(1);
  const qty = page.getByLabel('Cantidad', { exact: true });
  await qty.fill('3');
  await qty.press('Tab');
  await expect(page.getByText(/59.70/)).toBeVisible();
  await qty.fill('2');
  await qty.press('Tab');
  await expect(page.getByText(/39.80/)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('lsg.quote.v1'))).not.toContain('19.90');
  await page.reload();
  await expect(page.getByText(/39.80/)).toBeVisible();
  amount = '18.00';
  await button(page, 'Actualizar y preparar consulta').click();
  await expect(page.getByRole('status').first()).toContainText('Cambió');
  await button(page, 'Actualizar y preparar consulta').click();
  await expect(page.getByLabel('Mensaje', { exact: true })).toHaveValue(/QA-001/);
  await expect(page.locator('a[href*="wa.me"]')).toHaveCount(0);
  await shot(page, 'cotizacion');
  await check(page);
  missing = true;
  await button(page, 'Actualizar y preparar consulta').click();
  await expect(page.locator('article')).toContainText('retirado');
  await button(page, 'Eliminar').click();
  await expect(page.locator('.waiting')).toBeVisible();
});
test('Persistencia expirada', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('lsg.quote.v1', JSON.stringify({ updated: 1, lines: [] })),
  );
  await go(page, '/cotizacion');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('lsg.quote.v1'))).toBeNull();
});
test('Composición y axe en siete anchos', async ({ page }) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [path, name] of [
    ['/', 'inicio'],
    ['/catalogo', 'catalogo'],
    ['/catalogo/pieza-qa', 'detalle'],
  ]) {
    await go(page, path);
    await expect(page.locator('h1')).toBeVisible();
    for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
          name + ' ' + width,
        )
        .toBe(true);
      if (width === 375 || width === 1440) {
        await shot(page, name + '-' + width);
        await check(page);
      }
      if (width === 375 && name === 'catalogo') {
        await button(page, 'Filtros (0)').click();
        await shot(page, 'filtros');
        await page.keyboard.press('Escape');
      }
    }
  }
});

test('Consulta directa con configuración sintética y sin envío', async ({ page }) => {
  const testPhone = '1'.repeat(10);
  await page.route('**/catalogo/pieza-qa', async (route) => {
    const response = await route.fetch();
    const html = (await response.text()).replace(
      '<head>',
      '<head><meta name="lsg-whatsapp" content="' + testPhone + '">',
    );
    await route.fulfill({ response, body: html });
  });
  await go(page, '/catalogo/pieza-qa');
  amount = '17.00';
  const prepare = button(page, 'Preparar consulta por WhatsApp');
  await prepare.click();
  await expect(page.getByText(/Revisa los datos actualizados/)).toBeVisible();
  await prepare.click();
  const href = await page
    .getByRole('link', { name: /Consultar por WhatsApp/ })
    .getAttribute('href');
  const link = new URL(href);
  expect(link.host).toBe('wa.me');
  expect(link.searchParams.get('text')).toContain('17.00');
  expect(link.searchParams.get('text')).toContain('QA-001');
});
test('El servidor SSR mantiene la lectura pública sin credenciales', async ({ request }) => {
  const response = await request.get(server.url + '/api/v1/public/products?search=QA');
  expect(response.status()).toBe(200);
  expect((await response.json()).data[0].sku).toBe('QA-001');
});
test('Autocomplete por teclado y filtros en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await go(page, '/');
  const search = page.getByRole('combobox', { name: 'Buscar repuestos' });
  await search.fill('qa');
  await expect(page.getByRole('option')).toBeVisible();
  await search.press('ArrowDown');
  await search.press('Enter');
  await expect(page).toHaveURL(/pieza-qa$/);
  await go(page, '/catalogo');
  await button(page, 'Filtros (0)').click();
  const panel = page.getByRole('dialog');
  await panel.getByLabel('Precio mín.').fill('15');
  await button(page, 'Aplicar filtros').click();
  await expect(panel.getByRole('alert')).toBeVisible();
  await panel.getByLabel('Moneda').selectOption('PEN');
  await button(page, 'Aplicar filtros').click();
  await expect(page).toHaveURL(/minPrice=15/);
  await expect(panel).toBeHidden();
});

for (const name of ['servicios', 'proyectos', 'blog', 'nosotros', 'contacto']) {
  test('Sección comercial SSR · ' + name, async ({ page }) => {
    const response = await go(page, '/' + name);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('og:description');
    await expect(page.locator('h1')).toHaveText(new RegExp(name, 'i'));
    for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
          String(width),
        )
        .toBe(true);
      if (width === 375 || width === 1440) {
        await shot(page, name + '-' + width);
        await check(page);
      }
    }
    if (!['contacto', 'nosotros'].includes(name))
      expect((await go(page, '/' + name + '/no-publicado')).status()).toBe(404);
  });
}
test('Producción sin editor ni indexación', async ({ request }) => {
  expect((await request.get(server.url + '/cms-preview')).status()).toBe(404);
  expect(await (await request.get(server.url + '/robots.txt')).text()).toContain('Disallow: /');
});
test('Editor de pruebas y comparador por teclado', async ({ page }) => {
  await page.goto('http://127.0.0.1:4281/cms-preview');
  const fill = (name, value) => page.getByLabel(name, { exact: true }).fill(value);
  await fill('Título', 'Vista previa QA');
  await fill('Resumen', 'Composición de prueba para revisión visual.');
  await fill('Encabezado', 'Ficha técnica');
  await fill('Texto', '<img onerror=alert(1)>');
  await expect(page.locator('article img')).toHaveCount(0);
  await expect(page.locator('article')).toContainText('<img onerror=alert(1)>');
  await fill('Texto', 'Material de prueba sin publicación.');
  await fill('Categoría', 'Demostración');
  await fill('Texto alternativo', 'Ilustración QA');
  await fill('Portada HTTPS', 'https://example.invalid/qa.webp');
  for (const name of ['servicios', 'proyectos', 'blog']) {
    await page.getByLabel('Sección', { exact: true }).selectOption(name);
    if (name === 'proyectos') {
      await fill('Antes HTTPS', 'https://example.invalid/a.webp');
      await fill('Después HTTPS', 'https://example.invalid/b.webp');
      await page.getByRole('slider').press('ArrowRight');
      await expect(page.getByRole('slider')).toHaveValue('51');
    }
    if (name === 'servicios') {
      await fill('Alcance', 'Ejemplo de alcance en revisión.');
      await fill('Pregunta', '¿Se publica?');
      await fill('Respuesta', 'Solo vista previa.');
    }
    if (name === 'blog') await fill('Autor', 'Equipo QA');
    for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
          name + ' ' + width,
        )
        .toBe(true);
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await shot(page, 'editor-' + name);
    await page
      .locator('article')
      .screenshot({ path: '.angular/review/macro04/qa-detalle-' + name + '.png' });
    await check(page);
  }
});

test('Configuración temporal sin persistencia', async ({ page }) => {
  await page.goto('http://127.0.0.1:4281/cms-preview');
  await button(page, 'Configuración y Home').click();
  await page.getByLabel('Eslogan de portada').fill('Control QA');
  await expect(page.getByText('Control QA', { exact: true })).toBeVisible();
  await page.getByLabel('WhatsApp internacional').fill('abc');
  await expect(page.getByRole('status')).toContainText('Revisa');
  await shot(page, 'configuracion');
  await page.reload();
  await button(page, 'Configuración y Home').click();
  await expect(page.getByLabel('Eslogan de portada')).not.toHaveValue('Control QA');
});
test('Contacto solo genera un enlace al preparar la consulta', async ({ page }) => {
  await page.route('**/contacto', async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text()).replace(
        '<head>',
        '<head><meta name="lsg-whatsapp" content="1111111111">',
      ),
    });
  });
  await go(page, '/contacto');
  await page.getByLabel('Tu consulta').fill('Moto & año');
  const href = await page.getByRole('link', { name: /Revisar en WhatsApp/ }).getAttribute('href');
  expect(new URL(href).searchParams.get('text')).toContain('Moto & año');
  expect(page.url()).toContain('/contacto');
});

async function widths(page, name) {
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect
      .soft(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        name + ' ' + width,
      )
      .toBe(true);
    if (width === 375 || width === 1440) {
      await shot(page, name + '-' + width);
      await check(page);
    }
  }
}
for (const [route, name] of [
  ['/servicios/mantenimiento', 'servicio'],
  ['/performance', 'performance'],
  ['/reprogramaciones', 'ecu'],
  ['/dinamometro', 'dyno'],
]) {
  test('Taller integral SSR ' + name, async ({ page }) => {
    const res = await go(page, route);
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('application/ld+json');
    await expect(page.locator('h1')).toBeVisible();
    await page.getByText('Datos opcionales de la consulta').click();
    await page.getByLabel('Fecha preferida').fill('2027-02-22');
    await expect(page.getByLabel('Mensaje preparado')).toHaveValue(/2027-02-22/);
    await widths(page, name);
  });
}
test('Consulta ECU con canal de prueba', async ({ page }) => {
  await page.route('**/reprogramaciones', async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text()).replace(
        '<head>',
        '<head><meta name="lsg-whatsapp" content="1111111111">',
      ),
    });
  });
  await go(page, '/reprogramaciones');
  await page.getByText('Datos opcionales de la consulta').click();
  await page.getByLabel('Escape', { exact: true }).fill('Original');
  const link = await page.getByRole('link', { name: /Revisar en WhatsApp/ }).getAttribute('href');
  expect(new URL(link).searchParams.get('text')).toContain('Escape · Original');
});
test('Preview del taller y recorridos Dyno · datos QA', async ({ page, request }) => {
  expect((await request.get(server.url + '/workshop-preview')).status()).toBe(404);
  await page.goto('http://127.0.0.1:4281/workshop-preview');
  const fill = (key, value) => page.getByLabel(key, { exact: true }).fill(value);
  await fill('Título', 'Servicio de prueba QA');
  await fill('Resumen', 'Borrador local de revisión');
  await widths(page, 'editor-servicio');
  await button(page, 'Dyno Lab').click();
  for (const [i, name] of ['Inicial QA', 'Final QA'].entries()) {
    if (i) await button(page, 'Nueva corrida').click();
    for (const label of ['Condiciones', 'Protocolo', 'Corrección']) await fill(label, 'QA');
    await fill('Nombre de corrida', name);
    for (const n of [1, 2, 3]) {
      await fill('RPM', String(n * 1000));
      await fill('Potencia', String(n * 5 + i));
      await fill('Torque', String(10 + n + i));
      await button(page, 'Agregar punto').click();
    }
  }
  await expect(page.getByText(/Diferencia de picos.*1 kW/)).toBeVisible();
  await expect(page.locator('circle')).toHaveCount(6);
  await page.locator('circle').first().focus();
  await expect(page.getByRole('status')).toContainText('1000 RPM');
  await widths(page, 'editor-dyno');
  await page
    .locator('lsg-dyno-chart')
    .screenshot({ path: '.angular/review/macro04/preview-resultados-dyno.png' });
  await page.getByLabel('Punto de medición').selectOption('cigüeñal');
  await expect(page.getByRole('alert')).toContainText('no comparables');
  await page.getByRole('checkbox').last().uncheck();
  await expect(page.locator('circle')).toHaveCount(3);
});
