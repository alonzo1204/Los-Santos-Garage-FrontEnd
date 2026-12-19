export type ID = string;
export type Money = string; // decimal con dos posiciones
export type Currency = 'PEN' | 'USD';
export type Availability = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'ON_REQUEST' | 'PREORDER';
export type Fitment = 'DIRECT' | 'REQUIRES_MODIFICATION';
export type Compatibility = 'SPECIFIC' | 'UNIVERSAL' | 'UNVERIFIED';
export type ProductType = 'PART' | 'TOOL' | 'CONSUMABLE' | 'ACCESSORY';
export type Success<T> = { success: true; data: T };
export type Page<T> = Success<T[]> & {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};
export type Failure = { success: false; message: string; code: string; errors?: unknown };
export interface Reference {
  id: ID;
  name: string;
  slug: string;
}
export interface Photo {
  url: string;
  altText: string | null;
}
export interface Fit {
  variantId: ID;
  variant: string;
  generationId: ID;
  generation: string;
  motorcycleModelId: ID;
  motorcycleModel: string;
  motorcycleBrandId: ID;
  motorcycleBrand: string;
  yearFrom: number;
  yearTo: number | null;
  fitmentType: Fitment;
  verificationStatus: 'VERIFIED';
}
export interface Card {
  id: ID;
  slug: string;
  sku: string;
  title: string;
  shortDescription: string | null;
  productType: ProductType;
  category: Reference;
  brand: Reference | null;
  image: Photo | null;
  currency: Currency;
  regularPrice: Money | null;
  salePrice: Money | null;
  effectivePrice: Money | null;
  priceOnRequest: boolean;
  availability: Availability;
  isFeatured: boolean;
  compatibilityType: Compatibility;
  match: null | { kind: 'UNIVERSAL' } | { kind: 'VERIFIED'; fitmentTypes: Fitment[] };
}
export interface Detail extends Card {
  description: string | null;
  condition: 'NEW' | 'USED' | 'REFURBISHED';
  unitOfMeasure: 'UNIT' | 'PAIR' | 'SET' | 'KIT' | 'LITER' | 'METER' | 'KILOGRAM';
  seoTitle: string | null;
  seoDescription: string | null;
  images: Photo[];
  attributes: { key: string; label: string; value: unknown; unit: string | null }[];
  compatibilities: Fit[];
}
