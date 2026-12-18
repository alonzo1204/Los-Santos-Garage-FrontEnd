import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { expect, it } from 'vitest';
import { ButtonComponent } from './button';
import { InputComponent } from './input';

@Component({
  imports: [ButtonComponent, InputComponent, ReactiveFormsModule],
  template: ` <form [formGroup]="form" (ngSubmit)="submits = submits + 1">
      <lsg-input
        fieldId="name"
        label="Nombre"
        formControlName="name"
        [required]="true"
        [error]="name.touched && name.invalid ? 'Obligatorio' : ''"
        help="Ayuda"
      />
      <button lsgButton>Acción</button>
      <button lsgButton type="submit" [loading]="busy" [disabled]="blocked">Enviar</button>
      <button lsgButton type="reset">Reiniciar</button>
    </form>
    <lsg-input
      type="email"
      label="Correo"
      fieldId="email"
      [formControl]="email"
      (valueChange)="edited = edited + 1"
    />`,
})
class FormFixture {
  readonly name = new FormControl('Inés', { nonNullable: true, validators: Validators.required });
  readonly form = new FormGroup({ name: this.name });
  readonly email = new FormControl<string | null>('a@b.test');
  submits = 0;
  edited = 0;
  busy = false;
  blocked = false;
}
function setup() {
  const fixture = TestBed.createComponent(FormFixture);
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const [name, email] = root.querySelectorAll('input');
  const [action, submit, reset] = root.querySelectorAll('button');
  return { fixture, host: fixture.componentInstance, name, email, action, submit, reset };
}
it('FormControl actualiza la vista sin devolver cambios al modelo', () => {
  const { host, fixture, email } = setup();
  expect(email.type).toBe('email');
  expect(email.value).toBe('a@b.test');
  host.email.setValue('x@y.test');
  fixture.detectChanges();
  expect(email.value).toBe('x@y.test');
  expect(host.email.pristine).toBe(true);
  host.email.reset();
  fixture.detectChanges();
  expect(email.value).toBe('');
  expect(host.edited).toBe(0);
});
it('formControlName distingue dirty de touched y asocia el mensaje required', () => {
  const { host, name, fixture } = setup();
  expect(name.value).toBe('Inés');
  name.value = '';
  name.dispatchEvent(new Event('input'));
  expect(host.name.dirty).toBe(true);
  expect(host.name.untouched).toBe(true);
  expect(host.name.hasError('required')).toBe(true);
  name.dispatchEvent(new Event('blur'));
  fixture.detectChanges();
  expect(host.name.touched).toBe(true);
  expect(name.getAttribute('aria-invalid')).toBe('true');
  expect(
    name.ownerDocument.getElementById(name.getAttribute('aria-describedby')!)?.textContent?.trim(),
  ).toBe('Obligatorio');
});
it('deshabilita y habilita desde Forms', () => {
  const { host, fixture, email } = setup();
  host.email.disable();
  fixture.detectChanges();
  expect(email.disabled).toBe(true);
  host.email.enable();
  fixture.detectChanges();
  expect(email.disabled).toBe(false);
});
it('solo submit envía y loading bloquea la repetición', () => {
  const { host, fixture, action, submit } = setup();
  action.click();
  expect(host.submits).toBe(0);
  submit.click();
  expect(host.submits).toBe(1);
  host.busy = true;
  fixture.detectChanges();
  expect(submit.disabled).toBe(true);
  expect(submit.getAttribute('aria-busy')).toBe('true');
  submit.click();
  host.busy = false;
  host.blocked = true;
  fixture.detectChanges();
  submit.click();
  expect(host.submits).toBe(1);
});
it('reset nativo recupera el estado inicial', () => {
  const { host, fixture, name, reset } = setup();
  name.value = 'Cambio';
  name.dispatchEvent(new Event('input'));
  name.dispatchEvent(new Event('blur'));
  reset.click();
  fixture.detectChanges();
  expect(host.name.value).toBe('Inés');
  expect(name.value).toBe('Inés');
  expect(host.name.pristine).toBe(true);
  expect(host.name.untouched).toBe(true);
  expect(host.submits).toBe(0);
});
