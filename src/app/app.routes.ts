import { Routes } from '@angular/router';
import { previewRoutes } from './preview.routes';

export const routes: Routes = [
  ...previewRoutes,
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.routes').then((m) => m.adminRoutes),
  },
  {
    path: '',
    loadChildren: () => import('./public/public.routes').then((m) => m.publicRoutes),
  },
];
