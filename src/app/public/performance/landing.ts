import { afterNextRender, DOCUMENT, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BUSINESS, sections, Specialty, entries, specialties } from '../commerce';
import { Questions, Stories } from '../editorial/story';
import { Inquiry } from '../workshop/inquiry';
import { mediaUrl } from '../../core/media';
import { API_BASE } from '../../core/api/config';
const copy = {
  performance: {
    title: 'LSG Performance',
    lead: 'Una moto, una configuración',
    steps: [
      [
        'Evaluación',
        'Empezamos por tu objetivo, el estado de la moto y los componentes instalados.',
      ],
      [
        'Electrónica',
        'Una reprogramación o remapeo cambia la calibración de la ECU. El taller evalúa si es viable para tu moto.',
      ],
      [
        'Medición',
        'El dinamómetro permite observar cómo se entrega la potencia a lo largo del régimen de giro.',
      ],
    ],
    faq: [
      {
        question: '¿Cuánto puede mejorar mi moto?',
        answer:
          'El resultado depende de su estado, configuración y modificaciones. No hay una ganancia garantizada.',
      },
    ],
  },
  reprogramaciones: {
    title: 'Reprogramaciones ECU',
    lead: 'De la calibración original al remapeo',
    steps: [
      [
        'Qué cambia',
        'La ECU gestiona el funcionamiento del motor con una calibración de fábrica. Un remapeo adapta esa calibración a un objetivo evaluado por el taller.',
      ],
      [
        'Evaluación previa',
        'La marca, el modelo, el año, la variante y los cambios en admisión o escape ayudan a determinar la compatibilidad.',
      ],
      [
        'Validación',
        'El taller define el alcance según la respuesta buscada y evalúa si corresponde una medición en dinamómetro.',
      ],
    ],
    faq: [
      {
        question: '¿Es compatible cualquier ECU?',
        answer:
          'No. Selecciona tu moto e indica si conserva la configuración original para consultar el caso.',
      },
      {
        question: '¿Se garantiza más potencia?',
        answer: 'No. La respuesta depende del estado y las modificaciones de cada moto.',
      },
    ],
  },
  dinamometro: {
    title: 'Dyno Lab',
    lead: 'Pruebas en dinamómetro propio',
    steps: [
      [
        'Potencia',
        'El dinamómetro permite estudiar la potencia entregada a distintos regímenes de giro. El punto de medición importa al interpretar la curva.',
      ],
      [
        'Torque y RPM',
        'El torque expresa el par de giro. Las revoluciones por minuto permiten ubicar cada lectura en el régimen del motor.',
      ],
      [
        'Bajo carga',
        'Para evaluar el comportamiento bajo carga se acuerda la prueba, se registra la configuración y se revisan los resultados en sus condiciones de medición.',
      ],
    ],
    faq: [
      {
        question: '¿Cómo comparar dos corridas?',
        answer:
          'Hay que verificar unidades, condiciones, corrección y punto de medición. Una lectura a la rueda no equivale a una al cigüeñal.',
      },
      {
        question: '¿Qué necesito para consultar?',
        answer: 'Comparte el modelo, el año y las modificaciones que quieres evaluar.',
      },
    ],
  },
};
@Component({
  imports: [RouterLink, Questions, Stories, Inquiry],
  template: ` <section class="technical">
      <div class="wrap">
        <nav aria-label="Ruta">
          <a routerLink="/">Inicio</a> /
          @if (key !== 'performance') {
            <a routerLink="/performance">Performance</a> /
          }
          {{ meta[1] }}
        </nav>
        <div class="stage">
          <div>
            <p class="axis">Taller / {{ meta[0] }}</p>
            <h1>{{ content.title }}</h1>
            <p>{{ meta[2] }}</p>
            <a
              class="action"
              href="#consulta"
              (click)="$event.preventDefault(); panel.focus(); panel.scrollIntoView()"
              >Preparar consulta ↓</a
            >
          </div>
          <div class="dial" aria-hidden="true">
            <span>{{ key === 'dinamometro' ? 'RPM' : key === 'performance' ? 'LSG' : 'ECU' }}</span>
          </div>
        </div>
        <div class="flexline">
          @for (path of paths; track path) {
            @if (path !== key) {
              <a [routerLink]="['/', path]">{{ sections[path][1] }} ↗</a>
            }
          }
        </div>
      </div>
    </section>
    <div class="wrap">
      <p class="kicker">Taller / Método</p>
      <h2>{{ content.lead }}</h2>
      <div class="steps">
        @for (s of content.steps; track s[0]) {
          <div>
            <strong>0{{ $index + 1 }}</strong>
            <h3>{{ s[0] }}</h3>
            <p>{{ s[1] }}</p>
          </div>
        }
      </div>
      @if (key === 'dinamometro' && info.dyno; as dyno) {
        <p>{{ dyno.brand }} {{ dyno.model }} {{ dyno.description }}</p>
        @for (photo of dyno.photos; track photo.url) {
          @if (image(photo.url); as src) {
            <img
              [src]="src"
              [alt]="photo.alt"
              width="960"
              height="540"
              referrerpolicy="no-referrer"
              loading="lazy"
            />
          }
        }
      }
      @if (projects.length) {
        <h2>Motos y resultados del taller</h2>
        <lsg-stories [items]="projects" />
      }
      <h2>Preguntas frecuentes</h2>
      <lsg-faq [items]="content.faq" />
      <div #panel tabindex="-1"><lsg-inquiry [subject]="meta[1]" [electronic]="true" /></div>
    </div>`,
  styleUrl: './landing.css',
})
export class Landing {
  constructor() {
    const doc = inject(DOCUMENT);
    afterNextRender(() => {
      if (doc.location.hash === '#consulta') doc.getElementById('consulta')?.scrollIntoView();
    });
  }
  readonly key = inject(ActivatedRoute).snapshot.url[0].path as Specialty;
  readonly sections = sections;
  readonly meta = sections[this.key];
  readonly info = inject(BUSINESS);
  readonly content = copy[this.key];
  readonly paths = specialties;
  readonly projects = entries.filter(
    (e) => e.kind === 'proyectos' && e.specialties?.includes(this.key),
  );
  private base = inject(API_BASE);
  readonly image = (url: string) => mediaUrl(url, this.base);
}
