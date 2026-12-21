import {
  Component,
  inject,
  input,
  output,
  signal,
  viewChild,
  ElementRef,
  OnInit,
  AfterViewInit,
  DestroyRef,
} from '@angular/core';
import { FormControl, FormRecord, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { problem } from '../../core/api/config';
import { Session } from '../../core/auth/session';
import { CatalogApi, Fields, Row, validId } from './api';
import { Entry } from '../navigation';
import { Field, definitions, labels, validValue, safeImage } from './fields';
import { Picker } from './picker';
@Component({
  selector: 'lsg-editor',
  imports: [ReactiveFormsModule, Picker],
  templateUrl: './editor.html',
  styles: `
    .fields {
      margin-block: 1rem;
    }
    .wide,
    h3,
    lsg-picker {
      grid-column: 1/-1;
    }
    h3 {
      font-weight: 700;
      padding-top: 1rem;
      border-top: 1px solid var(--line);
    }
    form {
      scroll-padding-bottom: 5rem;
    }
    input,
    textarea,
    select {
      scroll-margin-block: 4rem 6rem;
    }
    footer {
      position: sticky;
      bottom: -1.5rem;
      background: white;
      border-top: 1px solid var(--line);
      padding-block: 1rem;
      justify-content: flex-end;
    }
    img {
      max-height: 10rem;
    }
    .invalid {
      color: var(--error);
    }
    .ng-invalid.ng-touched {
      border-color: var(--error);
    }
  `,
})
export class Editor implements OnInit, AfterViewInit {
  readonly entry = input.required<Entry>();
  readonly initial = input.required<Row | null>();
  readonly parent = input('');
  readonly universal = input(false);
  readonly saved = output<Row>();
  readonly closed = output<void>();
  readonly modal = viewChild.required<ElementRef<HTMLDialogElement>>('modal');
  readonly session = inject(Session);
  private api = inject(CatalogApi);
  private destroy = inject(DestroyRef);
  readonly form = new FormRecord<FormControl<string>>({});
  readonly busy = signal(false);
  readonly issue = signal('');
  readonly labels = labels;
  readonly safeImage = safeImage;
  fields: Field[] = [];
  ngOnInit() {
    const key = this.entry().key,
      row = this.initial();
    this.fields = definitions[key].filter(
      (f) =>
        !(row && f.fixed) &&
        !(
          key === 'images' &&
          (row?.storagePath?.startsWith('lsg-managed/') || row?.url?.startsWith('/api/')) &&
          ['storagePath', 'url'].includes(f.key)
        ) &&
        !(f.key === 'productId' && this.parent()) &&
        !(key === 'images' && f.key === 'isPrimary' && !this.session.has('products.update')) &&
        (!this.universal() || f.key === 'notes'),
    );
    if (!row && !['attributes', 'identifiers', 'listings'].includes(key))
      this.fields.push({ key: 'isActive', label: 'Activo', kind: 'flag' });
    for (const f of this.fields) {
      const val = row?.[f.key];
      const value = val == null ? '' : f.kind === 'json' ? JSON.stringify(val) : String(val);
      this.form.addControl(
        f.key,
        new FormControl(value, {
          nonNullable: true,
          validators: (c) =>
            validValue(f, c.value) && (!f.lookup || !c.value || validId(c.value))
              ? null
              : { format: true },
        }),
      );
    }
  }
  ngAfterViewInit() {
    const dialog = this.modal().nativeElement;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('h2')?.focus();
    dialog.scrollTop = 0;
  }
  leave() {
    return (
      !this.session.user() ||
      (!this.busy() && (!this.form.dirty || window.confirm('¿Descartar los cambios sin guardar?')))
    );
  }
  cancel() {
    if (this.leave()) {
      this.modal().nativeElement.close();
      this.closed.emit();
    }
  }
  submit() {
    if (this.busy()) return;
    if (!this.session.has(this.initial() ? this.entry().update : this.entry().create)) {
      this.issue.set('No tienes permiso para guardar.');
      return;
    }
    this.form.markAllAsTouched();
    this.issue.set('');
    if (this.form.invalid) {
      this.issue.set('Revisa los campos marcados.');
      this.modal()
        .nativeElement.querySelector<HTMLElement>(
          'input.ng-invalid,textarea.ng-invalid,select.ng-invalid',
        )
        ?.focus();
      return;
    }
    const raw = this.form.getRawValue();
    if (raw['yearTo'] && Number(raw['yearTo']) < Number(raw['yearFrom'])) {
      this.issue.set('El año final debe ser igual o posterior al inicial.');
      return;
    }
    const body: Partial<Fields> = {};
    for (const f of this.fields) {
      const c = this.form.controls[f.key],
        v = c.value.trim();
      if (this.initial() && !c.dirty) continue;
      if (
        !v &&
        (!this.initial() ||
          (f.key !== 'hasAbs' &&
            (f.kind === 'flag' ||
              f.choices ||
              ['market', 'specifications', 'sortOrder'].includes(f.key))))
      )
        continue;
      Object.assign(body, {
        [f.key]: !v
          ? null
          : f.kind === 'integer'
            ? Number(v)
            : f.kind === 'flag'
              ? v === 'true'
              : f.kind === 'json'
                ? JSON.parse(v)
                : v,
      });
    }
    if (this.entry().key === 'listings') {
      if (this.parent() && !this.initial()) body.productId = this.parent();
      if (raw['priceOnRequest'] === 'true') {
        body.regularPrice = null;
        body.salePrice = null;
      }
    }
    if (!Object.keys(body).length) {
      this.issue.set('No hay cambios para guardar.');
      return;
    }
    this.busy.set(true);
    this.api
      .save(this.entry().key, this.parent(), this.initial()?.id, body)
      .pipe(
        takeUntilDestroyed(this.destroy),
        finalize(() => this.busy.set(false)),
      )
      .subscribe({
        next: (r) => {
          this.form.markAsPristine();
          this.modal().nativeElement.close();
          this.saved.emit(r);
        },
        error: (e) => this.issue.set(problem(e)),
      });
  }
}
