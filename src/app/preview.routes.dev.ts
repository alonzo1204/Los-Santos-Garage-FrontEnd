import type { Route } from '@angular/router';
export const previewRoutes: (Route & { path: string })[] = [
  {
    path: 'design-system',
    title: 'Sistema visual · LSG',
    loadComponent: () => import('./preview/showcase').then((m) => m.Showcase),
  },
];
