import { DOCUMENT, inject, InjectionToken } from '@angular/core';
import { safeImage } from '../core/media';
export const specialties = ['performance', 'reprogramaciones', 'dinamometro'] as const;
export type Specialty = (typeof specialties)[number];
export const sections = {
  performance: [
    'LSG Performance',
    'Performance',
    'Evaluación de rendimiento para motos. Reprogramaciones, remapeos y pruebas en dinamómetro propio.',
  ],
  reprogramaciones: [
    'LSG Performance',
    'Reprogramaciones ECU',
    'Consulta la compatibilidad de una reprogramación o un remapeo según tu modelo, año y configuración.',
  ],
  dinamometro: [
    'Dyno Lab',
    'Dinamómetro para motos',
    'Pruebas en dinamómetro propio para observar potencia y torque a lo largo del régimen de giro.',
  ],

  servicios: [
    'LSG Garage',
    'Servicios',
    'Atención especializada para tu motocicleta. Cuéntanos qué necesitas y qué modelo conduces.',
  ],
  proyectos: [
    'LSG Builds',
    'Proyectos',
    'Del objetivo a la puesta a punto. Conoce las piezas y el proceso detrás de cada preparación.',
  ],
  blog: [
    'Cuaderno técnico',
    'Blog',
    'Lecturas sobre mecánica, componentes y cuidado de tu motocicleta.',
  ],
  nosotros: [
    'Los Santos Garage',
    'Nosotros',
    'Taller multimarca y tienda de repuestos y accesorios para motocicletas.',
  ],
  contacto: [
    'Atención',
    'Contacto',
    'Incluye la marca, el modelo y el año de tu moto para orientar tu consulta.',
  ],
} as const;
export type Section = keyof typeof sections;
export type Kind = Exclude<Section, Specialty | 'nosotros' | 'contacto'>;
export interface Picture {
  url: string;
  alt: string;
}
export interface FAQ {
  question: string;
  answer: string;
}
export interface Entry {
  kind: Kind;
  slug: string;
  title: string;
  summary: string;
  category: string;
  status: 'draft' | 'published' | 'archived';
  order: number;
  featured: boolean;
  cover?: Picture;
  gallery: Picture[];
  comparison?: [Picture, Picture];
  faq: FAQ[];
  blocks: { heading: string; text: string }[];
  date?: string;
  author?: string;
  bike?: string;
  specialties?: Specialty[];
  objective?: string;
  components?: string;
  work?: string;
  verifiedResults?: string;
  compatibleBrands?: string[];
  compatibleModels?: string[];
  duration?: string;
  pricing?:
    { mode: 'consult' } | { mode: 'from' | 'fixed'; currency: 'PEN' | 'USD'; amount: string };
  technical?: import('./performance/dyno').TechnicalCase;
  diagnosis?: string;
  scope?: string;
  benefits?: string;
  process?: string;
  requirements?: string;
  related: string[];
  products: { slug: string; title: string }[];
  seoTitle?: string;
  seoDescription?: string;
}
export interface Business {
  name: string;
  slogan: string;
  servicedBrands: string[];
  dyno?: { brand?: string; model?: string; description?: string; photos: Picture[] };
  attention?: string;
  pillars: { name: string; copy: string; path: string }[];
  description: string;
  logo: string;
  origin: string;
  phone: string;
  telephone?: string;
  email?: string;
  address?: string;
  hours?: string;
  position?: [number, number];
  social: { name: string; url: string }[];
  legal: { name: string; url: string }[];
  delivery?: string;
  installation?: string;
  terms?: string;
  seoDescription?: string;
  faq: FAQ[];
  about: Entry['blocks'];
  photos: Picture[];
  banners: { title: string; image: Picture; section: Section }[];
}
export const business: Business = {
  name: 'Los Santos Garage',
  slogan: 'Ingeniería sobre dos ruedas',
  description:
    'Taller integral de motocicletas multimarca. Mantenimiento, reparaciones, reprogramaciones ECU y dinamómetro propio.',
  servicedBrands: [],
  pillars: [
    { name: 'Performance', copy: 'Remapeo, reprogramación y medición.', path: '/performance' },
    { name: 'Service', copy: 'Servicios generales y mantenimiento.', path: '/servicios' },
    {
      name: 'Engineering',
      copy: 'Evaluación de fallas y reparaciones.',
      path: '/servicios/reparaciones',
    },
    { name: 'Store', copy: 'Repuestos y accesorios.', path: '/catalogo' },
    { name: 'Builds', copy: 'Proyectos y trabajos del taller.', path: '/proyectos' },
  ],
  logo: '/brand/lsg-logo-96.webp',
  origin: '',
  phone: '',
  social: [],
  legal: [],
  faq: [],
  about: [],
  photos: [],
  banners: [],
};
export const BUSINESS = new InjectionToken<Business>('Configuración pública', {
  factory: () => {
    const doc = inject(DOCUMENT);
    const read = (key: string) =>
      doc.querySelector('meta[name=lsg-' + key + ']')?.getAttribute('content');
    const origin = read('origin') || business.origin;
    return {
      ...business,
      phone: read('whatsapp') || business.phone,
      origin: safeImage(origin) && new URL(origin).origin === origin ? origin : '',
      social: business.social.filter((s) => safeImage(s.url)),
      legal: business.legal.filter((s) => safeImage(s.url)),
    };
  },
});
export function published(items: readonly Entry[]) {
  return items
    .filter((item) => item.status === 'published' && /^[a-z0-9-]+$/.test(item.slug))
    .sort((a, b) => a.order - b.order);
}
const services: Entry[] = [
  [
    'mantenimiento',
    'Mantenimiento de motocicletas',
    'Mantenimiento preventivo',
    'Planifica el mantenimiento según el uso, el kilometraje y el historial de tu moto.',
    'Indica cuándo se realizó el último servicio y si hay tareas pendientes.',
  ],
  [
    'cambio-de-aceite',
    'Cambio de aceite',
    'Mantenimiento preventivo',
    'Consulta el cambio de aceite para tu modelo.',
    'Indica el kilometraje y la fecha del último cambio si los conoces.',
  ],
  [
    'reparaciones',
    'Reparaciones',
    'Mantenimiento correctivo',
    'Describe la falla para orientar la evaluación de tu motocicleta.',
    'Cuéntanos cuándo aparece el síntoma y qué intervenciones se hicieron antes.',
  ],
  [
    'servicios-generales',
    'Servicios generales',
    'Taller multimarca',
    'Atención para motocicletas de distintas marcas.',
    'Describe la necesidad de tu moto para que el taller pueda revisar el alcance.',
  ],
].map(([slug, title, category, summary, text], order) => ({
  slug,
  title,
  category,
  summary,
  order,
  kind: 'servicios',
  status: 'published',
  featured: true,
  pricing: { mode: 'consult' },
  blocks: [{ heading: 'Antes de consultar', text }],
  process: 'El taller revisará tu solicitud y confirmará el trabajo necesario y su precio.',
  faq: [
    {
      question: '¿Cómo confirmo la atención?',
      answer: 'Indica una fecha preferida y espera la confirmación del taller.',
    },
  ],
  gallery: [],
  related: ['servicios/mantenimiento', 'servicios/reparaciones'].filter(
    (key) => !key.endsWith('/' + slug),
  ),
  products: [],
}));
export const entries = published(services);
export const kinds: Kind[] = ['servicios', 'proyectos', 'blog'];
