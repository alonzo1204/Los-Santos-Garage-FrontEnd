import { Component, computed, signal } from '@angular/core';
import { business } from '../public/commerce';
import { safeImage } from '../core/media';
import { whatsapp } from '../public/quote';
@Component({
  selector: 'lsg-settings-preview',
  template: ` <div class="settings">
    <section>
      <h2>Configuración comercial</h2>
      @for (field of fields; track field[0]) {
        <label
          >{{ field[1]
          }}<input
            #box
            [value]="data()[field[0]] || ''"
            maxlength="250"
            (input)="update(field[0], box.value)"
        /></label>
      }
    </section>
    <section aria-label="Simulación comercial">
      @let c = data();
      <p>Vista previa local · sin publicación</p>
      <div class="banner">
        <p>{{ c['slogan'] }}</p>
        <h1>{{ c['name'] }}</h1>
        <p>{{ c['description'] }}</p>
        @if (image()) {
          <img
            [src]="image()"
            [alt]="c['alt']"
            width="800"
            height="400"
            referrerpolicy="no-referrer"
          />
        }
      </div>
      <h2>Contacto</h2>
      <p>{{ c['hours'] }}</p>
      <p>{{ c['address'] }}</p>
      <p>{{ c['email'] }}</p>
      @if (c['phone']) {
        <p role="status">
          {{
            phone()
              ? 'Formato de WhatsApp válido'
              : 'Revisa el prefijo internacional y usa solo dígitos'
          }}
        </p>
      }
      @if (c['social']) {
        <p>{{ valid(c['social']) ? c['social'] : 'Revisa la dirección HTTPS' }}</p>
      }
      <h2>SEO</h2>
      <strong>{{ c['title'] || c['name'] }}</strong>
      <p>{{ c['meta'] || c['description'] }}</p>
    </section>
  </div>`,
  styles: `
    .settings {
      display: grid;
      grid-template-columns: minmax(15rem, 22rem) minmax(0, 1fr);
      gap: 1rem;
    }
    section {
      padding: 1rem;
      overflow-wrap: anywhere;
    }
    h1 {
      font: 700 clamp(2rem, 5vw, 5rem) var(--font-display);
    }
    h2 {
      margin-block: 1rem;
    }
    label {
      display: grid;
      margin-bottom: 0.5rem;
    }
    input {
      min-width: 0;
      min-height: 44px;
      border: 1px solid #555;
      padding: 0.5rem;
    }
    .banner {
      background: #101012;
      color: white;
      padding: 1rem;
      border-left: 6px solid var(--primary);
    }
    @media (max-width: 48rem) {
      .settings {
        grid-template-columns: 100%;
      }
    }
  `,
})
export class SettingsPreview {
  readonly fields = [
    ['name', 'Nombre comercial'],
    ['slogan', 'Eslogan de portada'],
    ['description', 'Mensaje'],
    ['banner', 'Banner HTTPS'],
    ['alt', 'Texto alternativo del banner'],
    ['phone', 'WhatsApp internacional'],
    ['hours', 'Horarios'],
    ['address', 'Dirección'],
    ['email', 'Correo'],
    ['social', 'Red social HTTPS'],
    ['title', 'Título SEO'],
    ['meta', 'Descripción SEO'],
  ];
  readonly data = signal<Record<string, string>>({
    name: business.name,
    slogan: business.slogan,
    description: business.description,
  });
  readonly valid = safeImage;
  readonly phone = computed(() => whatsapp(this.data()['phone'] || '', ''));
  readonly image = computed(() =>
    this.data()['alt'] && safeImage(this.data()['banner']) ? this.data()['banner'] : '',
  );
  update(key: string, value: string) {
    this.data.update((c) => ({ ...c, [key]: value }));
  }
}
