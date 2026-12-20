import { SettingsPreview } from './settings';
import { Component, computed, inject, signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Entry, kinds, sections, Kind } from '../public/commerce';
import { Story } from '../public/editorial/story';
import { safeImage } from '../core/media';
@Component({
  imports: [Story, SettingsPreview],
  template: `
    <button class="mode" (click)="settings.set(!settings())">
      {{ settings() ? 'Volver al editor' : 'Configuración y Home' }}
    </button>
    @if (settings()) {
      <lsg-settings-preview />
    } @else {
      <main>
        <aside>
          <strong>CMS / Vista previa local</strong>
          <p>Borrador de prueba · Sin guardar ni publicar</p>
          <label
            >Sección<select #selector aria-label="Sección" (change)="selectKind(selector.value)">
              @for (k of kinds; track k) {
                <option [value]="k">{{ sections[k][1] }}</option>
              }
            </select></label
          >
          @for (field of fields(); track field[0]) {
            <label
              >{{ field[1]
              }}<textarea
                #fieldInput
                [value]="values()[field[0]] || ''"
                [attr.maxlength]="field[0] === 'text' ? 10000 : 250"
                (input)="update(field[0], fieldInput.value)"
              ></textarea>
            </label>
          }
          @if (!valid()) {
            <p role="alert">
              Completa título y resumen. Usa imágenes HTTPS válidas con texto alternativo.
            </p>
          }
        </aside>
        <section aria-label="Vista previa">
          @if (valid()) {
            <lsg-story [item]="entry()" />
          } @else {
            <h1>Vista previa</h1>
          }
        </section>
      </main>
    }
  `,
  styles: `
    .mode {
      background: var(--primary);
      color: white;
      padding: 0.8rem 1.25rem;
    }
    main {
      display: grid;
      grid-template-columns: minmax(16rem, 22rem) minmax(0, 1fr);
      min-height: 100vh;
    }
    aside {
      padding: 1.25rem;
      background: var(--color-graphite);
      color: white;
    }
    strong {
      font: 700 1.6rem var(--font-display);
    }
    label {
      display: grid;
      gap: 0.25rem;
      margin-top: 0.75rem;
    }
    textarea,
    select {
      background: white;
      color: black;
      padding: 0.6rem;
      width: 100%;
      min-height: 44px;
    }
    section {
      padding: clamp(1rem, 4vw, 4rem);
      min-width: 0;
    }
    @media (max-width: 50rem) {
      main {
        grid-template-columns: 100%;
      }
    }
  `,
})
export class CmsPreview {
  readonly settings = signal(false);
  readonly kinds = kinds;
  readonly sections = sections;
  readonly kind = signal<Kind>('servicios');
  readonly values = signal<Record<string, string>>({});
  readonly fields = computed(() => [
    ['title', 'Título'],
    ['summary', 'Resumen'],
    ['category', 'Categoría'],
    ['heading', 'Encabezado'],
    ['text', 'Texto'],
    ...(this.kind() === 'servicios'
      ? [
          ['scope', 'Alcance'],
          ['benefits', 'Beneficios'],
          ['process', 'Proceso'],
          ['requirements', 'Requisitos'],
          ['question', 'Pregunta'],
          ['answer', 'Respuesta'],
        ]
      : this.kind() === 'proyectos'
        ? [
            ['bike', 'Moto y variante'],
            ['objective', 'Objetivo'],
            ['components', 'Componentes'],
            ['work', 'Trabajo'],
            ['verifiedResults', 'Resultados'],
            ['before', 'Antes HTTPS'],
            ['after', 'Después HTTPS'],
          ]
        : [
            ['author', 'Autor'],
            ['date', 'Fecha'],
          ]),
    ['cover', 'Portada HTTPS'],
    ['photo', 'Galería HTTPS'],
    ['seoTitle', 'Título SEO'],
    ['seoDescription', 'Descripción SEO'],
    ['alt', 'Texto alternativo'],
  ]);
  constructor() {
    inject(Meta).updateTag({ name: 'robots', content: 'noindex' });
  }
  selectKind(value: string) {
    const kind = kinds.find((k) => k === value);
    if (kind) this.kind.set(kind);
  }
  update(key: string, value: string) {
    this.values.update((v) => ({ ...v, [key]: value }));
  }
  readonly valid = computed(() => {
    const v = this.values();
    return (
      !!v['title']?.trim() &&
      !!v['summary']?.trim() &&
      ['cover', 'photo', ...(this.kind() === 'proyectos' ? ['before', 'after'] : [])].every(
        (k) => !v[k] || (safeImage(v[k]) && !!v['alt']?.trim()),
      )
    );
  });
  readonly entry = computed<Entry>(() => {
    const v = this.values(),
      kind = this.kind(),
      pic = (key: string) => ({ url: v[key], alt: v['alt'] });
    return {
      kind,
      title: v['title'],
      summary: v['summary'],
      category: v['category'],
      status: 'draft',
      slug: 'preview',
      order: 0,
      featured: false,
      blocks: [{ heading: v['heading'], text: v['text'] }],
      gallery: v['photo'] ? [pic('photo')] : [],
      seoTitle: v['seoTitle'],
      seoDescription: v['seoDescription'],
      faq: [],
      related: [],
      products: [],
      cover: v['cover'] ? pic('cover') : undefined,
      ...(kind === 'proyectos'
        ? {
            bike: v['bike'],
            objective: v['objective'],
            components: v['components'],
            work: v['work'],
            verifiedResults: v['verifiedResults'],
            comparison:
              v['before'] && v['after']
                ? ([pic('before'), pic('after')] as [
                    ReturnType<typeof pic>,
                    ReturnType<typeof pic>,
                  ])
                : undefined,
          }
        : kind === 'servicios'
          ? {
              scope: v['scope'],
              benefits: v['benefits'],
              process: v['process'],
              requirements: v['requirements'],
              faq:
                v['question'] && v['answer']
                  ? [{ question: v['question'], answer: v['answer'] }]
                  : [],
            }
          : { author: v['author'], date: v['date'] }),
    };
  });
}
