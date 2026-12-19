import { Component } from '@angular/core';
import { BadgeComponent } from '../../../shared/ui/badge';
@Component({
  imports: [BadgeComponent],
  template: ` <div class="hero">
    <div class="copy">
      <p class="eyebrow">Taller de motocicletas</p>
      <h1>Los Santos <span>Garage</span></h1>
      <p class="detail">Mecánica multimarca, repuestos y accesorios para tu moto.</p>
      <lsg-badge>Portal en construcción</lsg-badge>
    </div>
    <div class="art" aria-hidden="true">
      <img src="/art/motorcycle.svg" width="700" height="480" alt="" fetchpriority="high" />
    </div>
  </div>`,
  styleUrl: './home-page.css',
})
export class HomePage {}
