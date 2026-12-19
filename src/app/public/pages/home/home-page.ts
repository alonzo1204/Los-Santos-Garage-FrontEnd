import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { Quote, bikeParams } from '../../quote';
import { ProductCard } from '../../card';
@Component({
  imports: [RouterLink, ProductCard],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  readonly q = inject(Quote);
  readonly api = this.q.api;
  readonly params = bikeParams;
  readonly featured = toSignal(
    this.api.list({ limit: '4' }, true).pipe(catchError(() => of(null))),
  );
  readonly categories = toSignal(this.api.refs('categories', false).pipe(catchError(() => of([]))));
  readonly brands = toSignal(this.api.refs('brands', false).pipe(catchError(() => of([]))));
  readonly pillars = [
    ['Garage', 'Mecánica y atención especializada para motos multimarca.'],
    ['Store', 'Repuestos y accesorios. Consulta precio, disponibilidad y opciones de instalación.'],
    ['Performance', 'Asesoría en performance y reprogramación ECU.'],
  ];
}
