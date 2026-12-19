import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { vi, expect, it } from 'vitest';
import { Session } from '../../core/auth/session';
import { Editor } from './editor';
import { CatalogApi } from './api';
import { listings, sections } from '../navigation';
import { safeImage } from './fields';
import { LoginPage } from '../login/login';
function setup() {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      Session,
      CatalogApi,
    ],
  });
}
it('no envía un acceso inválido', () => {
  setup();
  const fixture = TestBed.createComponent(LoginPage);
  fixture.detectChanges();
  fixture.componentInstance.submit();
  fixture.detectChanges();
  expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
  TestBed.inject(HttpTestingController).verify();
});
it('descarta direcciones de imagen con credenciales o tokens', () => {
  for (const url of [
    'http://example.invalid',
    'https://u@example.invalid',
    'javascript:void(0)',
    'https://example.invalid/a?token=x',
    'https://example.invalid/#x',
  ])
    expect(safeImage(url)).toBe(false);
  expect(safeImage('https://example.invalid/a?alt=media')).toBe(true);
});
it.each([listings, sections[4]])(
  'omite campos fijos de $key y conserva el formulario en conflicto',
  (entry) => {
    setup();
    const fixture = TestBed.createComponent(Editor);
    const id = '12345678-1111-4222-8111-123456789012';
    fixture.componentRef.setInput('entry', entry);
    fixture.componentRef.setInput('parent', id);
    fixture.componentRef.setInput('initial', {
      id,
      productId: id,
      variantId: id,
      title: 'A',
      yearFrom: 2020,
    });
    const modal = fixture.nativeElement.querySelector('dialog');
    modal.showModal = vi.fn();
    fixture.detectChanges();
    const editor = fixture.componentInstance;
    vi.spyOn(editor.session, 'has').mockReturnValue(true);
    expect(editor.form.controls['variantId']).toBeUndefined();
    expect(editor.form.controls['productId']).toBeUndefined();
    const key = entry === listings ? 'title' : 'notes',
      c = editor.form.controls[key];
    c.setValue('Cambio');
    c.markAsDirty();
    editor.submit();
    editor.submit();
    const http = TestBed.inject(HttpTestingController);
    const request = http.expectOne((r) => r.method === 'PATCH');
    expect(request.request.body).toEqual({ [key]: 'Cambio' });
    request.flush({ message: 'Conflicto' }, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();
    expect(editor.issue()).toBe('Conflicto');
    expect(c.value).toBe('Cambio');
    http.verify();
  },
);
