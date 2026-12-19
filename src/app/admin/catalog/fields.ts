import { Resource } from '../navigation';
import { Fields } from './api';
type Kind = 'text' | 'long' | 'integer' | 'money' | 'decimal' | 'flag' | 'json' | 'url';
export interface Field {
  key: keyof Fields;
  label: string;
  kind?: Kind;
  choices?: string[];
  lookup?: Resource;
  required?: boolean;
  fixed?: boolean;
  max?: number;
  min?: number;
  group?: string;
}
const name: Field = { key: 'name', label: 'Nombre', required: true, max: 150 };
const description: Field = { key: 'description', label: 'Descripción', kind: 'long', max: 5000 };
const order: Field = { key: 'sortOrder', label: 'Orden', kind: 'integer', min: 0 };
const featured: Field = { key: 'isFeatured', label: 'Destacado', kind: 'flag' };
const image: Field = { key: 'imageUrl', label: 'URL de imagen', kind: 'url' };
const brand: Field[] = [
  { key: 'countryCode', label: 'País (dos letras)', max: 2 },
  { key: 'logoUrl', label: 'URL del logo', kind: 'url' },
  { key: 'websiteUrl', label: 'Sitio web', kind: 'url' },
  description,
];
const years: Field[] = [
  { key: 'yearFrom', label: 'Desde el año', kind: 'integer', min: 1885, max: 2100, required: true },
  { key: 'yearTo', label: 'Hasta el año', kind: 'integer', min: 1885, max: 2100 },
];
const code: Field = { key: 'manufacturerCode', label: 'Código del fabricante', max: 100 };
export const hierarchy: Field[] = [
  { key: 'brandId', label: 'Marca de moto', lookup: 'makes' },
  { key: 'modelId', label: 'Modelo', lookup: 'models' },
  { key: 'generationId', label: 'Generación', lookup: 'generations' },
  { key: 'variantId', label: 'Variante', lookup: 'variants' },
].map((f) => ({ ...f, required: true, fixed: true }) as Field);
export const definitions: Record<Resource, Field[]> = {
  makes: [{ ...name, max: 100 }, ...brand, featured, order],
  segments: [{ ...name, max: 100 }, description],
  models: [
    hierarchy[0],
    { key: 'segmentId', label: 'Segmento', lookup: 'segments' },
    name,
    image,
    description,
  ],
  generations: [hierarchy[1], name, code, ...years, image, description],
  variants: [
    hierarchy[2],
    name,
    code,
    ...years,
    { key: 'market', label: 'Mercado', max: 30 },
    { key: 'engineCode', label: 'Código del motor', max: 100, group: 'Ficha técnica' },
    { key: 'displacementCc', label: 'Cilindrada (cc)', kind: 'integer', min: 1, max: 20000 },
    { key: 'cylinderCount', label: 'Cilindros', kind: 'integer', min: 1, max: 16 },
    {
      key: 'fuelType',
      label: 'Combustible',
      choices: ['GASOLINE', 'ELECTRIC', 'HYBRID', 'DIESEL', 'OTHER'],
    },
    { key: 'transmissionType', label: 'Transmisión', max: 30 },
    { key: 'hasAbs', label: 'ABS', kind: 'flag' },
    { key: 'specifications', label: 'Especificaciones (objeto JSON)', kind: 'json' },
    image,
    description,
  ],
  brands: [name, ...brand],
  categories: [
    name,
    { key: 'parentId', label: 'Categoría superior', lookup: 'categories' },
    image,
    order,
    description,
  ],
  products: [
    { key: 'sku', label: 'SKU', required: true, max: 100 },
    { ...name, max: 200 },
    { key: 'brandId', label: 'Marca', lookup: 'brands' },
    { key: 'categoryId', label: 'Categoría', lookup: 'categories', required: true },
    { key: 'productType', label: 'Tipo', choices: ['PART', 'CONSUMABLE', 'ACCESSORY', 'TOOL'] },
    {
      key: 'compatibilityType',
      label: 'Compatibilidad',
      choices: ['UNIVERSAL', 'SPECIFIC', 'UNVERIFIED'],
    },
    { key: 'condition', label: 'Condición', choices: ['NEW', 'USED', 'REFURBISHED'] },
    {
      key: 'unitOfMeasure',
      label: 'Unidad de medida',
      choices: ['UNIT', 'PAIR', 'SET', 'KIT', 'LITER', 'METER', 'KILOGRAM'],
    },
    { ...description, max: 20000 },
    { key: 'internalNotes', label: 'Notas internas', kind: 'long', max: 10000 },
    { key: 'weightGrams', label: 'Peso (g)', kind: 'decimal', group: 'Medidas' },
    { key: 'lengthMm', label: 'Largo (mm)', kind: 'decimal' },
    { key: 'widthMm', label: 'Ancho (mm)', kind: 'decimal' },
    { key: 'heightMm', label: 'Alto (mm)', kind: 'decimal' },
  ],
  listings: [
    { key: 'productId', label: 'Producto', lookup: 'products', required: true, fixed: true },
    { key: 'title', label: 'Título', required: true, max: 250 },
    { key: 'shortDescription', label: 'Resumen', kind: 'long', max: 1000 },
    { ...description, max: 20000 },
    { key: 'currency', label: 'Moneda', choices: ['PEN', 'USD'], group: 'Información comercial' },
    { key: 'priceOnRequest', label: 'Precio a consultar', kind: 'flag' },
    { key: 'regularPrice', label: 'Precio regular', kind: 'money' },
    { key: 'salePrice', label: 'Precio promocional', kind: 'money' },
    {
      key: 'availability',
      label: 'Disponibilidad',
      choices: ['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK', 'ON_REQUEST', 'PREORDER'],
    },
    featured,
    order,
    { key: 'seoTitle', label: 'Título SEO', max: 200 },
    { key: 'seoDescription', label: 'Descripción SEO', kind: 'long', max: 320 },
  ],
  identifiers: [
    {
      key: 'identifierType',
      label: 'Tipo de identificador',
      choices: ['OEM', 'MPN', 'EAN', 'UPC', 'BARCODE', 'ALTERNATIVE'],
      required: true,
    },
    { key: 'value', label: 'Valor', required: true, max: 150 },
    { key: 'manufacturer', label: 'Fabricante', max: 150 },
    { key: 'isPrimary', label: 'Principal', kind: 'flag' },
  ],
  images: [
    { key: 'url', label: 'URL pública HTTPS', kind: 'url', required: true },
    { key: 'storagePath', label: 'Ruta de almacenamiento', max: 1024 },
    { key: 'altText', label: 'Texto alternativo', max: 250 },
    order,
    { key: 'isPrimary', label: 'Principal', kind: 'flag', fixed: true },
  ],
  attributes: [
    { key: 'attributeKey', label: 'Clave', required: true, max: 100 },
    { key: 'label', label: 'Etiqueta', required: true, max: 150 },
    { key: 'value', label: 'Valor JSON', kind: 'json', required: true },
    { key: 'unit', label: 'Unidad', max: 30 },
    order,
    { key: 'isPublic', label: 'Público', kind: 'flag' },
  ],
  compatibilities: [
    hierarchy[3],
    ...years,
    { key: 'fitmentType', label: 'Tipo de ajuste', choices: ['DIRECT', 'REQUIRES_MODIFICATION'] },
    { key: 'sourceReference', label: 'Fuente', kind: 'long', max: 2000 },
    { key: 'notes', label: 'Notas', kind: 'long', max: 5000 },
  ],
};
export function safeImage(value?: string) {
  return (
    !!value &&
    /^https:\/\/[^/\\\s?#@]+(?:\/[^\s\\?#]*)?(?:\?alt=media)?$/i.test(value) &&
    value.length <= 2048 &&
    URL.canParse(value) &&
    !value.includes('\0')
  );
}
export function validValue(f: Field, raw: string) {
  const v = raw.trim();
  if (!v) return !f.required;
  if (f.kind === 'integer')
    return /^\d+$/.test(v) && Number(v) >= (f.min ?? 0) && Number(v) <= (f.max ?? 2147483647);
  if (f.max && v.length > f.max) return false;
  if (f.kind === 'money') return /^\d{1,10}(\.\d{1,2})?$/.test(v) && /[1-9]/.test(v);
  if (f.kind === 'decimal') return /^\d{1,9}(\.\d{1,3})?$/.test(v) && /[1-9]/.test(v);
  if (f.kind === 'url')
    return f.key === 'url'
      ? safeImage(v)
      : /^https?:\/\//i.test(v) && URL.canParse(v) && v.length <= 2048;
  if (f.key === 'countryCode') return /^[a-z]{2}$/i.test(v);
  if (f.key === 'storagePath')
    return /^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*(?:\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*)*$/.test(v);
  if (f.kind === 'json') {
    try {
      const parsed: unknown = JSON.parse(v);
      return (
        parsed !== null &&
        (f.key !== 'specifications' || (typeof parsed === 'object' && !Array.isArray(parsed)))
      );
    } catch {
      return false;
    }
  }
  return true;
}
export const labels: Record<string, string> = {
  true: 'Sí',
  false: 'No',
  PUBLISHED: 'Publicado',
  DRAFT: 'Borrador',
  ARCHIVED: 'Archivado',
  PENDING: 'Pendiente',
  VERIFIED: 'Verificada',
  REJECTED: 'Rechazada',
  SPECIFIC: 'Específica',
  UNIVERSAL: 'Universal',
  UNVERIFIED: 'Sin verificar',
  PART: 'Repuesto',
  ACCESSORY: 'Accesorio',
  TOOL: 'Herramienta',
  CONSUMABLE: 'Consumible',
  DIRECT: 'Directa',
  REQUIRES_MODIFICATION: 'Requiere modificación',
  NEW: 'Nuevo',
  USED: 'Usado',
  REFURBISHED: 'Reacondicionado',
  IN_STOCK: 'Disponible',
  LOW_STOCK: 'Stock bajo',
  OUT_OF_STOCK: 'Agotado',
  ON_REQUEST: 'A pedido',
  PREORDER: 'Preventa',
  newest: 'Más recientes',
  oldest: 'Más antiguos',
  updated: 'Actualizados',
  name_asc: 'Nombre A–Z',
  name_desc: 'Nombre Z–A',
  title_asc: 'Título A–Z',
  title_desc: 'Título Z–A',
  sku_asc: 'SKU ↑',
  sku_desc: 'SKU ↓',
  sort_order: 'Orden',
  value_asc: 'Valor ↑',
  value_desc: 'Valor ↓',
  type_asc: 'Tipo A–Z',
};
