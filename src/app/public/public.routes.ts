import { provideHttpClient } from '@angular/common/http';
import { StoreApi } from './store-api';
import { Quote } from './quote';
import type { Routes } from '@angular/router';
import { PublicLayout } from './layout/public-layout/public-layout';
export const publicRoutes: Routes = [
  {
    path: '',
    component: PublicLayout,
    providers: [provideHttpClient(), StoreApi, Quote],
    children: [
      ...['performance', 'reprogramaciones', 'dinamometro'].map((path) => ({
        path,
        loadComponent: () => import('./performance/landing').then((m) => m.Landing),
      })),
      ...[
        'servicios',
        'proyectos',
        'blog',
        'contacto',
        'nosotros',
        'servicios/:slug',
        'proyectos/:slug',
        'blog/:slug',
      ].map((path) => ({
        path,
        loadComponent: () => import('./editorial/page').then((m) => m.CommercialPage),
      })),
      {
        path: '',
        pathMatch: 'full',
        title: 'Los Santos Garage',
        loadComponent: () => import('./pages/home/home-page').then((m) => m.HomePage),
      },
      {
        path: 'catalogo',
        title: 'Catálogo | Los Santos Garage',
        loadComponent: () => import('./catalog/catalog').then((m) => m.Catalog),
      },
      {
        path: 'catalogo/:slug',
        loadComponent: () => import('./detail/detail').then((m) => m.DetailPage),
      },
      {
        path: 'cotizacion',
        title: 'Mi cotización | Los Santos Garage',
        loadComponent: () => import('./quotation/page').then((m) => m.QuotePage),
      },
      {
        path: '**',
        title: 'Página no encontrada',
        loadComponent: () => import('./pages/not-found/not-found-page').then((m) => m.NotFoundPage),
      },
    ],
  },
];
