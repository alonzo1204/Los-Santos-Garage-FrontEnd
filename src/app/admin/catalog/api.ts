import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { API_BASE, Page, Result } from '../../core/api/config';
import { Resource } from '../navigation';

export type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
export type Review = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type Transition = 'ARCHIVE' | 'RESTORE' | 'PUBLISH' | 'UNPUBLISH';
export interface Fields {
  name: string;
  description: string | null;
  countryCode: string | null;
  logoUrl: string | null;
  websiteUrl: string | null;
  imageUrl: string | null;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  brandId: string | null;
  segmentId: string | null;
  modelId: string;
  generationId: string;
  manufacturerCode: string | null;
  yearFrom: number;
  yearTo: number | null;
  engineCode: string | null;
  displacementCc: number | null;
  cylinderCount: number | null;
  fuelType: string;
  transmissionType: string | null;
  hasAbs: boolean | null;
  market: string;
  specifications: Record<string, Json>;
  categoryId: string;
  parentId: string | null;
  sku: string;
  productType: string;
  compatibilityType: 'SPECIFIC' | 'UNIVERSAL' | 'UNVERIFIED';
  condition: string;
  unitOfMeasure: string;
  internalNotes: string | null;
  weightGrams: string | null;
  lengthMm: string | null;
  widthMm: string | null;
  heightMm: string | null;
  productId: string;
  title: string;
  shortDescription: string | null;
  currency: 'PEN' | 'USD';
  regularPrice: string | null;
  salePrice: string | null;
  priceOnRequest: boolean;
  availability: string;
  seoTitle: string | null;
  seoDescription: string | null;
  identifierType: string;
  value: Json;
  manufacturer: string | null;
  isPrimary: boolean;
  url: string;
  storagePath: string | null;
  altText: string | null;
  attributeKey: string;
  label: string;
  unit: string | null;
  isPublic: boolean;
  variantId: string;
  fitmentType: 'DIRECT' | 'REQUIRES_MODIFICATION';
  sourceReference: string | null;
  notes: string | null;
}
export interface Row extends Partial<Fields> {
  id: string;
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  verificationStatus?: Review;
  verifiedAt?: string;
  publishedAt?: string;
  updatedAt?: string;
  brand?: Row;
  category?: Row;
  product?: Row;
  variant?: Row;
  generation?: Row;
  motorcycleModel?: Row;
  segment?: Row;
  parent?: Row;
}

const endpoints: Record<Resource, string> = {
  makes: 'motorcycles/brands',
  segments: 'motorcycles/segments',
  models: 'motorcycles/models',
  generations: 'motorcycles/generations',
  variants: 'motorcycles/variants',
  products: 'products',
  brands: 'products/brands',
  categories: 'products/categories',
  listings: 'products/listings',
  identifiers: 'products/:id/identifiers',
  images: 'products/:id/images',
  attributes: 'products/:id/attributes',
  compatibilities: 'products/:id/compatibilities',
};
export function validId(id: string) {
  return /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id);
}
function uuid(id: string) {
  if (!validId(id)) throw Error('Identificador inválido');
  return id;
}
export type Query = Record<string, string | number>;
@Injectable()
export class CatalogApi {
  private readonly base = inject(API_BASE) + '/admin/';
  private readonly http = inject(HttpClient);
  path(key: Resource, parent = '') {
    const path = endpoints[key];
    return this.base + (path.includes(':id') ? path.replace(':id', uuid(parent)) : path);
  }
  list(key: Resource, params: Query, parent = '') {
    return this.http.get<Page<Row>>(this.path(key, parent), { params }).pipe(
      map((r) => {
        if (
          !r?.success ||
          !Array.isArray(r.data) ||
          !r.pagination ||
          !r.data.every((row) => row && validId(row.id))
        )
          throw Error('Página inválida');
        return r;
      }),
    );
  }
  detail(key: Resource, id: string) {
    return this.http.get<Result<Row>>(this.path(key) + '/' + uuid(id)).pipe(
      map((r) => {
        if (r.data?.id !== id) throw Error('Detalle inválido');
        return r.data;
      }),
    );
  }
  save(key: Resource, parent: string, id: string | undefined, body: Partial<Fields>) {
    const url = this.path(key, parent);
    return (
      id
        ? this.http.patch<Result<Row>>(url + '/' + uuid(id), body)
        : this.http.post<Result<Row>>(url, body)
    ).pipe(
      map((r) => {
        if (!r.success || !validId(r.data?.id)) throw Error('Respuesta inválida');
        return r.data;
      }),
    );
  }
  upload(parent: string, file: File, ext: string) {
    return this.http
      .post<Result<Row>>(this.path('images', parent) + '/upload', file, {
        params: { ext },
        headers: { 'Content-Type': file.type },
      })
      .pipe(
        map((r) => {
          if (!r.success || !validId(r.data?.id)) throw Error();
          return r.data;
        }),
      );
  }
  command(key: Resource, parent: string, id: string, op: Command) {
    const url = this.path(key, parent) + '/' + uuid(id);
    switch (op.type) {
      case 'delete':
        return this.http.delete(url);
      case 'transition':
        return this.http.patch(url + '/status', { action: op.action });
      case 'verification':
        return this.http.patch(url + '/verification', { verificationStatus: op.review });
      case 'primary':
        return this.http.patch(url + '/primary', { isPrimary: op.primary });
      case 'status':
        return key === 'makes' || ['segments', 'models', 'generations', 'variants'].includes(key)
          ? op.active
            ? this.http.patch(url, { isActive: true })
            : this.http.delete(url)
          : this.http.patch(url + '/status', { isActive: op.active });
    }
  }
}
export type Command =
  | { type: 'delete' }
  | { type: 'transition'; action: Transition }
  | { type: 'verification'; review: Review }
  | { type: 'primary'; primary: boolean }
  | { type: 'status'; active: boolean };
