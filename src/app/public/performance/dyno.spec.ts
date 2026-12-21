import { it, expect } from 'vitest';
import { peak, difference, samples, Run } from './dyno';
import { inquiryText } from '../workshop/inquiry';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { StoreApi } from '../store-api';
const a: Run = {
  name: 'A',
  date: '2026-01-01',
  location: 'rueda',
  configuration: 'QA',
  protocol: 'QA',
  conditions: 'QA',
  correction: 'QA',
  powerUnit: 'kW',
  torqueUnit: 'Nm',
  points: [
    { rpm: 2000, power: 10.5 },
    { rpm: 1000, power: 0, torque: 16 },
  ],
};
it('ordena las muestras y calcula diferencias de picos sin interpolar', () => {
  expect(samples(a, 'power')[0].value).toBe(0);
  expect(peak(a, 'torque')).toBe(16);
  expect(difference(a, { ...a, points: [{ rpm: 2200, power: 12.1 }] }, 'power')).toBe(1.6);
});
it('omite picos y diferencias si falta la magnitud', () => {
  const b = {
    ...a,
    points: [
      { rpm: 0, power: 20 },
      { rpm: 2500, power: NaN },
      { rpm: 3000, torque: 11 },
    ],
  };
  expect(peak(b, 'power')).toBeUndefined();
  expect(difference(a, b, 'power')).toBeUndefined();
});
it('separa puntos de medición, unidades y condiciones', () => {
  for (const patch of [
    { location: 'cigüeñal' as const },
    { powerUnit: 'hp' as const },
    { protocol: '' },
    { correction: undefined },
    { conditions: 'otras' },
  ])
    expect(difference(a, { ...a, ...patch }, 'power')).toBeUndefined();
});
it('redacta una preferencia sin confirmar una reserva', () => {
  const text = inquiryText('ECU', 'Moto QA', { 'Fecha preferida': '2027-05-12', Nombre: ' ' });
  expect(text).toContain('Moto QA');
  expect(text).toContain('Fecha preferida');
  expect(text).not.toContain('Nombre');
});
it('cancela búsquedas obsoletas y mantiene la página remota', () => {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting(), StoreApi],
  });
  const api = TestBed.inject(StoreApi),
    http = TestBed.inject(HttpTestingController);
  const sub = api.bikes('brands', { search: 'anterior' }).subscribe();
  const stale = http.expectOne((r) => r.params.get('search') === 'anterior');
  sub.unsubscribe();
  expect(stale.cancelled).toBe(true);
  api
    .bikes('brands', { page: '2', limit: '30', search: 'qa' })
    .subscribe((r) => expect(r.pagination.total).toBe(18000));
  http
    .expectOne(
      (r) =>
        r.params.get('page') === '2' &&
        r.params.get('limit') === '30' &&
        r.params.get('search') === 'qa',
    )
    .flush({ success: true, data: [], pagination: { total: 18000 } });
  http.verify();
});
