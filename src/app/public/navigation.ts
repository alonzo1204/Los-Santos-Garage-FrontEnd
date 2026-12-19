interface NavigationItem {
  readonly path:
    | '/'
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
  { path: '/catalogo', label: 'Catálogo', status: 'planned' },
  { path: '/servicios', label: 'Servicios', status: 'planned' },
  { path: '/proyectos', label: 'Proyectos', status: 'planned' },
  { path: '/nosotros', label: 'Nosotros', status: 'planned' },
  { path: '/blog', label: 'Blog', status: 'planned' },
  { path: '/contacto', label: 'Contacto', status: 'planned' },
  { path: '/cotizacion', label: 'Cotización', status: 'planned' },
];
export const liveLinks = navigation.filter((link) => link.status === 'live');
