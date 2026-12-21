import { Component, inject, input, signal, DestroyRef } from '@angular/core';
import { forkJoin, catchError, of } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CatalogApi, Row } from './api';
import { labels } from './fields';
import { mediaUrl } from '../../core/media';
import { API_BASE } from '../../core/api/config';
@Component({
  selector: 'lsg-product-summary',
  template: ` <button (click)="open.set(!open()); load()" [attr.aria-expanded]="open()">
      Vista comercial
    </button>
    @if (open()) {
      @if (result(); as data) {
        @if (data.src) {
          <img
            [src]="data.src"
            width="112"
            height="90"
            alt="Miniatura del producto"
            referrerpolicy="no-referrer"
            (error)="photo.hidden = true"
            #photo
          />
        }
        @for (id of data.ids; track id.id) {
          <small>{{ id.identifierType }} · {{ id.value }}</small>
        }
        @for (row of data.listings; track row.id) {
          <p>
            {{ row.title }} · {{ labels[row.status || ''] }} ·
            {{ labels[row.availability || ''] }} ·
            {{
              row.priceOnRequest
                ? 'A consultar'
                : row.currency + ' ' + (row.salePrice || row.regularPrice)
            }}
          </p>
        } @empty {
          <p>Sin información comercial disponible.</p>
        }
        <small>Primeros registros. Consulta la ficha completa para editar.</small>
      } @else {
        <small>Consultando…</small>
      }
    }`,
  styles: 'p,small{display:block;margin-block:.4rem;overflow-wrap:anywhere}img{object-fit:contain}',
})
export class ProductSummary {
  readonly id = input.required<string>();
  readonly open = signal(false);
  readonly labels = labels;
  private readonly api = inject(CatalogApi);
  private readonly base = inject(API_BASE);
  private readonly destroy = inject(DestroyRef);
  readonly result = signal<{ ids: Row[]; listings: Row[]; src: string } | null>(null);
  private loading = false;
  load() {
    if (!this.open() || this.loading || this.result()) return;
    this.loading = true;
    const opts = { limit: 5, page: 1 };
    forkJoin({
      listings: this.api
        .list('listings', { ...opts, productId: this.id() })
        .pipe(catchError(() => of(null))),
      images: this.api.list('images', opts, this.id()).pipe(catchError(() => of(null))),
      ids: this.api.list('identifiers', opts, this.id()).pipe(catchError(() => of(null))),
    })
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe(({ listings, images, ids }) => {
        const pic = images?.data.find((i) => i.isPrimary) ?? images?.data[0];
        this.result.set({
          ids: ids?.data ?? [],
          listings: listings?.data ?? [],
          src: mediaUrl(pic?.url, this.base),
        });
        this.loading = false;
      });
  }
}
