import type { Route } from '@angular/router';
export const previewRoutes: (Route & { path: string })[] = [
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
