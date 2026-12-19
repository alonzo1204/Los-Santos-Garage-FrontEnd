import { inject, Injectable, DOCUMENT } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Detail } from './models';
@Injectable({ providedIn: 'root' })
export class Seo {
  private doc = inject(DOCUMENT);
  private meta = inject(Meta);
  private title = inject(Title);
  clear() {
    for (const n of this.doc.querySelectorAll('[data-store-seo]')) n.parentNode?.removeChild(n);
  }
  page(path: string, filtered = false, p?: Detail) {
    this.clear();
    const origin = this.doc.querySelector('meta[name=lsg-origin]')?.getAttribute('content') ?? '';
    const url = /^https:\/\/[a-z0-9.-]+$/i.test(origin) ? origin + path : '';
    const name = p
      ? (p.seoTitle || p.title) + ' | Los Santos Garage'
      : path === '/'
        ? 'Los Santos Garage'
        : path === '/catalogo'
          ? 'Catálogo | Los Santos Garage'
          : path === '/cotizacion'
            ? 'Mi cotización | Los Santos Garage'
            : 'Página no encontrada';
    const description =
      p?.seoDescription ||
      p?.shortDescription ||
      p?.title ||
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
    tag('og:type', p ? 'product' : 'website');
    if (filtered || (!p && !['/', '/catalogo'].includes(path))) tag('robots', 'noindex,follow');
    if (p?.image) tag('og:image', p.image.url);
    if (url && (p || ['/', '/catalogo'].includes(path))) {
      tag('og:url', url);
      const link = this.doc.createElement('link');
      link.rel = 'canonical';
      link.href = url;
      link.setAttribute('data-store-seo', '');
      this.doc.head.appendChild(link);
    }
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
    const node = this.doc.createElement('script');
    node.type = 'application/ld+json';
    node.setAttribute('data-store-seo', '');
    node.textContent = JSON.stringify(schema).replace(/</g, '\\u003c');
    this.doc.head.appendChild(node);
  }
}
