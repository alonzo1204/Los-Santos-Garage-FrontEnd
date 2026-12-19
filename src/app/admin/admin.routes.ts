import type { Routes } from '@angular/router';
export const adminRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Administración | Los Santos Garage',
    loadComponent: () => import('./admin-page').then((m) => m.AdminPage),
  },
  { path: '**', redirectTo: '/admin' },
];
