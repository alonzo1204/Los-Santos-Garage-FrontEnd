import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, it, expect } from 'vitest';
import { routes } from './app.routes';

describe('Navegación inicial', () => {
  it.each([
    ['/', 'Los Santos Garage'],
    ['/admin', 'Administración no disponible'],
    ['/missing', 'Página no encontrada'],
  ])('resuelve %s', async (url, heading) => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create(url);
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe(heading);
  });
});
