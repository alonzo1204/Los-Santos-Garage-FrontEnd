import { vi } from 'vitest';
import { of } from 'rxjs';
import { Session } from './core/auth/session';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, it, expect } from 'vitest';
import { routes } from './app.routes';

describe('Navegación inicial', () => {
  it.each([
    ['/', 'Los Santos Garage'],
    ['/admin', 'Iniciar sesión'],
    ['/missing', 'Página no encontrada'],
  ])('resuelve %s', async (url, heading) => {
    vi.spyOn(Session.prototype, 'restore').mockReturnValue(of(false));
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create(url);
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe(heading);
  });
});
