import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { it, expect, afterEach, beforeEach } from 'vitest';
import { StoreApi } from './store-api';
import { Quote, fitLabel, whatsapp, price, subtotal, Item, quantity } from './quote';
import { Card } from './models';
const id = '12345678-1111-4222-8111-123456789012';
const product: Card = {
  id,
  sku: 'QA',
  slug: 'qa',
  title: 'Prueba & QA',
  shortDescription: null,
  brand: null,
  image: null,
  category: { name: 'QA', id, slug: 'qa' },
  currency: 'PEN',
  effectivePrice: '0.10',
  regularPrice: '0.10',
  salePrice: null,
  priceOnRequest: false,
  availability: 'IN_STOCK',
  isFeatured: false,
  compatibilityType: 'SPECIFIC',
  productType: 'PART',
  match: null,
};
let api: StoreApi, http: HttpTestingController;
beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting(), StoreApi, Quote],
  });
  api = TestBed.inject(StoreApi);
  http = TestBed.inject(HttpTestingController);
});
afterEach(() => {
  http.verify();
  localStorage.removeItem('lsg.quote.v1');
});
it('limita las consultas al origen público, codifica y cancela', () => {
  const sub = api.list({ search: 'A&B', page: '2' }).subscribe();
  const pending = http.expectOne('/api/v1/public/products?search=A%26B&page=2');
  expect(pending.request.method).toBe('GET');
  expect(pending.request.credentials).toBe('omit');
  expect(pending.request.headers.has('Authorization')).toBe(false);
  sub.unsubscribe();
  expect(pending.cancelled).toBe(true);
});
it.each(['categories', 'brands', 'featured'])('resuelve el alias reservado %s', (slug) => {
  api.detail(slug).subscribe();
  http.expectOne('/api/v1/public/products/by-slug/' + slug).flush({ success: true, data: product });
});
it('no construye rutas con segmentos externos', () => {
  api.detail('../admin').subscribe({ error: (e) => expect(e.status).toBe(404) });
  http.expectNone(() => true);
});
it('no atribuye incompatibilidad por ausencia de datos', () => {
  expect(fitLabel(product, [])).toContain('sin verificar');
  expect(
    fitLabel({
      ...product,
      compatibilityType: 'UNVERIFIED',
      match: { kind: 'VERIFIED', fitmentTypes: ['DIRECT'] },
    }),
  ).toContain('sin verificar');
  expect(fitLabel({ ...product, compatibilityType: 'UNIVERSAL' })).toContain('Universal');
  expect(
    fitLabel({ ...product, match: { kind: 'VERIFIED', fitmentTypes: ['REQUIRES_MODIFICATION'] } }),
  ).toContain('adaptación');
});
it('separa monedas, conserva centavos y excluye precios a consultar', () => {
  const line: Item = { id, qty: 3, slug: 'qa', product };
  expect(
    subtotal([
      line,
      { ...line, product: { ...product, currency: 'USD' } },
      { ...line, product: { ...product, priceOnRequest: true } },
    ]),
  ).toBe('PEN 0.30 · USD 0.30');
  expect(price({ ...product, priceOnRequest: true })).toContain('consultar');
});
it('no persiste importes ni acepta cantidades inválidas', () => {
  const q = TestBed.inject(Quote);
  q.add(product);
  q.add(product, 3);
  expect(q.count()).toBe(4);
  expect(q.lines()).toHaveLength(1);
  for (const n of [-1, 1.2, NaN, 1000, 0]) expect(quantity(n)).toBe(false);
  expect(localStorage.getItem('lsg.quote.v1')).not.toContain('0.10');
  q.change(id, 0);
  expect(q.count()).toBe(0);
});
it('exige confirmar otra vez cuando cambia la disponibilidad', () => {
  const q = TestBed.inject(Quote);
  q.add(product);
  q.verify();
  http
    .expectOne('/api/v1/public/products/qa')
    .flush({ success: true, data: { ...product, availability: 'OUT_OF_STOCK' } });
  expect(q.checked()).toBe(false);
  expect(q.notice()).toContain('Cambió');
});
it('codifica el texto y bloquea destinos inválidos sin abrir enlaces', () => {
  const q = TestBed.inject(Quote);
  q.add(product);
  const body = q.message(q.lines(), 'Prueba + % 🏍');
  expect(body).toContain('SKU QA');
  for (const tel of ['', '123', '+000', 'https://example.invalid'])
    expect(whatsapp(tel, body)).toBe('');
  const url = new URL(whatsapp('1'.repeat(10), body));
  expect(url.origin).toBe('https://wa.me');
  expect(url.searchParams.get('text')).toBe(body);
});
