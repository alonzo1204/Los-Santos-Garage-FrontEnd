import { vi } from 'vitest';
import { of } from 'rxjs';
import { Session } from '../core/auth/session';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { it, expect } from 'vitest';
import { routes } from '../app.routes';
import { navigation } from './navigation';
async function render(path = '/') {
  vi.spyOn(Session.prototype, 'restore').mockReturnValue(of(false));
  TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  const harness = await RouterTestingHarness.create(path);
  return { harness, root: harness.routeNativeElement! };
}
it('compone una única región de contenido, cabecera y pie', async () => {
  const { root } = await render();
  expect(root.querySelectorAll('main')).toHaveLength(1);
  expect(root.querySelector('header img')?.getAttribute('src')).toBe('/brand/lsg-logo-96.webp');
  expect(root.querySelector('footer nav a')?.textContent).toBe('Inicio');
  expect(root.querySelector('a.skip')?.getAttribute('href')).toBe('#contenido');
});
it('excluye destinos planificados de todos los menús', async () => {
  const { root } = await render();
  const paths = Array.from(root.querySelectorAll('nav a'), (a) => a.getAttribute('href'));
  expect(paths).toHaveLength(9);
  expect(new Set(paths)).toEqual(new Set(['/', '/catalogo', '/cotizacion']));
  expect(navigation.filter((item) => item.status === 'planned')).toHaveLength(5);
});
it('abre el desplegable y devuelve el foco con Escape', async () => {
  const { root, harness } = await render();
  const button = root.querySelector('button')!;
  const menu = root.querySelector<HTMLElement>('#mobile-links')!;
  expect(menu.hidden).toBe(true);
  button.click();
  harness.detectChanges();
  expect(menu.hidden).toBe(false);
  menu.querySelector('a')!.focus();
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  harness.detectChanges();
  expect(menu.hidden).toBe(true);
  expect(document.activeElement).toBe(button);
});
it('conserva la estructura en el 404 y la separa de Admin', async () => {
  const { root, harness } = await render('/missing');
  expect(root.querySelector('header')).toBeTruthy();
  await harness.navigateByUrl('/admin');
  expect(harness.routeNativeElement?.querySelector('header')).toBeNull();
  expect(harness.routeNativeElement?.querySelectorAll('main')).toHaveLength(1);
});
