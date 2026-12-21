import { ProductSummary } from './summary';
import { Component, DestroyRef, inject, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormRecord, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Subject, of, switchMap, debounceTime, map, catchError, finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { problem, Page } from '../../core/api/config';
import { Session } from '../../core/auth/session';
import { Entry, sections, products } from '../navigation';
import { CatalogApi, Row, Command, validId, Query } from './api';
import { Editor } from './editor';
import { Picker } from './picker';
import { Upload } from './upload';
import { mediaUrl } from '../../core/media';
import { API_BASE } from '../../core/api/config';
import { labels } from './fields';
import { filters } from './filters';
@Component({
  imports: [ProductSummary, Upload, ReactiveFormsModule, RouterLink, Editor, Picker, DatePipe],
  providers: [CatalogApi],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css',
  host: { '(window:beforeunload)': 'beforeUnload($event)' },
})
export class Catalog {
  readonly session = inject(Session);
  private readonly api = inject(CatalogApi);
  readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroy = inject(DestroyRef);
  readonly entry: Entry = this.route.snapshot.data['entry'];
  readonly key = this.entry.key;
  parent = this.route.snapshot.paramMap.get('id') ?? '';
  readonly operational = this.entry.path === 'disponibilidad';
  readonly stockStates = ['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK', 'ON_REQUEST', 'PREORDER'];
  readonly returnFilters = history.state?.productFilters ?? {};
  readonly sections = sections;
  readonly products = products;
  readonly general = signal(false);
  editProduct(row: Row) {
    if (this.busy() || this.loading() || this.editing() !== undefined) return;
    this.general.set(true);
    this.editing.set(row);
    this.success.set('');
    this.issue.set('');
  }
  activeFilters() {
    return this.filterList.filter((f) => f.key !== 'search' && this.form.controls[f.key].value)
      .length;
  }
  readonly labels = labels;
  private base = inject(API_BASE);
  readonly image = (url?: string) => mediaUrl(url, this.base);
  readonly product = signal<Row | null>(null);
  readonly mediaSearch = signal('');
  visible(rows: Row[]) {
    const q = this.mediaSearch().trim().toLowerCase();
    return !q || this.key !== 'images'
      ? rows
      : rows.filter((row) => row.altText?.toLowerCase().includes(q));
  }
  readonly page = signal<Page<Row> | null>(null);
  readonly issue = signal('');
  readonly success = signal('');
  readonly loading = signal(false);
  readonly busy = signal(false);
  readonly editing = signal<Row | null | undefined>(undefined);
  readonly editor = viewChild(Editor);
  readonly created = signal<Row | null>(null);
  readonly filterList = filters(this.key, this.parent);
  readonly form = new FormRecord<FormControl<string>>({});
  private readonly reload = new Subject<void>();
  private params: Query = {};
  readonly columns =
    this.key === 'products'
      ? ['SKU', 'Nombre', 'Marca', 'Categoría', 'Tipo', 'Estado', 'Actualizado']
      : this.key === 'listings'
        ? ['Título', 'Producto', 'Precio', 'Disponibilidad', 'Estado', 'Publicación']
        : ['Registro', 'Detalle', 'Estado'];
  constructor() {
    for (const f of this.filterList)
      this.form.addControl(f.key, new FormControl('', { nonNullable: true }));
    this.reload
      .pipe(
        switchMap(() => {
          this.issue.set('');
          this.loading.set(true);
          this.page.set(null);
          const context: import('rxjs').Observable<Row | null> = this.parent
            ? this.api.detail('products', this.parent)
            : of(null);
          return context.pipe(
            switchMap((p) => {
              this.product.set(p);
              return this.api.list(this.key, this.params, this.parent);
            }),
            map((page) => ({ page, error: '' })),
            catchError((e) => of({ page: null, error: problem(e) })),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((r) => {
        this.page.set(r.page);
        this.issue.set(r.error);
        this.loading.set(false);
      });
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const id = params.get('id') ?? '';
      if (this.parent !== id) {
        this.parent = id;
        this.mediaSearch.set('');
        this.general.set(false);
        this.product.set(null);
        this.page.set(null);
        this.success.set('');
        this.editing.set(undefined);
        this.loadQuery(this.route.snapshot.queryParamMap);
      }
    });
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((q) => this.loadQuery(q));
    this.form.valueChanges
      .pipe(debounceTime(320), takeUntilDestroyed())
      .subscribe(() => this.go(1));
  }
  private loadQuery(q: import('@angular/router').ParamMap) {
    if (this.parent && !validId(this.parent)) {
      this.issue.set('Producto inválido.');
      return;
    }
    const values: Record<string, string> = {};
    for (const f of this.filterList) {
      const v = q.get(f.key)?.trim();
      if (v && (!f.choices || f.choices.includes(v))) values[f.key] = v;
    }
    this.form.reset(values, { emitEvent: false });
    this.params = {
      ...values,
      page: Math.min(10000, Math.max(1, parseInt(q.get('page') || '1', 10) || 1)),
      limit: 20,
      ...(this.parent && this.key === 'listings' ? { productId: this.parent } : {}),
    };
    this.reload.next();
    if (q.get('nuevo') === '1' && this.key === 'products' && this.session.has(this.entry.create))
      this.editing.set(null);
  }
  go(page: number) {
    const queryParams = Object.fromEntries(
      Object.entries(this.form.getRawValue()).filter(([, v]) => v.trim()),
    );
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { ...queryParams, page },
      replaceUrl: true,
    });
  }
  reset() {
    this.form.reset();
    this.go(1);
  }
  retry() {
    if (!this.parent || validId(this.parent)) this.reload.next();
  }
  leave() {
    return !this.session.user() || (!this.busy() && (this.editor()?.leave() ?? true));
  }
  beforeUnload(event: BeforeUnloadEvent) {
    if (this.busy() || this.editor()?.form.dirty) event.preventDefault();
  }
  open(row?: Row) {
    if (this.busy() || this.editing() !== undefined) return;
    this.issue.set('');
    this.success.set('');
    if (!row || (this.parent && this.key !== 'listings')) {
      this.editing.set(row ?? null);
      return;
    }
    this.busy.set(true);
    this.api
      .detail(this.key, row.id)
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => this.busy.set(false)),
      )
      .subscribe({ next: (r) => this.editing.set(r), error: (e) => this.issue.set(problem(e)) });
  }
  close() {
    this.general.set(false);
    this.editing.set(undefined);
    if (this.route.snapshot.queryParamMap.has('nuevo')) this.go(1);
  }
  saved(row: Row) {
    if (this.key === 'products') this.created.set(row);
    const title = this.general() ? products.title : this.entry.title;
    this.close();
    this.success.set(title + ' · Cambios guardados.');
    this.retry();
  }
  run(row: Row, action: Command, label: string, product = false) {
    if (
      this.busy() ||
      !window.confirm(
        '¿' +
          label +
          ' · ' +
          (row.name ?? row.title ?? row.label ?? row.altText ?? row.variant?.name ?? row.id) +
          '?',
      )
    )
      return;
    this.busy.set(true);
    this.issue.set('');
    this.success.set('');
    this.api
      .command(product ? 'products' : this.key, product ? '' : this.parent, row.id, action)
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => this.busy.set(false)),
      )
      .subscribe({
        next: (result) => {
          const pending = (result as { data?: { cleanupPending?: boolean } })?.data?.cleanupPending;
          this.success.set(
            pending
              ? 'Registro eliminado. Limpieza del archivo pendiente.'
              : label + ' · Operación confirmada.',
          );
          this.retry();
        },
        error: (e) => this.issue.set(problem(e)),
      });
  }
  display(row: Row) {
    return typeof row.value === 'string' ? row.value : JSON.stringify(row.value);
  }
}
