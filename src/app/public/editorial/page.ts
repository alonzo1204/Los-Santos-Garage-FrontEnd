import { Inquiry } from '../workshop/inquiry';
import { Component, inject, signal, computed, RESPONSE_INIT } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BUSINESS, entries, sections, Section } from '../commerce';
import { Story, Stories, Questions } from './story';
import { mediaUrl } from '../../core/media';
import { API_BASE } from '../../core/api/config';
import { whatsapp } from '../quote';
@Component({
  imports: [Inquiry, RouterLink, Story, Stories, Questions],
  templateUrl: './page.html',
  styleUrl: './page.css',
})
export class CommercialPage {
  private route = inject(ActivatedRoute);
  readonly key = this.route.snapshot.url[0].path as Section;
  readonly meta = sections[this.key];
  readonly info = inject(BUSINESS);
  private base = inject(API_BASE);
  readonly image = (url: string) => mediaUrl(url, this.base);
  readonly filter = signal('');
  readonly search = signal('');
  readonly message = signal('');
  readonly chat = computed(() =>
    whatsapp(
      this.info.phone,
      'Hola, ' +
        (this.message().trim() || 'quisiera asesoría sobre ' + this.meta[1].toLowerCase() + '.'),
    ),
  );
  readonly items = entries.filter((e) => e.kind === this.key);
  readonly categories = [...new Set(this.items.map((e) => e.category))];
  readonly results = computed(() =>
    this.items.filter(
      (e) =>
        (!this.filter() || this.filter() === e.category) &&
        (e.title + ' ' + e.summary).toLowerCase().includes(this.search().trim().toLowerCase()),
    ),
  );
  readonly params = toSignal(this.route.paramMap, { requireSync: true });
  readonly entry = computed(() => this.items.find((i) => i.slug === this.params().get('slug')));
  constructor() {
    const response = inject(RESPONSE_INIT, { optional: true });
    if (response && this.params().has('slug') && !this.entry()) response.status = 404;
  }
}
