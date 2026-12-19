import { DOCUMENT, inject, Injectable, signal, computed, afterNextRender } from '@angular/core';
import { forkJoin, of, map, catchError, switchMap, Subject, mergeMap, from, toArray } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BikeNode, levels, StoreApi, slugOK, idOK, Params } from './store-api';
import { Card, Detail, Fit } from './models';
export interface Bike {
  nodes: BikeNode[];
  year: string;
}
interface Line {
  id: string;
  slug: string;
  qty: number;
}
export interface Item extends Line {
  product?: Card;
  fit?: string;
  issue?: string;
}
export function bikeParams(b: Bike | null): Params {
  return b ? { variantId: b.nodes[3].id, ...(b.year ? { year: b.year } : {}) } : {};
}
export function fitLabel(p: Card, rows?: Fit[]) {
  if (p.compatibilityType === 'UNIVERSAL') return 'Universal · confirma el ajuste';
  const matches =
    p.compatibilityType === 'SPECIFIC'
      ? rows
        ? rows.filter((r) => r.verificationStatus === 'VERIFIED').map((r) => r.fitmentType)
        : p.match?.kind === 'VERIFIED'
          ? p.match.fitmentTypes
          : []
      : [];
  return matches.length
    ? matches.includes('REQUIRES_MODIFICATION')
      ? 'Compatible con adaptación'
      : 'Compatible · ajuste directo'
    : 'Compatibilidad sin verificar';
}
export function subtotal(items: Item[]) {
  const totals = new Map<string, bigint>();
  for (const { product: p, qty } of items) {
    if (!p || p.priceOnRequest || !p.effectivePrice || !/^\d+\.\d{2}$/.test(p.effectivePrice))
      continue;
    totals.set(
      p.currency,
      (totals.get(p.currency) ?? 0n) + BigInt(p.effectivePrice.replace('.', '')) * BigInt(qty),
    );
  }
  return [...totals]
    .map(([currency, n]) => currency + ' ' + n / 100n + '.' + String(n % 100n).padStart(2, '0'))
    .join(' · ');
}
export function whatsapp(phone: string, text: string) {
  return /^[1-9]\d{7,14}$/.test(phone)
    ? 'https://wa.me/' + phone + '?text=' + encodeURIComponent(text)
    : '';
}
export const quantity = (n: number) => Number.isInteger(n) && n > 0 && n <= 999;
export const available: Record<string, string> = {
  IN_STOCK: 'Disponible',
  LOW_STOCK: 'Pocas unidades',
  OUT_OF_STOCK: 'Agotado',
  ON_REQUEST: 'A pedido',
  PREORDER: 'Preventa',
};
export function price(p: Card) {
  return p.priceOnRequest || !p.effectivePrice
    ? 'Precio a consultar'
    : p.currency + ' ' + p.effectivePrice;
}
@Injectable()
export class Quote {
  readonly api = inject(StoreApi);
  private doc = inject(DOCUMENT);
  readonly phone = this.doc.querySelector('meta[name=lsg-whatsapp]')?.getAttribute('content') ?? '';
  readonly general = whatsapp(
    this.phone,
    'Hola, Los Santos Garage. Quisiera asesoría para mi motocicleta.',
  );
  readonly lines = signal<Item[]>([]);
  readonly bike = signal<Bike | null>(null);
  readonly name = computed(() => {
    const b = this.bike();
    return b ? [...b.nodes.map((n) => n.name), b.year].join(' ').trim() : '';
  });
  readonly count = computed(() => this.lines().reduce((s, r) => s + r.qty, 0));
  readonly total = computed(() => subtotal(this.lines()));
  readonly notice = signal('');
  readonly loading = signal(false);
  readonly checked = signal(false);
  readonly picker = signal(false);
  readonly mini = signal(false);
  private reload = new Subject<void>();
  private key = 'lsg.quote.v1';
  private ttl =
    Number(this.doc.querySelector('meta[name=lsg-quote-hours]')?.getAttribute('content')) || 24;
  private restoring = false;
  constructor() {
    this.reload
      .pipe(
        switchMap(() => {
          const before = this.lines();
          this.checked.set(false);
          this.loading.set(true);
          return from(before).pipe(
            mergeMap(
              (line, i) =>
                this.api.detail(line.slug).pipe(
                  switchMap((p) => {
                    if (p.id !== line.id)
                      return of({
                        ...line,
                        product: undefined,
                        issue: 'El producto cambió. Elimina esta línea.',
                      });
                    return this.match(p).pipe(
                      map((fit) => ({ ...line, product: p, fit, issue: '' })),
                    );
                  }),
                  catchError((e) =>
                    of({
                      ...line,
                      product: undefined,
                      issue: e.status === 404 ? 'Producto retirado' : 'Sin confirmar. Reintenta.',
                    }),
                  ),
                  map((item) => ({ item, i })),
                ),
              4,
            ),
            toArray(),
            map((rows) => ({
              before,
              items: rows.sort((a, b) => a.i - b.i).map((r) => r.item as Item),
            })),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe(({ before, items }) => {
        this.lines.set(items);
        this.loading.set(false);
        const changed = items.some((r, i) => {
          const old = before[i];
          return (
            old.product &&
            r.product &&
            (price(old.product) !== price(r.product) ||
              old.product.availability !== r.product.availability ||
              old.product.compatibilityType !== r.product.compatibilityType ||
              (old.fit && old.fit !== r.fit))
          );
        });
        const problem = items.some((l) => l.issue);
        this.notice.set(
          problem
            ? 'Hay productos sin confirmar. Reintenta o retíralos.'
            : changed
              ? 'Cambió el precio, la disponibilidad o el ajuste. Revisa la lista y vuelve a confirmar.'
              : this.restoring
                ? 'Cotización recuperada con datos actuales.'
                : 'Datos actualizados.',
        );
        this.checked.set(!problem && !changed && !this.restoring && items.length > 0);
        this.restoring = false;
      });
    afterNextRender(() => this.restore());
  }
  match(p: Detail) {
    const bike = this.bike();
    return bike && p.compatibilityType === 'SPECIFIC'
      ? this.api.fits(p.slug, bikeParams(bike)).pipe(map((r) => fitLabel(p, r.data)))
      : of(fitLabel(p));
  }
  private persist() {
    try {
      if (!this.lines().length && !this.bike()) {
        localStorage.removeItem(this.key);
        return;
      }
      localStorage.setItem(
        this.key,
        JSON.stringify({
          updated: Date.now(),
          lines: this.lines().map(({ id, slug, qty }) => ({ id, slug, qty })),
          ids: this.bike()?.nodes.map((n) => n.id),
          year: this.bike()?.year,
        }),
      );
    } catch {
      this.notice.set('La selección solo estará disponible en esta pestaña.');
    }
  }
  private restore() {
    try {
      const raw = localStorage.getItem(this.key);
      if (!raw) return;
      const saved: { updated: number; lines: Line[]; ids?: string[]; year?: string } =
        JSON.parse(raw);
      const age = Date.now() - saved.updated;
      if (
        !Number.isFinite(age) ||
        age < 0 ||
        age >= this.ttl * 3600000 ||
        !Array.isArray(saved.lines)
      )
        throw Error();
      const rows = saved.lines
        .filter(
          (r, i, a) =>
            typeof r.slug === 'string' &&
            slugOK(r.slug) &&
            idOK(r.id) &&
            quantity(r.qty) &&
            a.findIndex((x) => x.id === r.id) === i,
        )
        .slice(0, 50);
      this.lines.set(rows.map(({ id, slug, qty }) => ({ id, slug, qty })));
      const ids = saved.ids,
        year = saved.year || '';
      const finish = () => {
        if (rows.length) {
          this.restoring = true;
          this.verify();
        }
      };
      if (
        Array.isArray(ids) &&
        ids.length === 4 &&
        ids.every(idOK) &&
        (!year || /^\d{4}$/.test(year))
      ) {
        this.loading.set(true);
        forkJoin(levels.map((level, i) => this.api.bike(level, ids[i]))).subscribe({
          next: (nodes) => {
            const valid =
              nodes.every(
                (n, i) =>
                  n.id === ids[i] &&
                  (!year ||
                    (Number(year) >= (n.yearFrom ?? 1885) && Number(year) <= (n.yearTo ?? 2100))),
              ) &&
              nodes[1].brandId === ids[0] &&
              nodes[2].modelId === ids[1] &&
              nodes[3].generationId === ids[2];
            if (valid) this.bike.set({ nodes, year });
            else this.notice.set('Selecciona nuevamente tu moto.');
            this.loading.set(false);
            finish();
          },
          error: () => {
            this.loading.set(false);
            this.notice.set('No se pudo validar la moto.');
            finish();
          },
        });
      } else finish();
    } catch {
      try {
        localStorage.removeItem(this.key);
      } catch {
        /* Storage unavailable */
      }
    }
  }
  select(bike: Bike | null) {
    this.bike.set(bike);
    this.checked.set(false);
    this.persist();
    if (this.lines().length) {
      this.restoring = true;
      this.verify();
    }
  }
  add(p: Card, qty = 1) {
    if (this.loading()) return;
    const list = this.lines(),
      old = list.find((l) => l.id === p.id),
      sum = qty + (old?.qty ?? 0);
    if (!quantity(qty) || !quantity(sum) || (!old && list.length >= 50)) {
      this.mini.set(true);
      this.notice.set('Máximo 999 unidades por producto y 50 productos.');
      return;
    }
    this.lines.set([
      ...list.filter((l) => l.id !== p.id),
      { id: p.id, slug: p.slug, qty: sum, product: p, fit: fitLabel(p) },
    ]);
    this.checked.set(false);
    this.notice.set('Agregado a tu cotización.');
    this.persist();
    this.mini.set(true);
  }
  change(id: string, n: number) {
    if (this.loading()) return;
    if (n !== 0 && !quantity(n)) {
      this.notice.set('Elige entre 1 y 999 unidades.');
      return;
    }
    this.lines.update((items) =>
      items.flatMap((l) => (l.id !== id ? [l] : n ? [{ ...l, qty: n }] : [])),
    );
    this.checked.set(false);
    this.notice.set('');
    this.persist();
  }
  clear() {
    if (!this.loading() && window.confirm('¿Vaciar tu cotización?')) {
      this.lines.set([]);
      this.checked.set(false);
      this.notice.set('');
      this.persist();
    }
  }
  verify() {
    this.reload.next();
  }
  message(items: Item[], comment = '') {
    const detail = items
      .map(({ product: p, qty }, i) =>
        p
          ? i +
            1 +
            '. ' +
            p.title +
            ' · SKU ' +
            p.sku +
            ' · ' +
            qty +
            ' × ' +
            price(p) +
            ' · ' +
            p.slug
          : '',
      )
      .join('\n');
    return [
      'Hola, Los Santos Garage.',
      'Quisiera cotizar los siguientes productos.',
      detail,
      this.name() ? 'Mi moto · ' + this.name() : '',
      comment.trim(),
      '¿Podrían confirmarme disponibilidad, precio y opciones de entrega o instalación?',
      'Gracias.',
    ]
      .filter(Boolean)
      .join('\n\n');
  }
}
