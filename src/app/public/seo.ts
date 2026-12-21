import { specialties, BUSINESS, sections, Section, entries } from './commerce';
import { inject, Injectable, DOCUMENT } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Detail } from './models';
@Injectable({ providedIn: 'root' })
export class Seo {
  private info = inject(BUSINESS);
  private doc = inject(DOCUMENT);
  private meta = inject(Meta);
  private title = inject(Title);
  clear() {
    for (const n of this.doc.querySelectorAll('[data-store-seo]')) n.parentNode?.removeChild(n);
  }
  page(path: string, filtered = false, p?: Detail) {
    this.clear();
    const origin = this.info.origin;
    const [, key, slug] = path.split('/');
    const meta = Object.hasOwn(sections, key) ? sections[key as Section] : undefined;
    const story = entries.find((e) => e.kind === key && e.slug === slug);
    const commercial = meta && (!slug || story);
    const url = /^https:\/\/[a-z0-9.-]+$/i.test(origin) ? origin + path : '';
    const name = commercial
      ? (story?.seoTitle || story?.title || meta[1]) + ' | ' + this.info.name
      : p
        ? (p.seoTitle || p.title) + ' | Los Santos Garage'
        : path === '/'
          ? 'Los Santos Garage'
          : path === '/catalogo'
            ? 'Catálogo | Los Santos Garage'
            : path === '/cotizacion'
              ? 'Mi cotización | Los Santos Garage'
              : 'Página no encontrada';
    const description =
      story?.seoDescription ||
      story?.summary ||
      (commercial ? meta[2] : '') ||
      p?.seoDescription ||
      p?.shortDescription ||
      p?.title ||
      this.info.seoDescription ||
      (path === '/' ? this.info.description : '') ||
      'Explora repuestos y accesorios para tu motocicleta y solicita una cotización a Los Santos Garage.';
    this.title.setTitle(name);
    const tag = (key: string, content: string) =>
      this.meta.addTag(
        { [key.startsWith('og:') ? 'property' : 'name']: key, content, 'data-store-seo': 'true' },
        true,
      );
    tag('description', description);
    tag('og:title', name);
    tag('og:description', description);
    tag('og:type', story?.kind === 'blog' ? 'article' : p ? 'product' : 'website');
    if (!origin || filtered || (!commercial && !p && !['/', '/catalogo'].includes(path)))
      tag('robots', 'noindex,follow');
    if (p?.image) tag('og:image', p.image.url);
    if (url && (commercial || p || ['/', '/catalogo'].includes(path))) {
      tag('og:url', url);
      const link = this.doc.createElement('link');
      link.rel = 'canonical';
      link.href = url;
      link.setAttribute('data-store-seo', '');
      this.doc.head.appendChild(link);
    }

    if (url && (commercial || p || path === '/catalogo'))
      this.schema({
        '@type': 'BreadcrumbList',
        itemListElement: [
          'Inicio',
          ...(slug ? [meta?.[1] || 'Catálogo'] : []),
          story?.title || p?.title || meta?.[1] || 'Catálogo',
        ].map((label, i, arr) => ({
          '@type': 'ListItem',
          name: label,
          position: i + 1,
          item: i === 0 ? origin + '/' : i === arr.length - 1 ? url : origin + '/' + key,
        })),
      });
    if (path === '/')
      this.schema({
        '@type': 'MotorcycleRepair',
        description: this.info.description,
        name: this.info.name,
        url: origin || undefined,
        logo: origin ? origin + this.info.logo : undefined,
      });
    if (specialties.some((s) => s === key) && commercial)
      this.schema({
        '@type': 'Service',
        name: meta[1],
        description,
        provider: { '@type': 'MotorcycleRepair', name: this.info.name },
      });
    if (story)
      this.schema({
        '@type':
          story.kind === 'blog'
            ? 'Article'
            : story.kind === 'servicios'
              ? 'Service'
              : 'CreativeWork',
        name: story.title,
        headline: story.title,
        description,
        datePublished: story.date,
        author: story.author ? { '@type': 'Person', name: story.author } : undefined,
      });
    if (!p) return;
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.title,
      sku: p.sku,
      description,
      image: p.images.map((i) => i.url),
      brand: p.brand ? { '@type': 'Brand', name: p.brand.name } : undefined,
      offers:
        !p.priceOnRequest && p.effectivePrice
          ? {
              '@type': 'Offer',
              price: p.effectivePrice,
              priceCurrency: p.currency,
              url: url || undefined,
            }
          : undefined,
    };
    this.schema(schema);
  }
  private schema(data: object) {
    const schema = { '@context': 'https://schema.org', ...data };
    const node = this.doc.createElement('script');
    node.type = 'application/ld+json';
    node.setAttribute('data-store-seo', '');
    node.textContent = JSON.stringify(schema).replace(/</g, '\\u003c');
    this.doc.head.appendChild(node);
  }
}
