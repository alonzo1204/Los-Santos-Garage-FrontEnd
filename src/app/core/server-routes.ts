import { RenderMode, ServerRoute } from '@angular/ssr';
import { previewRoutes } from '../preview.routes';

export const serverRoutes: ServerRoute[] = [
  ...previewRoutes.map(({ path }): ServerRoute => ({ path, renderMode: RenderMode.Client })),
  { path: 'admin', renderMode: RenderMode.Client },
  { path: 'admin/**', renderMode: RenderMode.Client },
  { path: '', renderMode: RenderMode.Server },
  ...[
    'performance',
    'reprogramaciones',
    'dinamometro',
    'servicios',
    'proyectos',
    'blog',
    'contacto',
    'nosotros',
    'servicios/:slug',
    'proyectos/:slug',
    'blog/:slug',
    'catalogo',
    'catalogo/:slug',
    'cotizacion',
  ].map((path): ServerRoute => ({
    path,
    renderMode: RenderMode.Server,
  })),
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
