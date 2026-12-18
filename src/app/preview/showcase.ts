import { Component, signal } from '@angular/core';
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
  host: { '[attr.data-theme]': 'theme()' },
})
export class Showcase {
  readonly theme = signal<'public' | 'admin'>('public');
  readonly selected = signal('');
  readonly entry = signal('');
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
