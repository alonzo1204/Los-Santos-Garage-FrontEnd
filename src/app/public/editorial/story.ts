import { DynoChart } from '../performance/chart';
import { Component, inject, input, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { API_BASE } from '../../core/api/config';
import { mediaUrl } from '../../core/media';
import { BUSINESS, entries, Entry, FAQ, Picture, sections } from '../commerce';
import { whatsapp } from '../quote';

@Component({
  selector: 'lsg-faq',
  template: `@for (row of items(); track $index) {
    <details>
      <summary>{{ row.question }}</summary>
      <p>{{ row.answer }}</p>
    </details>
  }`,
  styles:
    'summary{padding-block:1rem;cursor:pointer;font-weight:600;border-top:1px solid var(--line)}p{padding-bottom:1rem}',
})
export class Questions {
  readonly items = input.required<FAQ[]>();
}

@Component({
  selector: 'lsg-stories',
  imports: [RouterLink],
  template: ` <div class="rail">
    @for (row of items(); track row.slug) {
      <article>
        <a [routerLink]="['/', row.kind, row.slug]">
          @if (row.cover && resolve(row.cover)) {
            <img
              [src]="resolve(row.cover)"
              [alt]="row.cover.alt"
              width="600"
              height="400"
              loading="lazy"
              referrerpolicy="no-referrer"
            />
          }
          <small>{{ row.category }} / {{ row.date || sections[row.kind][0] }}</small>
          <h3>{{ row.title }} ↗</h3></a
        >
        <p>{{ row.summary }}</p>
        @if (row.kind === 'servicios' && consult(row); as link) {
          <a [href]="link" rel="noreferrer">Consultar por WhatsApp</a>
        }
      </article>
    }
  </div>`,
  styles: `
    .rail {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
      gap: 2rem;
      margin-block: 2rem;
    }
    article {
      border-top: 3px solid var(--primary);
      padding-top: 1rem;
    }
    img {
      width: 100%;
      aspect-ratio: 1.5;
      object-fit: cover;
      margin-bottom: 1rem;
    }
    a {
      color: inherit;
      text-decoration: none;
    }
    a:hover {
      text-decoration: underline;
    }
    h3 {
      font: 700 2rem var(--font-display);
    }
  `,
})
export class Stories {
  readonly items = input.required<Entry[]>();
  readonly sections = sections;
  private base = inject(API_BASE);
  private business = inject(BUSINESS);
  resolve(pic: Picture) {
    return mediaUrl(pic.url, this.base);
  }
  consult(item: Entry) {
    return whatsapp(this.business.phone, 'Hola, quisiera consultar sobre ' + item.title + '.');
  }
}
@Component({
  selector: 'lsg-story',
  imports: [RouterLink, Questions, Stories, DynoChart],
  templateUrl: './story.html',
  styleUrl: './story.css',
})
export class Story {
  readonly item = input.required<Entry>();
  readonly split = signal(50);
  private base = inject(API_BASE);
  readonly business = inject(BUSINESS);
  readonly sections = sections;
  readonly minutes = computed(() =>
    Math.max(
      1,
      Math.ceil(
        this.item()
          .blocks.map((b) => b.text)
          .join(' ')
          .trim()
          .split(/\s+/).length / 200,
      ),
    ),
  );
  readonly related = computed(() =>
    entries.filter((e) => this.item().related.includes(e.kind + '/' + e.slug)),
  );
  readonly link = computed(() =>
    whatsapp(
      this.business.phone,
      'Hola, me interesa ' + sections[this.item().kind][0] + ' · ' + this.item().title,
    ),
  );
  resolve(pic: Picture) {
    return mediaUrl(pic.url, this.base);
  }
}
