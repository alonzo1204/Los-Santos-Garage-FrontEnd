/* global fetch,AbortSignal,console,URLSearchParams,URL */
import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:3000/api/v1/public/';
async function read(path) {
  const r = await fetch(base + 'products' + path, {
    redirect: 'error',
    signal: AbortSignal.timeout(6000),
  });
  assert.equal(r.status, 200, path);
  const body = await r.json();
  assert.equal(body.success, true);
  console.log(path, body.pagination?.total ?? body.data.slug);
  return body;
}
const first = await read('?limit=20');
const all = [...first.data];
for (let i = 2; i <= first.pagination.totalPages; i++)
  all.push(...(await read('?limit=20&page=' + i)).data);
assert.equal(new Set(all.map((p) => p.id)).size, first.pagination.total);
assert(all.every((p) => !p.status || p.status === 'PUBLISHED'));
console.log(
  'monedas',
  [...new Set(all.map((p) => p.currency))],
  'demo',
  all.filter((p) => p.slug.startsWith('lsg-demo-')).length,
);
assert(all.every((p) => p.priceOnRequest || Number(p.effectivePrice) > 0));
const p =
  all.find((row) => row.slug === 'lsg-demo-kaw-001') ??
  all.find((p) => p.brand && p.image && p.compatibilityType === 'SPECIFIC');
for (const path of ['/featured', '/categories', '/brands']) assert((await read(path)).data.length);
for (const [k, v] of Object.entries({
  brandId: p.brand.id,
  categoryId: p.category.id,
  search: p.sku,
})) {
  const rows = (await read('?' + new URLSearchParams({ [k]: v }))).data;
  assert(
    rows.length &&
      rows.every((row) => (k === 'search' ? row.sku === v : row[k.slice(0, -2)].id === v)),
  );
}
const path = '/' + p.slug;
assert.equal((await read(path)).data.sku, p.sku);
for (const suffix of ['/compatibilities', '/related'])
  assert(Array.isArray((await read(path + suffix)).data));
assert.match(p.image.url, /^\/api\/v1\/public\/(demo-images|media)\/[\w-]+\.webp$/);
const img = await fetch(new URL(p.image.url, base), { redirect: 'error' });
assert.equal(img.status, 200);
assert.match(img.headers.get('content-type'), /image\/webp/);
assert.equal(
  (await fetch(base + 'products/lsg-qa-404-missing', { redirect: 'error' })).status,
  404,
);
console.log('WebP y 404 OK');

const { readFile } = await import('node:fs/promises');
const families = JSON.parse(
  await readFile(
    new URL('../../Los-Santos-Garage-BackEnd/data/catalog/families.json', import.meta.url),
    'utf8',
  ),
);
console.log('familias visibles', [...new Set(all.map((p) => p.sku.split('-')[2]))].sort());
const drafts = families
  .filter((f) => all.some((row) => row.sku.startsWith('LSG-DEMO-' + f.code + '-')))
  .flatMap((f) => f.options.map((_, i) => 'lsg-demo-' + f.code.toLowerCase() + '-' + (i + 1)))
  .filter((_, i) => (i + 1) % 13 === 12);
assert(drafts.length > 0);
for (const slug of drafts) {
  assert(!all.some((row) => row.slug === slug));
  assert.equal((await fetch(base + 'products/' + slug, { redirect: 'error' })).status, 404, slug);
}
console.log(drafts.length, 'slugs de borrador excluidos');
const fits = await read(path + '/compatibilities');
const fit = fits.data.find((f) => f.yearFrom <= 2025 && f.yearTo >= 2025);
if (fit)
  for (const year of [2025, 2023])
    assert.equal(
      (await read('?variantId=' + fit.variantId + '&year=' + year + '&search=' + p.sku)).data.some(
        (row) => row.slug === p.slug,
      ),
      year === 2025,
    );
