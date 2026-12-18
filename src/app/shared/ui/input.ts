import { Component, input, model } from '@angular/core';

@Component({
  selector: 'lsg-input',
  template: `<label [for]="fieldId()"
      >{{ label() }}
      @if (required()) {
        <span aria-hidden="true">*</span>
      }
    </label>
    <input
      [id]="fieldId()"
      [value]="value()"
      (input)="value.set(field.value)"
      #field
      [disabled]="disabled()"
      [required]="required()"
      [placeholder]="placeholder()"
      [attr.aria-invalid]="!!error()"
      [attr.aria-describedby]="error() || help() ? fieldId() + '-hint' : null"
    />
    @if (error() || help()) {
      <small aria-live="polite" [id]="fieldId() + '-hint'" [class.invalid]="error()">{{
        error() || help()
      }}</small>
    }`,
  styles: `
    :host {
      display: grid;
      gap: calc(1.5 * var(--spacing));
      min-width: 0;
    }
    label {
      font-weight: var(--font-weight-semibold);
      font-size: 0.875rem;
    }
    input {
      width: 100%;
      min-width: 0;
      min-height: var(--control);
      padding: 0.625rem 0.875rem;
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      background: var(--surface);
    }
    input:disabled {
      background: var(--disabled);
      color: var(--disabled-text);
    }
    small,
    input::placeholder {
      color: var(--muted);
    }
    small {
      font-size: 0.8125rem;
    }
    input[aria-invalid='true'] {
      border-color: var(--error);
    }
    .invalid,
    span {
      color: var(--error);
    }
  `,
})
export class InputComponent {
  readonly fieldId = input.required<string>();
  readonly label = input.required<string>();
  readonly placeholder = input('');
  readonly help = input('');
  readonly error = input('');
  readonly required = input(false);
  readonly disabled = input(false);
  readonly value = model('');
}
