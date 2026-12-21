/* global document,window,URL,sessionStorage,localStorage */
import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import { startServer } from './server.mjs';
let server;
test.beforeAll(async () => {
  server = await startServer();
});
test.afterAll(async () => await server?.close());
const id = '12345678-1111-4222-8111-123456789012';
const permissions = [
  'dashboard.read',
  'products.read',
  'products.create',
  'products.update',
  'products.delete',
  'categories.read',
  'categories.manage',
  'motorcycles.read',
  'motorcycles.manage',
  'listings.read',
  'listings.create',
  'listings.update',
  'listings.publish',
  'listings.archive',
];
const button = (page, name) => page.getByRole('button', { name, exact: true });
const capture = (page, name) =>
  page.screenshot({ path: '.angular/review/macro04/' + name + '.png', fullPage: true });
async function mock(page, allowed = permissions, signed = true) {
  const state = {
    signed,
    expired: false,
    conflict: false,
    forbidden: false,
    refresh: 0,
    rows: new Map(),
    writes: [],
  };
  page.on('dialog', (d) => d.accept());
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request(),
      path = new URL(req.url()).pathname.slice('/api/v1/'.length),
      method = req.method(),
      body = path.endsWith('/upload') ? req.postDataBuffer() : req.postDataJSON() || {};
    const ok = (data, extra = {}) =>
      route.fulfill({
        status: method === 'POST' && !path.startsWith('auth/') ? 201 : 200,
        json: { success: true, data, ...extra },
      });
    const fail = (status, message) => route.fulfill({ status, json: { success: false, message } });
    if (path.startsWith('auth/')) {
      expect(req.headers()['x-lsg-client']).toBe('admin');
      if (path === 'auth/logout') {
        state.signed = false;
        return ok(null);
      }
      if (path === 'auth/login') state.signed = body.email === 'qa@example.invalid';
      if (path === 'auth/refresh') state.refresh++;
      if (!state.signed) return fail(401, 'Acceso denegado');
      return ok({
        user: {
          id,
          firstName: 'Equipo',
          lastName: 'QA',
          email: 'qa@example.invalid',
          permissions: allowed,
          role: { name: 'Pruebas', id, code: 'QA' },
        },
        tokenType: 'Bearer',
        accessToken: 'synthetic-' + state.refresh,
        expiresIn: 900,
      });
    }
    if (path === 'health/ready') return ok({ status: 'UP' });
    expect(req.headers().authorization).toMatch(/^Bearer synthetic-/);
    if (state.expired) {
      state.expired = false;
      return fail(401, 'Expirado');
    }
    if (state.forbidden) return fail(403, 'No autorizado');
    const base = path
      .replace('/' + id + '/identifiers', '/:product/identifiers')
      .replace('/' + id + '/attributes', '/:product/attributes')
      .replace('/' + id + '/compatibilities', '/:product/compatibilities')
      .replace('/' + id + '/images', '/:product/images');
    const [collection, tail] = base.split('/' + id);
    const row = state.rows.get(collection) ?? {
      id,
      ...(collection.includes(':product') || collection.endsWith('/listings')
        ? {}
        : { name: 'Registro QA' }),
      ...(['identifiers', 'attributes', 'listings'].some((key) => collection.endsWith('/' + key))
        ? {}
        : { isActive: true }),
      ...(collection === 'admin/products'
        ? {
            sku: 'QA-01',
            productType: 'PART',
            compatibilityType: 'SPECIFIC',
            categoryId: id,
            category: { name: 'Categoría QA' },
            brand: { name: 'Marca QA' },
            updatedAt: '2026-01-01T12:00:00Z',
          }
        : {}),
      ...(collection === 'admin/products/listings'
        ? {
            productId: id,
            title: 'Ficha QA',
            currency: 'PEN',
            status: 'DRAFT',
            availability: 'ON_REQUEST',
          }
        : {}),
    };
    if (method === 'GET') {
      if (tail !== undefined) return ok(row);
      const rows =
        state.rows.has(collection) && !state.rows.get(collection)
          ? []
          : collection.includes(':product') && !state.rows.has(collection)
            ? []
            : [row];
      return ok(rows, {
        pagination: {
          page: 1,
          total: rows.length,
          totalPages: 1,
          limit: 20,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      });
    }
    state.writes.push({ path, method, body });
    if (path.endsWith('/images/upload')) {
      expect(new URL(req.url()).search).toBe('?ext=webp');
      expect(req.headers()['content-type']).toBe('image/webp');
      expect(body.toString('ascii', 0, 4)).toBe('RIFF');
      if (state.unavailable) return fail(503, 'STORAGE_UNAVAILABLE');
      const data = {
        id,
        storagePath: 'lsg-managed/' + id + '/' + id + '.webp',
        url: '/api/v1/public/media/' + id + '.webp',
        isActive: true,
        isPrimary: false,
      };
      state.rows.set('admin/products/:product/images', data);
      return ok(data);
    }
    if (state.conflict) {
      state.conflict = false;
      return fail(409, 'Código duplicado');
    }
    if (method === 'DELETE') {
      state.rows.set(collection, null);
      if (row.storagePath) return ok({ cleanupPending: true });
      return ok(null);
    }
    const data = { ...row, ...body, id };
    if (collection.endsWith('compatibilities')) {
      data.verificationStatus ??= 'PENDING';
      data.variant = { name: 'Variante QA' };
    }
    if (body.action)
      data.status = {
        PUBLISH: 'PUBLISHED',
        UNPUBLISH: 'DRAFT',
        ARCHIVE: 'ARCHIVED',
        RESTORE: 'DRAFT',
      }[body.action];
    state.rows.set(collection, data);
    return ok(data);
  });
  return state;
}
async function visit(page, path) {
  await page.goto(server.url + '/admin/' + path);
  await expect(page.locator('h1')).toBeVisible();
}
async function create(page) {
  await button(page, '+ Crear').click();
  await expect(page.getByRole('dialog')).toBeVisible();
}
async function save(page) {
  await button(page, 'Guardar').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('main [role=status]').first()).toContainText('guardados');
}
async function chain(page, count) {
  for (let i = 0; i < count; i++) {
    const select = page.locator('dialog lsg-options select').nth(i);
    await select.selectOption(id);
  }
}
async function audit(page) {
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
  const issues = await page.evaluate(async () =>
    (
      await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })
    ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
  );
  expect(issues).toEqual([]);
}
test('Acceso, renovación, restauración y salida', async ({ page }) => {
  const state = await mock(page, permissions, false);
  await visit(page, 'login?returnTo=//example.invalid');
  await capture(page, 'login');
  await audit(page);
  await page.locator('#email').fill('wrong@example.invalid');
  await page.locator('#password').fill('synthetic-input');
  await button(page, 'Ingresar').click();
  await expect(page.getByRole('alert')).toContainText('incorrectos');
  await page.locator('#email').fill('qa@example.invalid');
  await button(page, 'Ingresar').click();
  await expect(page.locator('h1')).toHaveText('Dashboard');
  await expect(page.getByRole('status')).toContainText('Disponible');
  await capture(page, 'dashboard');
  await audit(page);
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain(
    'synthetic',
  );
  state.expired = true;
  await page.locator('aside').getByText('Productos', { exact: true }).last().click();
  await expect(page.locator('tbody')).toBeVisible();
  expect(state.refresh).toBe(2);
  await page.reload();
  await expect(page.locator('tbody')).toBeVisible();
  expect(state.refresh).toBe(3);
  await page.locator('summary').click();
  await button(page, 'Cerrar sesión').click();
  await expect(page.locator('h1')).toHaveText('Iniciar sesión');
  expect(state.signed).toBe(false);
});
test('Permisos, 403 de API y 404 privado', async ({ page }) => {
  const state = await mock(page, ['products.read']);
  await visit(page, 'listings');
  await expect(page.locator('h1')).toHaveText('Acceso denegado');
  await expect(page.locator('aside a')).toHaveText(['Productos', 'Marcas de productos']);
  await visit(page, 'productos');
  await expect(page.locator('tbody')).toBeVisible();
  await expect(button(page, 'Editar')).toHaveCount(0);
  await expect(button(page, '+ Crear')).toHaveCount(0);
  state.forbidden = true;
  const count = state.refresh;
  await page.getByRole('searchbox').fill('qa');
  await expect(page.getByRole('alert')).toContainText('permiso');
  expect(state.refresh).toBe(count);
  await visit(page, 'desconocido');
  await expect(page.locator('h1')).toHaveText('Página no encontrada');
});
test('Menú, teclado, filtros, móvil y catálogo', async ({ page }) => {
  await mock(page);
  await visit(page, 'productos');
  await expect(page.locator('tbody')).toBeVisible();
  await capture(page, 'productos');
  await audit(page);
  await button(page, 'Contraer menú').click();
  await button(page, 'Expandir menú').click();
  await page.setViewportSize({ width: 375, height: 812 });
  const opener = button(page, 'Abrir menú');
  await opener.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
  await button(page, 'Filtros').click();
  await page.locator('#filter-productType').selectOption('PART');
  await expect(page).toHaveURL(/productType=PART/);
  await button(page, 'Filtros (1)').click();
  await capture(page, 'movil');
  await create(page);
  await page.locator('#edit-sku').fill('TEST');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
for (const [path, depth] of [
  ['motos/marcas', 0],
  ['motos/segmentos', 0],
  ['motos/modelos', 1],
  ['motos/generaciones', 2],
  ['motos/variantes', 3],
  ['marcas', 0],
  ['categorias', 0],
  ['productos', 0],
]) {
  test('Alta y edición · ' + path, async ({ page }) => {
    const state = await mock(page);
    await visit(page, path);
    await create(page);
    if (path === 'productos') {
      await page.locator('#edit-sku').fill('QA-02');
      await page.locator('dialog lsg-options select').nth(1).selectOption(id);
      state.conflict = true;
    }
    if (depth) await chain(page, depth);
    if (depth > 1) await page.locator('#edit-yearFrom').fill('2020');
    await page.locator('#edit-name').fill('Nombre QA');
    if (path === 'productos') {
      await button(page, 'Guardar').click();
      await expect(page.getByRole('alert')).toContainText('duplicado');
      await expect(page.locator('#edit-name')).toHaveValue('Nombre QA');
      await capture(page, 'conflicto');
    }
    if (depth === 3) await capture(page, 'variante');
    await save(page);
    await expect(page.locator('tbody')).toContainText('Nombre QA');
    await button(page, 'Editar').click();
    await page.locator('#edit-name').fill('Edición QA');
    await save(page);
    await expect(page.locator('tbody')).toContainText('Edición QA');
    expect(state.writes.at(-1).body).toEqual({ name: 'Edición QA' });
    await button(page, 'Desactivar').click();
    await expect(page.getByRole('status').first()).toContainText('confirmada');
  });
}
for (const path of ['identificadores', 'atributos', 'imagenes', 'compatibilidades', 'listings']) {
  test('Ficha · ' + path, async ({ page }) => {
    const state = await mock(page);
    await visit(page, 'productos/' + id + '/' + path);
    await create(page);
    if (path === 'identificadores') {
      await page.locator('#edit-identifierType').selectOption('OEM');
      await page.locator('#edit-value').fill('QA-003');
    }
    if (path === 'atributos') {
      await page.locator('#edit-attributeKey').fill('medidas');
      await page.locator('#edit-label').fill('Medidas');
      await page.locator('#edit-value').fill('[1,2]');
    }
    if (path === 'imagenes') {
      await page.route('https://example.invalid/**', (r) => r.abort());
      await page.locator('#edit-url').fill('https://example.invalid/p.webp');
    }
    if (path === 'compatibilidades') {
      await chain(page, 4);
      await page.locator('#edit-yearFrom').fill('2022');
      await page.locator('#edit-sourceReference').fill('Fuente QA');
    }
    if (path === 'listings') {
      await page.locator('#edit-title').fill('Ficha QA');
      await page.locator('#edit-regularPrice').fill('15.05');
    }
    await save(page);
    await expect(page.locator('tbody')).toBeVisible();
    if (path === 'atributos') expect(state.writes[0].body.value).toEqual([1, 2]);
    if (path === 'listings') {
      expect(state.writes[0].body.regularPrice).toBe('15.05');
      for (const name of ['Publicar', 'Despublicar', 'Archivar', 'Restaurar']) {
        await button(page, name).click();
        await expect(page.locator('tbody')).toBeVisible();
      }
      await expect(button(page, 'Publicar')).toBeVisible();
      await capture(page, 'listings');
      return;
    }
    if (path === 'imagenes') {
      await button(page, 'Hacer principal').click();
      await expect(button(page, 'Quitar principal')).toBeVisible();
    }
    if (path === 'compatibilidades') {
      await expect(page.locator('tbody')).toContainText('Pendiente');
      await button(page, 'Verificar').click();
      await expect(page.locator('tbody')).toContainText('Verificada');
      await capture(page, 'compatibilidades');
      await button(page, 'Rechazar').click();
      await expect(page.locator('tbody')).toContainText('Rechazada');
    }
    await button(page, 'Editar').click();
    const field = {
      identificadores: 'manufacturer',
      imagenes: 'altText',
      atributos: 'unit',
      compatibilidades: 'notes',
    }[path];
    await page.locator('#edit-' + field).fill('QA');
    await save(page);
    expect(state.writes.at(-1).body).toEqual({ [field]: 'QA' });
    await button(page, 'Eliminar').click();
    await expect(page.locator('.empty')).toBeVisible();
  });
}

test('Caducidad durante una petición privada', async ({ page }) => {
  const state = await mock(page);
  await visit(page, 'productos');
  await expect(page.locator('tbody')).toBeVisible();
  state.signed = false;
  state.expired = true;
  await page.getByRole('searchbox').fill('ABC');
  await expect(page.locator('h1')).toHaveText('Iniciar sesión');
  await expect(page.locator('tbody')).toHaveCount(0);
  await expect(page.getByRole('alert')).toContainText('terminó');
});
test('La ficha conserva la separación entre información general y revisiones', async ({ page }) => {
  const state = await mock(
    page,
    permissions.filter((p) => p !== 'motorcycles.manage'),
  );
  await visit(page, 'productos/' + id + '/compatibilidades');
  await button(page, 'Información general').click();
  await expect(page.locator('#editor-name')).toBeInViewport();
  await capture(page, 'editor-producto');
  await page.locator('#edit-name').fill('Cambio QA');
  await save(page);
  expect(state.writes[0].path).toBe('admin/products/' + id);
  await create(page);
  await chain(page, 4);
  await page.locator('dialog lsg-options select').first().selectOption('');
  await expect(page.locator('dialog lsg-options select')).toHaveCount(1);
  await chain(page, 4);
  await page.locator('#edit-yearFrom').fill('2023');
  await save(page);
  await expect(page.locator('tbody')).toContainText('Pendiente');
  await expect(button(page, 'Verificar')).toHaveCount(0);
  await expect(button(page, 'Rechazar')).toHaveCount(0);
});

test('Media administrada · selección, 503, subida secundaria y limpieza', async ({ page }) => {
  const state = await mock(page);
  await page.route('**/public/media/**', (r) =>
    r.fulfill({ path: 'public/brand/lsg-logo-96.webp' }),
  );
  await visit(page, 'productos/' + id + '/imagenes');
  const input = page.locator('input[type=file]');
  await input.setInputFiles('public/brand/lsg-logo-96.webp');
  await expect(page.getByAltText('Vista previa local')).toBeVisible();
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 880 });
    expect
      .soft(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        String(width),
      )
      .toBe(true);
  }
  await page.setViewportSize({ width: 1440, height: 940 });
  await capture(page, 'imagenes');
  await audit(page);
  state.unavailable = true;
  await button(page, 'Subir imagen').click();
  await expect(page.getByText(/Almacenamiento no disponible/)).toBeVisible();
  state.unavailable = false;
  await button(page, 'Subir imagen').click();
  await button(page, 'Ampliar').click();
  await expect(page.getByRole('dialog', { name: 'Vista previa de imagen' })).toBeVisible();
  await button(page, 'Cerrar').click();
  await button(page, 'Editar').click();
  await expect(page.getByRole('dialog', { name: /Editar/ })).toBeVisible();
  await expect(page.locator('#edit-url, #edit-storagePath')).toHaveCount(0);
  await page.locator('#edit-altText').fill('Descripción QA');
  await button(page, 'Guardar').click();
  await expect(page.getByText('Descripción QA', { exact: true })).toBeVisible();
  expect(state.writes.at(-1).body).toEqual({ altText: 'Descripción QA' });
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await button(page, 'Eliminar').click();
  await expect(page.getByText(/Limpieza del archivo pendiente/)).toBeVisible();
});
test('Sin products.create no se puede cargar un archivo', async ({ page }) => {
  await mock(page, ['products.read']);
  await visit(page, 'productos/' + id + '/imagenes');
  await expect(page.getByText('QA-01', { exact: false }).first()).toBeVisible();
  await expect(page.locator('input[type=file]')).toHaveCount(0);
});

test('Control Center y disponibilidad comercial', async ({ page }) => {
  await mock(page);
  for (const name of ['dashboard', 'disponibilidad']) {
    await visit(page, name);
    if (name === 'dashboard') {
      await expect(page.locator('.meters strong').first()).toHaveText('1');
    } else {
      await button(page, 'Agotado').click();
      await expect(page).toHaveURL(/availability=OUT_OF_STOCK/);
    }
    for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 920 });
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
          name + ' ' + width,
        )
        .toBe(true);
    }
    await capture(page, name + '-operaciones');
    await audit(page);
  }
});

test('Vista comercial a demanda y retorno a filtros', async ({ page }) => {
  await mock(page);
  await visit(page, 'productos?search=QA');
  await button(page, 'Vista comercial').click();
  await expect(page.getByText(/Ficha QA ·/)).toBeVisible();
  await page.getByRole('link', { name: 'Ficha', exact: true }).click();
  await page.getByRole('link', { name: '← Productos' }).click();
  await expect(page).toHaveURL(/search=QA/);
});
