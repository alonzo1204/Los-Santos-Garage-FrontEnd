import { Component, computed, inject, signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { DynoChart } from '../public/performance/chart';
import { Run, Point } from '../public/performance/dyno';
import { Entry } from '../public/commerce';
import { Story } from '../public/editorial/story';
import { safeImage } from '../core/media';
const tabs = {
  Información: ['Título', 'Categoría', 'Resumen'],
  Alcance: ['Alcance', 'Beneficios', 'Proceso', 'Requisitos'],
  Compatibilidad: ['Marcas', 'Modelos'],
  Precios: ['Moneda', 'Importe', 'Duración'],
  Multimedia: ['Imagen HTTPS', 'Texto alternativo'],
  Contenido: ['Descripción', 'Pregunta', 'Respuesta'],
  SEO: ['Título SEO', 'Descripción SEO'],
  Publicación: ['Slug', 'Orden'],
};
const blank = (): Run => ({
  name: '',
  configuration: '',
  date: '',
  conditions: '',
  protocol: '',
  location: 'rueda',
  powerUnit: 'kW',
  torqueUnit: 'Nm',
  points: [],
});
@Component({
  imports: [DynoChart, Story],
  template: ` <main>
    <p>LSG CONTROL CENTER / Preview de desarrollo · Sin persistencia ni publicación</p>
    <nav>
      @for (value of ['Servicios', 'Dyno Lab']; track value) {
        <button [attr.aria-pressed]="mode() === value" (click)="mode.set(value)">
          {{ value }}
        </button>
      }
    </nav>
    @if (mode() === 'Servicios') {
      <h1>Editor de servicios</h1>
      <nav aria-label="Secciones de edición">
        @for (tab of names; track tab) {
          <button [attr.aria-pressed]="tab === current()" (click)="current.set(tab)">
            {{ tab }}
          </button>
        }
      </nav>
      <div class="grid">
        <section>
          <h2>{{ current() }}</h2>
          @if (current() === 'Precios') {
            <label
              >Modalidad<select #model (change)="pricing.set(model.value)" [value]="pricing()">
                <option>Consulta</option>
                <option>Desde</option>
                <option>Fijo</option>
              </select></label
            >
          }
          @for (key of tabs[current()]; track key) {
            <label
              >{{ key
              }}<textarea
                #control
                maxlength="500"
                [value]="fields()[key] || ''"
                (input)="change(key, control.value)"
              ></textarea>
            </label>
          }
          @if (current() === 'Publicación') {
            <label
              ><input type="checkbox" [checked]="featured()" (change)="featured.set(!featured())" />
              Destacado</label
            >
            <p>Borrador local. Publicación deshabilitada.</p>
          }
        </section>
        <section>
          @if (error()) {
            <p role="alert">{{ error() }}</p>
          } @else {
            <lsg-story [item]="service()" />
          }
        </section>
      </div>
    } @else {
      <h1>Editor Dyno Lab</h1>
      <div class="grid">
        <section>
          @for (
            k of [
              'Motocicleta',
              'Variante',
              'Proyecto',
              'Observaciones',
              'Gráfica HTTPS',
              'Foto HTTPS',
              'Vídeo HTTPS',
            ];
            track k
          ) {
            <label
              >{{ k
              }}<input
                maxlength="150"
                #entry
                [value]="fields()[k] || ''"
                (input)="change(k, entry.value)"
            /></label>
          }
          <h2>Corrida {{ index() + 1 }}</h2>
          <nav>
            @for (row of runs(); track $index) {
              <button [attr.aria-pressed]="index() === $index" (click)="index.set($index)">
                {{ row.name || $index + 1 }}
              </button>
            }
            <button (click)="add()">Nueva corrida</button>
          </nav>
          @let r = runs()[index()];
          @for (pair of runFields; track pair.key) {
            <label
              >{{ pair.label
              }}<input
                #val
                [type]="pair.key === 'date' ? 'date' : 'text'"
                maxlength="100"
                [value]="r[pair.key] || ''"
                (input)="setField(pair.key, val.value)"
            /></label>
          }
          <label
            >Punto de medición<select
              #location
              [value]="r.location"
              (change)="patch({ location: location.value === 'rueda' ? 'rueda' : 'cigüeñal' })"
            >
              <option>rueda</option>
              <option>cigüeñal</option>
            </select></label
          >
          <label
            >Unidad de potencia<select
              #power
              [value]="r.powerUnit"
              [disabled]="!!r.points.length"
              (change)="setPower(power.value)"
            >
              <option>kW</option>
              <option>hp</option>
              <option>CV</option>
            </select></label
          >
          <label
            >Unidad de torque<select
              #unit
              [disabled]="!!r.points.length"
              [value]="r.torqueUnit"
              (change)="patch({ torqueUnit: unit.value === 'Nm' ? 'Nm' : 'lb-ft' })"
            >
              <option>Nm</option>
              <option>lb-ft</option>
            </select></label
          >
          <form
            (submit)="
              $event.preventDefault(); savePoint(rpm.value, pw.value, tq.value) && pointForm.reset()
            "
            #pointForm
          >
            <label>RPM<input #rpm type="number" min="1" required /></label>
            <label>Potencia<input #pw type="number" step="any" /></label>
            <label>Torque<input #tq type="number" step="any" /></label>
            <button>Agregar punto</button>
          </form>
          @if (issue()) {
            <p role="alert">{{ issue() }}</p>
          }
          @if (r.points.length) {
            <button (click)="patch({ points: r.points.slice(0, -1) })">Quitar último punto</button>
          }
        </section>
        <section>
          <h2>{{ fields()['Motocicleta'] }} {{ fields()['Variante'] }}</h2>
          <p>{{ fields()['Proyecto'] }}</p>
          @for (label of ['Gráfica HTTPS', 'Foto HTTPS']; track label) {
            @if (safe(fields()[label])) {
              <img
                [src]="fields()[label]"
                [alt]="label"
                referrerpolicy="no-referrer"
                width="800"
                height="480"
                loading="lazy"
              />
            }
          }
          @if (safe(fields()['Vídeo HTTPS'])) {
            <a [href]="fields()['Vídeo HTTPS']" target="_blank" rel="noopener noreferrer"
              >Abrir vídeo ↗</a
            >
          }
          <lsg-dyno-chart [runs]="runs()" />
        </section>
      </div>
    }
  </main>`,
  styles: `
    main {
      padding: 3vw;
      overflow-wrap: anywhere;
    }
    h1,
    h2 {
      font: 700 2.2rem var(--font-display);
      margin-block: 1rem;
    }
    nav {
      display: flex;
      flex-wrap: wrap;
      gap: 0.3rem;
      margin: 1rem 0;
    }
    button {
      min-height: 44px;
      background: #202020;
      color: white;
      padding: 0.7rem 1rem;
    }
    button:hover,
    button[aria-pressed='true'] {
      background: var(--primary);
    }
    .grid {
      display: grid;
      grid-template-columns: minmax(0, 22rem) minmax(0, 1fr);
      gap: 2rem;
    }
    section {
      min-width: 0;
    }
    label {
      display: block;
      margin-bottom: 0.6rem;
    }
    input:not([type='checkbox']),
    textarea,
    select {
      width: 100%;
      display: block;
      border: 1px solid #777;
      padding: 0.6rem;
      min-height: 44px;
    }
    form {
      margin: 1rem 0;
    }
    @media (max-width: 56rem) {
      .grid {
        grid-template-columns: 100%;
      }
    }
  `,
})
export class Lab {
  readonly safe = safeImage;
  readonly mode = signal('Servicios');
  readonly tabs = tabs;
  readonly names = Object.keys(tabs) as (keyof typeof tabs)[];
  readonly current = signal<keyof typeof tabs>('Información');
  readonly fields = signal<Record<string, string>>({});
  readonly pricing = signal('Consulta');
  readonly featured = signal(false);
  readonly runs = signal<Run[]>([blank()]);
  readonly index = signal(0);
  readonly issue = signal('');
  readonly runFields = [
    { key: 'name', label: 'Nombre de corrida' },
    { key: 'configuration', label: 'Configuración' },
    { key: 'date', label: 'Fecha' },
    { key: 'conditions', label: 'Condiciones' },
    { key: 'protocol', label: 'Protocolo' },
    { key: 'correction', label: 'Corrección' },
  ] as const;
  constructor() {
    inject(Meta).updateTag({ name: 'robots', content: 'noindex' });
  }
  change(k: string, v: string) {
    this.fields.update((f) => ({ ...f, [k]: v }));
  }
  readonly error = computed(() => {
    const f = this.fields();
    if (!f['Título']?.trim()) return 'Introduce un título para la vista previa.';
    if (f['Slug'] && !/^[a-z0-9-]+$/.test(f['Slug'])) return 'Revisa el slug.';
    if (f['Imagen HTTPS'] && (!safeImage(f['Imagen HTTPS']) || !f['Texto alternativo']))
      return 'Revisa la URL HTTPS y el texto alternativo.';
    if (
      this.pricing() !== 'Consulta' &&
      (!['PEN', 'USD'].includes(f['Moneda']) ||
        !/^\d{1,9}(\.\d{1,2})?$/.test(f['Importe']) ||
        +f['Importe'] <= 0)
    )
      return 'Indica PEN o USD y un importe positivo.';
    return '';
  });
  readonly service = computed<Entry>(() => {
    const f = this.fields();
    return {
      kind: 'servicios',
      title: f['Título'],
      slug: f['Slug'] || 'preview',
      category: f['Categoría'],
      summary: f['Resumen'],
      status: 'draft',
      featured: this.featured(),
      order: Number(f['Orden']) || 0,
      blocks: [{ heading: 'Descripción', text: f['Descripción'] }],
      scope: f['Alcance'],
      requirements: f['Requisitos'],
      benefits: f['Beneficios'],
      process: f['Proceso'],
      compatibleBrands: f['Marcas']?.split(','),
      compatibleModels: f['Modelos']?.split(','),
      pricing:
        this.pricing() === 'Consulta'
          ? { mode: 'consult' }
          : {
              mode: this.pricing() === 'Desde' ? 'from' : 'fixed',
              amount: f['Importe'],
              currency: f['Moneda'] === 'USD' ? 'USD' : 'PEN',
            },
      duration: f['Duración'],
      cover: f['Imagen HTTPS']
        ? { url: f['Imagen HTTPS'], alt: f['Texto alternativo'] }
        : undefined,
      faq:
        f['Pregunta'] && f['Respuesta']
          ? [{ question: f['Pregunta'], answer: f['Respuesta'] }]
          : [],
      seoTitle: f['Título SEO'],
      seoDescription: f['Descripción SEO'],
      products: [],
      related: [],
      gallery: [],
    };
  });
  setField(key: (typeof this.runFields)[number]['key'], value: string) {
    this.patch({ [key]: value });
  }
  patch(change: Partial<Run>) {
    this.runs.update((rows) =>
      rows.map((row, i) => (i === this.index() ? { ...row, ...change } : row)),
    );
  }
  setPower(v: string) {
    if (v === 'hp' || v === 'CV' || v === 'kW') this.patch({ powerUnit: v });
  }
  add() {
    this.runs.update((rows) => [...rows, blank()]);
    this.index.set(this.runs().length - 1);
    this.issue.set('');
  }
  savePoint(rpm: string, power: string, torque: string) {
    const r = this.runs()[this.index()];
    if (
      !r.name.trim() ||
      !Number.isInteger(+rpm) ||
      +rpm <= 0 ||
      (!power && !torque) ||
      ![+power, +torque].every(Number.isFinite) ||
      r.points.some((p) => p.rpm === +rpm)
    ) {
      this.issue.set('Indica nombre, RPM únicas y al menos una medición válida.');
      return false;
    }
    const point: Point = {
      rpm: +rpm,
      power: power ? +power : undefined,
      torque: torque ? +torque : undefined,
    };
    this.patch({ points: [...r.points, point] });
    this.issue.set('');
    return true;
  }
}
