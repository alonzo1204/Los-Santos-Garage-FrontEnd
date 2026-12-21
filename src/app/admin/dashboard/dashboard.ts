import { CatalogApi, Query } from '../catalog/api';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of } from 'rxjs';
import { products, listings, store, Entry } from '../navigation';
import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { Session } from '../../core/auth/session';
import { API_BASE } from '../../core/api/config';
import { groups } from '../navigation';
@Component({
  providers: [CatalogApi],
  imports: [RouterLink],
  template: ` <h2>Hola, {{ session.user()?.firstName }}</h2>
    <div class="card row">
      <strong>Servicio de API</strong><span role="status">{{ health() }}</span
      ><button (click)="check()" [disabled]="pending()">Comprobar</button>
    </div>
    <div class="meters">
      @for (metric of metrics; track metric.title) {
        <a [routerLink]="['/admin', metric.path]" [queryParams]="metric.query"
          ><span>{{ metric.title }}</span
          ><strong>{{ metric.value() ?? '…' }}</strong></a
        >
      }
    </div>
    @if (session.has('listings.read')) {
      <a class="operations" routerLink="/admin/disponibilidad"
        >Revisar disponibilidad comercial →</a
      >
    }
    @if (session.has('products.create', 'products.read')) {
      <button class="primary" routerLink="/admin/productos" [queryParams]="{ nuevo: 1 }">
        Crear producto
      </button>
    }
    @for (group of available(); track group.name) {
      @if (group.items.length) {
        <section class="card">
          <h2>{{ group.name }}</h2>
          <div class="fields">
            @for (item of group.items; track item.key) {
              <a [routerLink]="'/admin/' + item.path">{{ item.title }} →</a>
            }
          </div>
        </section>
      }
    }`,
  styles:
    '.meters{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr));gap:.7rem;margin-block:1rem}.meters a{background:#202020;padding:1rem;color:white!important;text-decoration:none!important;border-top:3px solid var(--primary);font-size:.86rem}.meters a:hover{background:#383838}.meters strong{display:block;font:700 2rem var(--font-display)}.operations{display:block;margin-block:1rem}:host .fields{margin-top:1rem;gap:.75rem}:host .card a{padding:1rem;background:var(--canvas);color:var(--secondary);font-weight:600;text-decoration:none;border-radius:.45rem}:host .card a:hover{background:var(--info-bg);text-decoration:underline}',
})
export class Dashboard {
  readonly session = inject(Session);
  private api = inject(CatalogApi);
  private metric(entry: Entry, title: string, query: Query = {}) {
    if (!this.session.has(entry.read)) return [];
    return [
      {
        title,
        query,
        path: entry.path,
        value: toSignal(
          this.api.list(entry.key, { ...query, page: 1, limit: 1 }).pipe(
            map((r) =>
              Number.isSafeInteger(r.pagination.total) && r.pagination.total >= 0
                ? r.pagination.total
                : 'Sin datos',
            ),
            catchError(() => of('Sin datos')),
          ),
        ),
      },
    ];
  }
  readonly metrics = [
    ...this.metric(products, 'Productos'),
    ...this.metric(listings, 'Publicadas', { status: 'PUBLISHED' }),
    ...this.metric(listings, 'Borradores', { status: 'DRAFT' }),
    ...this.metric(store[2], 'Categorías'),
    ...this.metric(store[1], 'Marcas'),
    ...this.metric(listings, 'Agotadas', { availability: 'OUT_OF_STOCK' }),
  ];
  available() {
    return groups.map((g) => ({
      ...g,
      items: g.items.filter((i) => this.session.has(i.read)),
    }));
  }
  private http = inject(HttpClient);
  private base = inject(API_BASE);
  readonly pending = signal(false);
  readonly health = signal('');
  constructor() {
    this.check();
  }
  check() {
    this.pending.set(true);
    this.health.set('Consultando…');
    this.http.get<{ success: boolean }>(this.base + '/health/ready', { timeout: 8000 }).subscribe({
      next: (r) => {
        this.pending.set(false);
        this.health.set(r.success ? 'Disponible' : 'Sin confirmar');
      },
      error: () => {
        this.pending.set(false);
        this.health.set('Sin conexión confirmada');
      },
    });
  }
}
