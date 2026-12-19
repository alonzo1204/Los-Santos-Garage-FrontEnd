import { Component, inject, signal, output, DestroyRef } from '@angular/core';
import { expand, EMPTY, reduce, Subscription } from 'rxjs';
import { levels, BikeNode, StoreApi, Params, errorText } from './store-api';
import { Quote } from './quote';
@Component({
  selector: 'lsg-bike',
  template: ` <h2>Mi motocicleta</h2>
    @if (q.name()) {
      <p>{{ q.name() }}</p>
      <button class="plain" (click)="q.select(null); picked.emit(false)">Quitar selección</button>
    }
    <div class="options">
      @for (label of labels; track label; let i = $index) {
        <label
          >{{ label
          }}<select
            [disabled]="!options()[i]?.length"
            [value]="selected()[i]?.id || ''"
            (change)="choose(i, $event)"
          >
            <option value="">Seleccionar</option>
            @for (node of options()[i]; track node.id) {
              <option [value]="node.id">
                {{ node.name }} {{ node.yearFrom || '' }}{{ node.yearTo ? '–' + node.yearTo : '' }}
              </option>
            }
          </select></label
        >
      }
      <label
        >Año opcional<input
          #year
          type="number"
          [min]="min()"
          [max]="max()"
          placeholder="Año"
          (input)="yearValue.set(year.value)"
      /></label>
    </div>
    @if (info()) {
      <p role="status">{{ info() }}</p>
    }
    @if (failed()) {
      <button class="plain" (click)="load(selected().length)">Reintentar</button>
    }
    @if (!valid()) {
      <p role="alert">Elige un año entre {{ min() }} y {{ max() }}.</p>
    }
    <button
      class="action"
      [disabled]="selected().length !== 4 || !valid() || q.loading()"
      (click)="save()"
    >
      Guardar mi moto
    </button>`,
  styles: `
    .options {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
      gap: 1rem;
      margin: 1rem 0;
    }
    p {
      margin-block: 0.8rem;
    }
  `,
})
export class BikePicker {
  readonly q = inject(Quote);
  readonly picked = output<boolean>();
  private api = inject(StoreApi);
  readonly labels = ['Marca', 'Modelo', 'Generación', 'Variante'];
  readonly selected = signal<BikeNode[]>([]);
  readonly options = signal<BikeNode[][]>([]);
  readonly info = signal('');
  readonly failed = signal(false);
  readonly yearValue = signal('');
  private sub?: Subscription;
  constructor() {
    this.load(0);
    inject(DestroyRef).onDestroy(() => this.sub?.unsubscribe());
  }
  min() {
    return Math.max(1885, ...this.selected().map((x) => x.yearFrom ?? 1885));
  }
  max() {
    return Math.min(2100, ...this.selected().map((x) => x.yearTo ?? 2100));
  }
  valid() {
    const y = this.yearValue();
    return !y || (Number.isInteger(+y) && +y >= this.min() && +y <= this.max());
  }
  load(i: number) {
    this.sub?.unsubscribe();
    this.info.set('Cargando opciones…');
    this.failed.set(false);
    const params: Params = i
      ? { [['', 'brandId', 'modelId', 'generationId'][i]]: this.selected()[i - 1].id }
      : {};
    const fetch = (page: number) =>
      this.api.bikes(levels[i], { ...params, limit: '100', page: String(page) });
    this.sub = fetch(1)
      .pipe(
        expand((r) => (r.pagination.hasNextPage ? fetch(r.pagination.page + 1) : EMPTY)),
        reduce((acc, r) => acc.concat(r.data), [] as BikeNode[]),
      )
      .subscribe({
        next: (rows) => {
          this.options.update((o) => [...o.slice(0, i), rows]);
          this.info.set(rows.length ? '' : 'No hay opciones publicadas en este nivel.');
        },
        error: (e) => {
          this.failed.set(true);
          this.info.set(errorText(e));
        },
      });
  }
  choose(i: number, e: Event) {
    this.sub?.unsubscribe();
    this.failed.set(false);
    this.info.set('');
    const node = this.options()[i].find((n) => n.id === (e.target as HTMLSelectElement).value);
    this.options.update((o) => o.slice(0, i + 1));
    this.selected.update((s) => [...s.slice(0, i), ...(node ? [node] : [])]);
    if (node && i < 3) this.load(i + 1);
  }
  save() {
    this.q.select({ nodes: this.selected(), year: this.yearValue() });
    this.picked.emit(true);
  }
}
