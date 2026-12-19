import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { it, expect } from 'vitest';
import { Session } from '../../core/auth/session';
import { adminRoutes } from '../admin.routes';
it('el layout filtra enlaces y la tabla usa el estado de URL sin exponer acciones', async () => {
  const session = {
    restore: () => of(true),
    user: () => ({ firstName: 'QA', role: { name: 'QA' } }),
    has: (permission: string) => permission === 'products.read',
  };
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideRouter([
        { ...adminRoutes[0], path: 'admin', providers: [{ provide: Session, useValue: session }] },
      ]),
    ],
  });
  const harness = await RouterTestingHarness.create(
    '/admin/productos?page=2&search=abc&sortBy=sku_desc',
  );
  const http = TestBed.inject(HttpTestingController);
  const list = http.expectOne((r) => r.url === '/api/v1/admin/products');
  expect(list.request.params.get('search')).toBe('abc');
  expect(list.request.params.get('sortBy')).toBe('sku_desc');
  expect(list.request.params.get('page')).toBe('2');
  list.flush({
    success: true,
    data: [
      {
        id: '12345678-1111-4222-8111-123456789012',
        name: '<script>QA</script>',
        sku: 'X',
        isActive: true,
      },
    ],
    pagination: { page: 2, total: 21, totalPages: 2, hasPreviousPage: true, hasNextPage: false },
  });
  harness.detectChanges();
  const root = harness.routeNativeElement!;
  expect(root.querySelectorAll('aside a')).toHaveLength(2);
  expect(root.querySelector('tbody')?.textContent).toContain('<script>QA</script>');
  expect(root.querySelector('tbody script')).toBeNull();
  expect(root.querySelectorAll('tbody button')).toHaveLength(0);
  expect(root.querySelector('.pager')?.textContent).toContain('2 / 2');
  http.verify();
});
