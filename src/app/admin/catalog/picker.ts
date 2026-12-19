import { Component, inject, input, signal, computed, effect } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { timer, switchMap } from 'rxjs';
import { CatalogApi, Row } from './api';
import { Field, hierarchy } from './fields';
import { problem, Page } from '../../core/api/config';
import { Session } from '../../core/auth/session';
@Component({
  selector: 'lsg-options',
  imports: [ReactiveFormsModule],
  template: ` <label
      >Buscar · {{ field().label
      }}<input type="search" maxlength="100" [value]="search()" (input)="find($event)"
    /></label>
    <label
      >{{ field().label }}{{ field().required ? ' *' : '' }}
      <select [formControl]="control()">
        <option value="">Seleccionar</option>
        @if (root()) {
          <option value="root">Solo raíces</option>
        }
        @if (control().value && control().value !== 'root' && !present()) {
          <option [value]="control().value">{{ control().value }}</option>
        }
        @for (row of results()?.data; track row.id) {
          @if (row.id !== exclude()) {
            <option [value]="row.id">
              {{ row.sku || row.motorcycleModel?.name || row.generation?.name }} {{ row.name }}
              {{ row.yearFrom }}
            </option>
          }
        }
      </select></label
    >
    @if (error()) {
      <small role="alert">{{ error() }}</small><button
        type="button"
        (click)="retry.update(increment)"
      >
        Reintentar
      </button>
    } @else if (results(); as r) {
      @if (!r.data.length) {
        <small>Sin coincidencias</small>
      }
      @if (r.pagination.totalPages > 1) {
        <div class="row">
          <button type="button" [disabled]="page() === 1" (click)="page.set(page() - 1)">
            Anterior</button
          >{{ page() }} / {{ r.pagination.totalPages
          }}<button
            type="button"
            [disabled]="!r.pagination.hasNextPage"
            (click)="page.set(page() + 1)"
          >
            Siguiente
          </button>
        </div>
      }
    } @else {
      <small>Cargando opciones…</small>
    }`,
  styles:
    ':host{display:grid;gap:.6rem;min-width:0;grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));align-items:end}:host>small,:host>div{grid-column:1/-1}',
})
export class Options {
  readonly field = input.required<Field>();
  readonly control = input.required<FormControl<string>>();
  readonly parent = input('');
  readonly active = input(true);
  readonly exclude = input('');
  readonly root = input(false);
  readonly api = inject(CatalogApi);
  readonly search = signal('');
  readonly page = signal(1);
  readonly results = signal<Page<Row> | null>(null);
  readonly error = signal('');
  readonly retry = signal(0);
  readonly increment = (n: number) => n + 1;
  present() {
    return this.results()?.data.some((row) => row.id === this.control().value);
  }
  find(e: Event) {
    this.search.set((e.target as HTMLInputElement).value);
    this.page.set(1);
  }
  constructor() {
    effect((cleanup) => {
      this.retry();
      const key = this.field().lookup!,
        parent = this.parent(),
        search = this.search().trim();
      const params = {
        page: this.page(),
        limit: 20,
        ...(this.active() ? { isActive: 'true' } : {}),
        ...(search ? { search } : {}),
        ...(parent ? { [parent.split(':')[0]]: parent.split(':')[1] } : {}),
      };
      this.results.set(null);
      this.error.set('');
      const sub = timer(search ? 280 : 0)
        .pipe(switchMap(() => this.api.list(key, params)))
        .subscribe({ next: (p) => this.results.set(p), error: (e) => this.error.set(problem(e)) });
      cleanup(() => sub.unsubscribe());
    });
  }
}
@Component({
  selector: 'lsg-picker',
  imports: [ReactiveFormsModule, Options],
  template: ` @if (!canRead()) {
      <label>{{ field().label }} (UUID)<input [formControl]="control()" /></label>
    } @else if (depth() > 0) {
      @for (step of steps(); track step.identity) {
        <lsg-options
          [field]="step.field"
          [control]="step.control"
          [parent]="step.parent"
          [active]="active()"
        />
      }
    } @else {
      <lsg-options
        [field]="field()"
        [control]="control()"
        [active]="active()"
        [exclude]="exclude()"
        [root]="!active() && field().key === 'parentId'"
      />
    }`,
  styles: ':host{display:grid;gap:.75rem;min-width:0}',
})
export class Picker {
  readonly field = input.required<Field>();
  readonly control = input.required<FormControl<string>>();
  readonly active = input(true);
  readonly exclude = input('');
  readonly session = inject(Session);
  readonly canRead = computed(() =>
    this.session.has(
      this.field().lookup === 'categories'
        ? 'categories.read'
        : ['products', 'brands'].includes(this.field().lookup!)
          ? 'products.read'
          : 'motorcycles.read',
    ),
  );
  readonly depth = computed(() =>
    !this.active() && this.field().lookup !== 'variants'
      ? -1
      : hierarchy.findIndex((f) => f.lookup === this.field().lookup),
  );
  private readonly parents = hierarchy.map(() => new FormControl('', { nonNullable: true }));
  private readonly revision = signal(0);
  readonly steps = computed(() => {
    this.revision();
    const steps = [];
    let parent = '';
    for (let i = 0; i <= this.depth(); i++) {
      const field = hierarchy[i],
        control = i === this.depth() ? this.control() : this.parents[i];
      steps.push({ field, control, parent, identity: i + parent });
      if (!control.value) break;
      parent = field.key + ':' + control.value;
    }
    return steps;
  });
  constructor() {
    this.parents.forEach((c, i) =>
      c.valueChanges.subscribe(() => {
        this.parents.slice(i + 1).forEach((next) => next.reset('', { emitEvent: false }));
        this.control().setValue('');
        this.control().markAsDirty();
        this.revision.update((n) => n + 1);
      }),
    );
  }
}
