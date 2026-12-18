import { Routes } from '@angular/router';
import { previewRoutes } from './preview.routes';

export const routes: Routes = [
  ...previewRoutes,
  {
    path: 'admin',
    title: 'Administración | Los Santos Garage',
    loadComponent: () => import('./admin/admin-page').then((m) => m.AdminPage),
  },
  {
    path: '',
    pathMatch: 'full',
    title: 'Los Santos Garage',
    loadComponent: () => import('./public/home-page').then((m) => m.HomePage),
  },
  {
    path: '**',
    title: 'Página no encontrada',
    loadComponent: () => import('./shared/not-found-page').then((m) => m.NotFoundPage),
  },
];
