interface NavigationItem {
  readonly path:
    | '/'
    | '/performance'
    | '/catalogo'
    | '/servicios'
    | '/proyectos'
    | '/nosotros'
    | '/blog'
    | '/contacto'
    | '/cotizacion';
  readonly label: string;
  readonly status: 'live' | 'planned';
}
export const navigation: readonly NavigationItem[] = [
  { path: '/', label: 'Inicio', status: 'live' },
  { path: '/performance', label: 'Performance', status: 'live' },
  { path: '/servicios', label: 'Servicios', status: 'live' },
  { path: '/catalogo', label: 'Catálogo', status: 'live' },
  { path: '/proyectos', label: 'Proyectos', status: 'live' },
  { path: '/nosotros', label: 'Nosotros', status: 'live' },
  { path: '/blog', label: 'Blog', status: 'live' },
  { path: '/contacto', label: 'Contacto', status: 'live' },
  { path: '/cotizacion', label: 'Cotización', status: 'live' },
];
export const liveLinks = navigation.filter((link) => link.status === 'live');
