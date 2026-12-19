import { TestBed } from '@angular/core/testing';
import { provideHttpClient, HttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Session, privateApi, safeReturn } from './session';
import { permitted } from './guards';
import { CatalogApi } from '../../admin/catalog/api';
import { problem } from '../api/config';
const refresh = '/api/v1/auth/refresh',
  url = '/api/v1/admin/products',
  id = '12345678-1111-4222-8111-123456789012';
function access(accessToken: string) {
  return {
    success: true,
    data: {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: 600,
      user: { id, permissions: ['products.read'], role: { name: 'QA' } },
    },
  };
}
describe('Cliente administrativo', () => {
  let http: HttpTestingController, session: Session, client: HttpClient, api: CatalogApi;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([privateApi])),
        provideHttpClientTesting(),
        Session,
        CatalogApi,
      ],
    });
    http = TestBed.inject(HttpTestingController);
    session = TestBed.inject(Session);
    client = TestBed.inject(HttpClient);
    api = TestBed.inject(CatalogApi);
    session.restore().subscribe();
    const r = http.expectOne({ method: 'POST', url: refresh });
    expect(r.request.withCredentials).toBe(true);
    expect(r.request.headers.get('X-LSG-Client')).toBe('admin');
    expect(r.request.headers.has('Authorization')).toBe(false);
    r.flush(access('first'));
  });
  afterEach(() => http.verify());
  it('renueva una sola vez y repite dos lecturas', () => {
    for (let i = 0; i < 2; i++) client.get(url).subscribe();
    const reads = http.match(url);
    expect(reads).toHaveLength(2);
    for (const r of reads) {
      expect(r.request.headers.get('Authorization')).toBe('Bearer first');
      r.flush({}, { status: 401, statusText: 'expired' });
    }
    http.expectOne(refresh).flush(access('second'));
    const retried = http.match(url);
    expect(retried).toHaveLength(2);
    for (const r of retried) {
      expect(r.request.headers.get('Authorization')).toBe('Bearer second');
      r.flush({});
    }
  });
  it('no repite escrituras ni renueva 403', () => {
    const error = vi.fn();
    client.post(url, {}).subscribe({ error });
    http.expectOne(url).flush({}, { status: 401, statusText: 'expired' });
    http.expectOne(refresh).flush(access('second'));
    http.expectNone(url);
    client.get(url).subscribe({ error });
    http.expectOne(url).flush({}, { status: 403, statusText: 'denied' });
    http.expectNone(refresh);
    expect(error).toHaveBeenCalledTimes(2);
  });
  it('aísla dominios y rechaza redirecciones externas', () => {
    const external = 'https://example.invalid' + url;
    client.get(external).subscribe();
    const r = http.expectOne(external);
    expect(r.request.headers.has('Authorization')).toBe(false);
    expect(r.request.withCredentials).toBe(false);
    r.flush({});
    for (const path of ['//example.invalid', '/admin/%2f', '/admin/../x', '/admin/login'])
      expect(safeReturn(path)).toBe('/admin');
    expect(safeReturn('/admin/motos/modelos')).toBe('/admin/motos/modelos');
  });
  it('comprueba permisos y el guard', () => {
    expect(session.has('products.read')).toBe(true);
    expect(session.has('products.update', 'motorcycles.manage')).toBe(false);
    const guard = permitted('products.create');
    expect(String(TestBed.runInInjectionContext(() => guard({} as never, {} as never)))).toBe(
      '/admin/403',
    );
  });
  it('cancela solicitudes pendientes en logout', () => {
    vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    client.get(url).subscribe();
    const pending = http.expectOne(url);
    session.logout();
    expect(pending.cancelled).toBe(true);
    expect(session.user()).toBeNull();
    http.expectOne({ url: '/api/v1/auth/logout', method: 'POST' }).flush({});
  });
  it('envía paginación y cancela al desuscribir', () => {
    const sub = api.list('products', { page: 3, limit: 20, search: 'ABC' }).subscribe();
    const req = http.expectOne(url + '?page=3&limit=20&search=ABC');
    expect(req.request.method).toBe('GET');
    sub.unsubscribe();
    expect(req.cancelled).toBe(true);
  });
  it('separa revisión, precios y publicación', () => {
    api
      .command('compatibilities', id, id, { type: 'verification', review: 'REJECTED' })
      .subscribe();
    const req = http.expectOne({
      method: 'PATCH',
      url: url + '/' + id + '/compatibilities/' + id + '/verification',
    });
    expect(req.request.body).toEqual({ verificationStatus: 'REJECTED' });
    req.flush({});
    api.save('listings', '', id, { regularPrice: '1234567890.01' }).subscribe();
    const amount = http.expectOne(url + '/listings/' + id);
    expect(amount.request.body).toEqual({ regularPrice: '1234567890.01' });
    amount.flush({ success: true, data: { id } });
    api.command('listings', '', id, { type: 'transition', action: 'PUBLISH' }).subscribe();
    const pub = http.expectOne(url + '/listings/' + id + '/status');
    expect(pub.request.body).toEqual({ action: 'PUBLISH' });
    pub.flush({});
  });
  it.each([400, 401, 403, 404, 409, 422, 429, 500])('normaliza HTTP %i', (status) => {
    let message = '';
    client.get('/public').subscribe({ error: (e) => (message = problem(e)) });
    http.expectOne('/public').flush({ message: 'detalle' }, { status, statusText: 'test' });
    expect(message).toBeTruthy();
    expect(message === 'detalle').toBe([400, 409, 422].includes(status));
  });
});
