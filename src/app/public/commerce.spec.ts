import { it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { mediaUrl } from '../core/media';
import { CatalogApi } from '../admin/catalog/api';
import { extension } from '../admin/catalog/upload';
import { Entry, published, BUSINESS } from './commerce';
import { StoreApi, publicProduct } from './store-api';
import { Card } from './models';
const id = '12345678-1111-4222-8111-123456789012';
const url = '/api/v1/public/media/' + id + '.webp';
it('acepta medios públicos y limita los recursos demo a desarrollo', () => {
  expect(mediaUrl(url, '/api/v2')).toBe(url.replace('v1', 'v2'));
  const demo = '/api/v1/public/demo-images/lsg-demo-qa.webp';
  expect(mediaUrl(demo, '/api/v1', false)).toBe('');
  expect(mediaUrl(demo, '/api/v1', true)).toBe(demo);
  for (const s of [
    '//a/b',
    'javascript:alert(1)',
    'file:///x',
    'https://localhost/a',
    'https://10.1.2.3/a',
    'https://[::1]/a',
    'https://user@site.com/x',
    url + '?token=x',
    url + '/../a',
    '/api/v1/admin/products',
  ])
    expect(mediaUrl(s)).toBe('');
});
it('rechaza extensiones engañosas y tamaños inválidos', () => {
  for (const file of [
    new File([], 'a.jpg', { type: 'image/jpeg' }),
    new File(['x'], 'z.png', { type: 'image/webp' }),
    new File([new Uint8Array(5242881)], 'z.png', { type: 'image/png' }),
  ])
    expect(extension(file)).toBe('');
  expect(extension(new File(['x'], 'TEST.JPG', { type: 'image/jpeg' }))).toBe('jpg');
});
it('no entrega borradores, demos de producción ni configuración inventada', () => {
  expect(TestBed.inject(BUSINESS).phone).toBe('');
  expect(publicProduct({ slug: 'lsg-demo-1' } as Card, false)).toBe(false);
  expect(publicProduct({ ...({} as Card), status: 'DRAFT' }, true)).toBe(false);
  expect(
    published(
      ['draft', 'published', 'archived'].map((status) => ({ slug: 'qa', status }) as Entry),
    ),
  ).toHaveLength(1);
});
function setup() {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting(), StoreApi, CatalogApi],
  });
  return TestBed.inject(HttpTestingController);
}
it('envía bytes y tipo exacto sin multipart', () => {
  const http = setup(),
    file = new File(['abc'], 'prueba.png', { type: 'image/png' });
  TestBed.inject(CatalogApi)
    .upload(id, file, 'png')
    .subscribe((r) => expect(r.id).toBe(id));
  const req = http.expectOne('/api/v1/admin/products/' + id + '/images/upload?ext=png');
  expect(req.request.method).toBe('POST');
  expect(req.request.body).toBe(file);
  expect(req.request.headers.get('Content-Type')).toBe('image/png');
  req.flush({ success: true, data: { id, url } }, { status: 201, statusText: 'Created' });
  http.verify();
});
it('elimina rutas privadas e imágenes inválidas antes de mostrar el detalle', () => {
  const http = setup();
  TestBed.inject(StoreApi)
    .detail('qa')
    .subscribe((p) => {
      expect(p.images).toEqual([{ url, altText: 'qa' }]);
      expect(p.image).toBeNull();
    });
  http.expectOne('/api/v1/public/products/qa').flush({
    success: true,
    data: {
      slug: 'qa',
      image: { url: 'file:///a' },
      images: [{ url, storagePath: 'privado', altText: 'qa' }, { url: 'javascript:alert(1)' }],
    },
  });
  http.verify();
});
