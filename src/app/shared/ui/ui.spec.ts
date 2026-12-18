import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { it, expect, beforeEach } from 'vitest';
import { ButtonComponent } from './button';
import { InputComponent } from './input';
import { BadgeComponent } from './badge';
import { AlertComponent } from './alert';
import { CardComponent } from './card';
import { SpinnerComponent } from './spinner';
import { SkeletonComponent } from './skeleton';
@Component({
  imports: [
    ButtonComponent,
    InputComponent,
    BadgeComponent,
    AlertComponent,
    CardComponent,
    SpinnerComponent,
    SkeletonComponent,
  ],
  template: ` <lsg-card [elevated]="true">
    <button lsgButton variant="danger" size="lg" (click)="clicks = clicks + 1">Eliminar</button>
    <button lsgButton disabled (click)="clicks = clicks + 1">Inactivo</button>
    <lsg-input
      fieldId="name"
      label="Nombre"
      help="Ayuda"
      [required]="true"
      [error]="error"
      [(value)]="name"
    />
    <lsg-badge tone="success">Listo</lsg-badge>
    <lsg-spinner label="En proceso" size="sm" />
    <lsg-skeleton shape="circle" />
    <lsg-alert title="Error" tone="error" announce="alert">Reintenta</lsg-alert>
  </lsg-card>`,
})
class Fixture {
  clicks = 0;
  name = '';
  error = '';
}
function setup() {
  const fixture = TestBed.createComponent(Fixture);
  fixture.detectChanges();
  return { fixture, root: fixture.nativeElement as HTMLElement, host: fixture.componentInstance };
}
let view: ReturnType<typeof setup>;
beforeEach(() => {
  view = setup();
});
it('Button conserva semántica y no activa disabled', () => {
  const [button, disabled] = view.root.querySelectorAll('button');
  expect(button.type).toBe('button');
  expect(button.dataset['variant']).toBe('danger');
  expect(button.dataset['size']).toBe('lg');
  button.click();
  disabled.click();
  expect(view.host.clicks).toBe(1);
});
it('Input asocia ayuda, valor y error con la etiqueta', () => {
  const input = view.root.querySelector('input')!;
  expect(input.labels?.[0].textContent).toContain('Nombre');
  expect(input.required).toBe(true);
  expect(input.getAttribute('aria-describedby')).toBe('name-hint');
  expect(view.root.querySelector('#name-hint')?.textContent).toBe('Ayuda');
  input.value = 'Ñ';
  input.dispatchEvent(new Event('input'));
  expect(view.host.name).toBe('Ñ');
  view.host.error = 'Incompleto';
  view.fixture.detectChanges();
  expect(input.getAttribute('aria-invalid')).toBe('true');
  expect(view.root.querySelector('#name-hint')?.textContent).toBe('Incompleto');
});
it('Badge muestra texto y tono', () =>
  expect(view.root.querySelector('lsg-badge[data-tone=success]')?.textContent).toBe('Listo'));
it('Card proyecta contenido', () =>
  expect(view.root.querySelector('lsg-card[data-elevated=true] button')?.textContent).toBe(
    'Eliminar',
  ));
it('Spinner anuncia su etiqueta', () =>
  expect(view.root.querySelector('[role=status]')?.textContent).toBe('En proceso'));
it('Skeleton decorativo se oculta', () =>
  expect(
    view.root.querySelector('lsg-skeleton[data-shape=circle]')?.getAttribute('aria-hidden'),
  ).toBe('true'));
it('Alert urgente conserva su mensaje', () =>
  expect(view.root.querySelector('[role=alert][data-tone=error]')?.textContent).toContain(
    'Reintenta',
  ));
