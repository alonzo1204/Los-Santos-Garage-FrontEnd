import { InjectionToken } from '@angular/core';
export type CommercialEvent =
  | 'product_view'
  | 'search'
  | 'bike_selected'
  | 'quote'
  | 'whatsapp_open'
  | 'service_inquiry'
  | 'ecu_inquiry'
  | 'dyno_inquiry'
  | 'project_view';
export interface Analytics {
  record(event: CommercialEvent): void;
}
// No provider until consent, scope and transport are agreed.
export const ANALYTICS = new InjectionToken<Analytics>('Analítica opcional');
