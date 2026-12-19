import { Component, signal, DestroyRef, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonComponent } from '../shared/ui/button';
import { InputComponent } from '../shared/ui/input';
import { BadgeComponent } from '../shared/ui/badge';
import { AlertComponent } from '../shared/ui/alert';
import { CardComponent } from '../shared/ui/card';
import { SpinnerComponent } from '../shared/ui/spinner';
import { SkeletonComponent } from '../shared/ui/skeleton';
@Component({
  selector: 'app-showcase',
  imports: [
    ReactiveFormsModule,
    ButtonComponent,
    InputComponent,
    BadgeComponent,
    AlertComponent,
    CardComponent,
    SpinnerComponent,
    SkeletonComponent,
  ],
  templateUrl: './showcase.html',
  styleUrl: './showcase.css',
  host: { role: 'main', '[attr.data-theme]': 'theme()' },
})
export class Showcase {
  readonly theme = signal<'public' | 'admin'>('public');
  readonly selected = signal('');
  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)],
    }),
    reference: new FormControl('A–', {
      nonNullable: true,
      validators: Validators.pattern(/^[A-Z0-9]+$/),
    }),
    locked: new FormControl({ value: 'Desactivado', disabled: true }, { nonNullable: true }),
  });
  readonly controls = this.form.controls;
  readonly pending = signal(false);
  readonly message = signal('');
  private timer?: ReturnType<typeof setTimeout>;
  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }
  submit(): void {
    if (this.pending()) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.message.set('Revisa los campos indicados.');
      return;
    }
    this.pending.set(true);
    this.message.set('Procesando la demostración…');
    this.timer = setTimeout(() => {
      this.pending.set(false);
      this.message.set('Validación correcta. No se enviaron datos.');
    }, 1200);
  }
  readonly palette = [
    ['Racing Red', 'racing'],
    ['Carbon Black', 'carbon'],
    ['Graphite', 'graphite'],
    ['Titanium', 'titanium'],
    ['Pure White', 'paper'],
  ].map(([name, key]) => ({
    name,
    hex: getComputedStyle(document.documentElement)
      .getPropertyValue('--color-' + key)
      .trim()
      .toUpperCase(),
  }));
  readonly actions = ['primary', 'secondary', 'outline', 'ghost', 'danger'] as const;
  readonly sizes = ['sm', 'md', 'lg'] as const;
  readonly tones = ['success', 'info', 'warning', 'error'] as const;
  readonly labels = {
    success: 'Correcto',
    info: 'Información',
    warning: 'Atención',
    error: 'Error',
  };
}
