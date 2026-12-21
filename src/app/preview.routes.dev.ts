import type { Route } from '@angular/router';
export const previewRoutes: (Route & { path: string })[] = [
  {
    path: 'workshop-preview',
    title: 'Laboratorio de taller',
    loadComponent: () => import('./preview/lab').then((m) => m.Lab),
  },
  {
    path: 'cms-preview',
    title: 'Vista previa CMS',
    loadComponent: () => import('./preview/cms').then((m) => m.CmsPreview),
  },
  {
    path: 'design-system',
    title: 'Sistema visual · LSG',
    loadComponent: () => import('./preview/showcase').then((m) => m.Showcase),
  },
];
