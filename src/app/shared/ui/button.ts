import { Component, input } from '@angular/core';
import type { Size } from './types';
@Component({
  selector: 'button[lsgButton]',
  template: `<ng-content />`,
  styles: `
    :host {
      display: inline-flex;
      justify-content: center;
      align-items: center;
      gap: calc(2 * var(--spacing));
      min-height: var(--control);
      padding: 0.625rem 1.25rem;
      font-size: 0.9375rem;
      font-weight: var(--font-weight-semibold);
      border-radius: var(--radius-md);
      background: var(--primary);
      color: var(--on-action);
      border: 1px solid transparent;
      transition: filter var(--duration) var(--ease);
    }
    :host([data-size='sm']) {
      padding: 0.5rem 0.875rem;
      min-height: 2.75rem;
      font-size: 0.875rem;
    }
    :host([data-size='lg']) {
      padding: 0.875rem 1.75rem;
      font-size: 1.0625rem;
    }
    :host([data-variant='secondary']) {
      background: var(--secondary);
    }
    :host([data-variant='danger']) {
      background: var(--danger);
    }
    :host([data-variant='outline']),
    :host([data-variant='ghost']) {
      background: var(--surface);
      color: var(--ink);
    }
    :host([data-variant='outline']) {
      border-color: var(--border);
    }
    :host(:enabled:hover) {
      filter: brightness(var(--hover));
    }
    :host(:enabled:active) {
      filter: brightness(var(--active));
    }
    :host(:disabled) {
      background: var(--disabled);
      color: var(--disabled-text);
      border-color: transparent;
    }
  `,
  host: { type: 'button', '[attr.data-variant]': 'variant()', '[attr.data-size]': 'size()' },
})
export class ButtonComponent {
  readonly variant = input<'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'>('primary');
  readonly size = input<Size>('md');
}
