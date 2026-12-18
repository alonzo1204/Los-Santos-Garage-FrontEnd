import {
  afterRenderEffect,
  Component,
  ElementRef,
  forwardRef,
  input,
  Input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'lsg-input',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => InputComponent), multi: true },
  ],
  template: `<label [for]="fieldId()"
      >{{ label() }}
      @if (required()) {
        <span aria-hidden="true">*</span>
      }
    </label>
    <input
      [id]="fieldId()"
      [value]="text()"
      [type]="type()"
      (input)="edit(field.value)"
      (blur)="onTouched()"
      #field
      [disabled]="controlDisabled() ?? disabled()"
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
      align-content: start;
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
export class InputComponent implements ControlValueAccessor {
  readonly type = input<'text' | 'email' | 'password' | 'search' | 'tel'>('text');
  protected readonly controlDisabled = signal<boolean | null>(null);
  protected onTouched: () => void = () => {};
  private onChange: (value: string) => void = () => {};
  writeValue(value: string | null): void {
    this.text.set(value ?? '');
  }
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.controlDisabled.set(disabled);
  }
  protected edit(value: string): void {
    this.text.set(value);
    this.valueChange.emit(value);
    this.onChange(value);
  }
  readonly fieldId = input.required<string>();
  readonly label = input.required<string>();
  readonly placeholder = input('');
  readonly help = input('');
  readonly error = input('');
  readonly required = input(false);
  readonly disabled = input(false);
  protected readonly text = signal('', { equal: () => false });
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  constructor() {
    // Native reset clears the DOM after Forms writes the model, even for an unchanged value.
    afterRenderEffect(() => {
      const field = this.field().nativeElement;
      const value = this.text();
      if (field.value !== value) field.value = value;
    });
  }
  @Input() set value(value: string) {
    this.writeValue(value);
  }
  readonly valueChange = output<string>();
}
