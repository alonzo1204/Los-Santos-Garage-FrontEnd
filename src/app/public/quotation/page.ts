import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { entries } from '../commerce';
import { Quote, available, price, whatsapp, fitLabel, quantity } from '../quote';
@Component({ imports: [RouterLink], templateUrl: './page.html', styleUrl: './page.css' })
export class QuotePage {
  readonly q = inject(Quote);
  readonly available = available;
  readonly price = price;
  readonly fit = fitLabel;
  readonly qty = quantity;
  readonly options = [
    ...entries.filter((e) => e.kind === 'servicios').map((e) => e.title),
    'Consultar instalación',
    'Consultar reprogramación ECU',
    'Consultar prueba en dinamómetro',
  ];
  readonly service = signal('');
  readonly comment = signal('');
  readonly copied = signal('');
  readonly message = computed(() =>
    this.q.message(
      this.q.lines(),
      [this.service() ? 'Servicio bajo consulta · ' + this.service() : '', this.comment()]
        .filter(Boolean)
        .join('\n'),
    ),
  );
  readonly url = computed(() => whatsapp(this.q.phone, this.message()));
  constructor() {
    this.q.checked.set(false);
  }
  async copy() {
    try {
      await navigator.clipboard.writeText(this.message());
      this.copied.set('Consulta copiada.');
    } catch {
      this.copied.set('Selecciona y copia el texto manualmente.');
    }
  }
}
