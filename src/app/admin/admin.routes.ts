import { AdminPage } from './admin-page';
import { inject } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { Router, Routes } from '@angular/router';
import { Session, privateApi } from '../core/auth/session';
import { authGuard, guestGuard, permitted } from '../core/auth/guards';
import { listings, bikes, store, products, sections, Entry } from './navigation';
function catalog(entry: Entry, path = entry.path): Routes[number] {
  return {
    path,
    data: { entry, label: entry.title },
    title: entry.title + ' | LSG',
    canActivate: [
      permitted(entry.read),
      ...(path.includes(':id') ? [permitted('products.read')] : []),
    ],
    loadComponent: () => import('./catalog/catalog').then((m) => m.Catalog),
    canDeactivate: [(page: { leave: () => boolean }) => page?.leave() ?? true],
  };
}
export const adminRoutes: Routes = [
  {
    path: '',
    providers: [Session, provideHttpClient(withInterceptors([privateApi]))],
    children: [
      {
        path: 'login',
        title: 'Iniciar sesión | LSG',
        canActivate: [guestGuard],
        loadComponent: () => import('./login/login').then((m) => m.LoginPage),
      },
      {
        path: '',
        canActivate: [authGuard],
        canActivateChild: [authGuard],
        loadComponent: () => import('./layout/layout').then((m) => m.Layout),
        children: [
          {
            path: '',
            pathMatch: 'full',
            component: AdminPage,
            canActivate: [
              () => {
                const s = inject(Session);
                return inject(Router).parseUrl(
                  '/admin/' +
                    (s.has('dashboard.read')
                      ? 'dashboard'
                      : ([...bikes, ...store].find((x) => s.has(x.read))?.path ?? '403')),
                );
              },
            ],
          },
          {
            path: 'dashboard',
            title: 'Dashboard | LSG',
            data: { label: 'Dashboard' },
            canActivate: [permitted('dashboard.read')],
            loadComponent: () => import('./dashboard/dashboard').then((m) => m.Dashboard),
          },
          ...bikes.map((e) => catalog(e)),
          catalog({ ...listings, title: 'Disponibilidad', path: 'disponibilidad' }),
          ...store.map((e) => catalog(e)),
          ...sections.map((e) => catalog(e, products.path + '/:id/' + e.path)),
          ...['403', '**'].map((path) => ({
            path,
            title: 'Administración | LSG',
            data: { label: path === '403' ? 'Acceso denegado' : 'Página no encontrada' },
            component: AdminPage,
          })),
        ],
      },
    ],
  },
];
