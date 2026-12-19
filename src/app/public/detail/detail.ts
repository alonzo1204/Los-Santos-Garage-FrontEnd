import { Component, inject, signal, computed, effect, RESPONSE_INIT } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { switchMap, of, catchError, Subject, startWith, map, filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Detail, Card, Fit, Page } from '../models';
import { Quote, Item, price, available, bikeParams, fitLabel, whatsapp, quantity } from '../quote';
import { ProductCard } from '../card';
import { Seo } from '../seo';
import { errorText } from '../store-api';
@Component({
  imports: [RouterLink, ProductCard],
  templateUrl: './detail.html',
  styleUrl: './detail.css',
})
export class DetailPage {
  readonly q = inject(Quote);
  private seo = inject(Seo);
  private route = inject(ActivatedRoute);
  private response = inject(RESPONSE_INIT, { optional: true });
  readonly product = signal<Detail | null>(null);
  readonly issue = signal('');
  readonly related = signal<Card[]>([]);
  readonly index = signal(0);
  readonly failed = signal(false);
  readonly qty = signal(1);
  readonly fits = signal<Page<Fit> | null>(null);
  readonly fitPage = signal(1);
  readonly fitError = signal(false);
  readonly retry = new Subject<void>();
  readonly available = available;
  readonly price = price;
  readonly quantity = quantity;
  readonly fitLabel = fitLabel;
  readonly images = computed(() => {
    const p = this.product();
    return p?.images.length ? p.images : p?.image ? [p.image] : [];
  });
  readonly checked = signal('');
  readonly checking = signal(false);
  readonly update = signal('');
  private checkRequest = new Subject<Detail>();
  readonly direct = computed(() => {
    const p = this.product();
    if (!p || !quantity(this.qty())) return '';
    const line: Item = { id: p.id, slug: p.slug, product: p, qty: this.qty() };
    return whatsapp(this.q.phone, this.q.message([line]));
  });
  prepare(p: Detail) {
    this.checkRequest.next(p);
  }
  format(v: unknown) {
    return typeof v === 'string' ? v : JSON.stringify(v);
  }
  choose(i: number) {
    this.failed.set(false);
    this.index.set(i);
  }
  constructor() {
    this.checkRequest
      .pipe(
        switchMap((old) => {
          this.checking.set(true);
          this.update.set('');
          this.checked.set('');
          const url = this.direct(),
            bike = this.q.bike();
          return this.q.api.detail(old.slug).pipe(
            switchMap((p) => this.q.match(p).pipe(map((fit) => ({ p, fit, old, url, bike })))),
            catchError((e) => {
              this.update.set(errorText(e));
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((r) => {
        this.checking.set(false);
        if (!r || this.product() !== r.old || r.url !== this.direct() || r.bike !== this.q.bike())
          return;
        if (r.p.id !== r.old.id) {
          this.update.set('Esta referencia ya no está disponible.');
          return;
        }
        if (
          price(r.p) !== price(r.old) ||
          r.p.availability !== r.old.availability ||
          r.p.title !== r.old.title ||
          r.p.sku !== r.old.sku ||
          r.fit !== fitLabel(r.old, r.bike ? this.fits()?.data : undefined)
        ) {
          this.product.set(r.p);
          this.update.set('Revisa los datos actualizados antes de consultar.');
          return;
        }
        this.checked.set(r.url);
      });
    this.route.paramMap
      .pipe(
        switchMap((params) =>
          this.retry.pipe(
            startWith(undefined),
            switchMap(() => {
              this.checked.set('');
              this.update.set('');
              this.product.set(null);
              this.related.set([]);
              this.issue.set('');
              this.choose(0);
              this.qty.set(1);
              this.fitPage.set(1);
              return this.q.api.detail(params.get('slug') || '').pipe(
                catchError((e) => {
                  if (this.response) this.response.status = e.status === 404 ? 404 : 503;
                  this.issue.set(errorText(e));
                  this.seo.page('/missing', true);
                  return of(null);
                }),
              );
            }),
          ),
        ),
        map((p) => {
          this.product.set(p);
          if (p) this.seo.page('/catalogo/' + p.slug, false, p);
          return p;
        }),
        filter((p) => p !== null),
        switchMap((p) => this.q.api.related(p.slug).pipe(catchError(() => of(null)))),
        takeUntilDestroyed(),
      )
      .subscribe((r) => this.related.set(r?.data || []));
    effect(() => {
      this.q.bike();
      this.fitPage.set(1);
    });
    effect((clean) => {
      const p = this.product(),
        b = this.q.bike(),
        page = this.fitPage();
      this.fits.set(null);
      this.fitError.set(false);
      if (p?.compatibilityType !== 'SPECIFIC') return;
      const sub = this.q.api
        .fits(p.slug, { ...bikeParams(b), page: String(page), limit: '10' })
        .subscribe({ next: (r) => this.fits.set(r), error: () => this.fitError.set(true) });
      clean(() => sub.unsubscribe());
    });
  }
}
