import { Component, inject, ElementRef, viewChild, AfterViewInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Quote } from '../quote';
@Component({
  selector: 'lsg-mini',
  imports: [RouterLink],
  template: `<dialog
    #box
    aria-label="Resumen de cotización"
    (close)="q.mini.set(false)"
    (cancel)="q.mini.set(false)"
  >
    <button class="plain" (click)="box.close()">Cerrar ×</button>
    <h2>Mi cotización</h2>
    <p role="status">{{ q.notice() }}</p>
    @for (line of q.lines(); track line.id) {
      <p>{{ line.qty }} × {{ line.product?.title || line.slug }}</p>
    } @empty {
      <p>Tu cotización está vacía.</p>
    }
    @if (q.total()) {
      <p>Subtotal referencial · {{ q.total() }}</p>
    }
    <a class="action" routerLink="/cotizacion" (click)="box.close()">Revisar cotización →</a>
  </dialog>`,
  styles: 'p,h2{margin-block:1rem}',
})
export class Mini implements AfterViewInit {
  readonly q = inject(Quote);
  readonly box = viewChild.required<ElementRef<HTMLDialogElement>>('box');
  ngAfterViewInit() {
    this.box().nativeElement.showModal();
  }
}
