import { Component, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ReactiveFormsModule, FormControl, FormRecord } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, of, switchMap, map, Subject, startWith } from 'rxjs';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { MatProgressBar } from '@angular/material/progress-bar';
import { ProductCard } from '../card';
import { Quote, bikeParams, available } from '../quote';
import { Params, errorText } from '../store-api';
import { Card, Page } from '../models';
const bikeKeys = ['variantId', 'generationId', 'motorcycleBrandId', 'motorcycleModelId', 'year'];
const fields = [
  'search',
  'categoryId',
  'brandId',
  'productType',
  'availability',
  'compatibilityType',
  'onSale',
  'isFeatured',
  'currency',
  'minPrice',
  'maxPrice',
  'sortBy',
  'includeUniversal',
  ...bikeKeys,
];
@Component({
  imports: [RouterLink, NgTemplateOutlet, ReactiveFormsModule, ProductCard, MatProgressBar],
  templateUrl: './catalog.html',
  styleUrl: './catalog.scss',
})
export class Catalog {
  readonly q = inject(Quote);
  readonly api = this.q.api;
  readonly router = inject(Router);
  readonly route = inject(ActivatedRoute);
  readonly form = new FormRecord<FormControl<string>>({});
  readonly result = signal<Page<Card> | null>(null);
  readonly issue = signal('');
  readonly params = signal<Params>({});
  readonly reload = new Subject<void>();
  readonly options = [
    {
      key: 'productType',
      name: 'Tipo de producto',
      values: {
        PART: 'Repuestos',
        ACCESSORY: 'Accesorios',
        CONSUMABLE: 'Consumibles',
        TOOL: 'Herramientas',
      },
    },
    { key: 'availability', name: 'Disponibilidad', values: available },
    {
      key: 'compatibilityType',
      name: 'Compatibilidad',
      values: { SPECIFIC: 'Específica', UNIVERSAL: 'Universal', UNVERIFIED: 'Sin verificar' },
    },
    { key: 'currency', name: 'Moneda', values: { PEN: 'PEN', USD: 'USD' } },
    { key: 'onSale', name: 'En promoción', values: { true: 'Sí', false: 'No' } },
    { key: 'isFeatured', name: 'Destacado', values: { true: 'Sí', false: 'No' } },
  ].map((f) => ({ ...f, items: Object.entries(f.values) }));
  readonly refs = (['categories', 'brands'] as const).map((type, i) => ({
    name: i ? 'Marca' : 'Categoría',
    key: i ? 'brandId' : 'categoryId',
    items: toSignal(this.api.refs(type).pipe(catchError(() => of(null)))),
  }));

  bikeActive() {
    return bikeKeys.some((k) => this.params()[k]);
  }
  count() {
    return Object.keys(this.params()).filter((k) => !['page', 'sortBy'].includes(k)).length;
  }
  constructor() {
    for (const key of fields) this.form.addControl(key, new FormControl('', { nonNullable: true }));
    this.route.queryParamMap
      .pipe(
        switchMap((q) => {
          const p: Params = {};
          for (const key of [...fields, 'page']) {
            const v = q.get(key);
            if (v) p[key] = v;
          }
          this.params.set(p);
          this.form.reset(p, { emitEvent: false });
          return this.reload.pipe(
            startWith(undefined),
            switchMap(() => {
              this.result.set(null);
              this.issue.set('');
              return this.api.list({ ...p, limit: '12' }).pipe(
                map((data) => ({ data, error: '' })),
                catchError((e) => of({ data: null, error: errorText(e) })),
              );
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe(({ data, error }) => {
        this.result.set(data);
        this.issue.set(error);
      });
  }
  navigate(queryParams: Params) {
    void this.router.navigate(['/catalogo'], { queryParams });
  }
  apply() {
    const p = Object.fromEntries(
      Object.entries(this.form.getRawValue())
        .map(([k, v]) => [k, v.trim()])
        .filter(([, v]) => v),
    );
    if ((p['minPrice'] || p['maxPrice'] || p['sortBy']?.startsWith('price')) && !p['currency']) {
      this.issue.set('Selecciona PEN o USD para comparar precios.');
      return false;
    }
    if (p['search']?.length === 1) {
      this.issue.set('Busca con dos o más caracteres.');
      return false;
    }
    if (!p['search'] && p['sortBy'] === 'relevance') delete p['sortBy'];
    this.issue.set('');
    this.navigate(p);
    return true;
  }
  clear() {
    this.form.reset();
    this.issue.set('');
    this.navigate({});
  }
  bike(use: boolean) {
    for (const key of [...bikeKeys, 'includeUniversal']) this.form.controls[key].setValue('');
    if (use) this.form.patchValue({ ...bikeParams(this.q.bike()), includeUniversal: 'true' });
    this.apply();
  }
  paginate(page: number) {
    this.navigate({ ...this.params(), page: String(page) });
  }
}
