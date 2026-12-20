import { DOCUMENT, inject, InjectionToken } from '@angular/core';
import { safeImage } from '../core/media';
export const sections = {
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
export type Kind = Exclude<Section, 'nosotros' | 'contacto'>;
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
  objective?: string;
  components?: string;
  work?: string;
  verifiedResults?: string;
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
  description: 'Repuestos, accesorios y asesoría técnica para tu moto.',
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
export const entries = published([]);
export const kinds: Kind[] = ['servicios', 'proyectos', 'blog'];
