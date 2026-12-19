import type { Permission } from '../core/auth/session';
export type Resource =
  | 'makes'
  | 'segments'
  | 'models'
  | 'generations'
  | 'variants'
  | 'products'
  | 'brands'
  | 'categories'
  | 'listings'
  | 'identifiers'
  | 'images'
  | 'attributes'
  | 'compatibilities';
export interface Entry {
  key: Resource;
  title: string;
  path: string;
  read: Permission;
  create: Permission;
  update: Permission;
  remove: Permission;
}
function moto(key: Resource, title: string, path: string): Entry {
  return {
    key,
    title,
    path: 'motos/' + path,
    read: 'motorcycles.read',
    create: 'motorcycles.manage',
    update: 'motorcycles.manage',
    remove: 'motorcycles.manage',
  };
}
function product(key: Resource, title: string, path: string): Entry {
  return {
    key,
    title,
    path,
    read: 'products.read',
    create: 'products.create',
    update: 'products.update',
    remove: key === 'brands' ? 'products.update' : 'products.delete',
  };
}
export const bikes = [
  moto('makes', 'Marcas de motos', 'marcas'),
  moto('segments', 'Segmentos', 'segmentos'),
  moto('models', 'Modelos', 'modelos'),
  moto('generations', 'Generaciones', 'generaciones'),
  moto('variants', 'Variantes', 'variantes'),
];
export const products = product('products', 'Productos', 'productos');
export const listings: Entry = {
  key: 'listings',
  title: 'Listings',
  path: 'listings',
  read: 'listings.read',
  create: 'listings.create',
  update: 'listings.update',
  remove: 'listings.archive',
};
export const store: Entry[] = [
  products,
  product('brands', 'Marcas de productos', 'marcas'),
  {
    key: 'categories',
    title: 'Categorías',
    path: 'categorias',
    read: 'categories.read',
    create: 'categories.manage',
    update: 'categories.manage',
    remove: 'categories.manage',
  },
  listings,
];
export const groups = [
  { name: 'Catálogo de motocicletas', items: bikes },
  { name: 'Productos', items: store },
];
export const sections = [
  product('identifiers', 'Identificadores', 'identificadores'),
  { ...listings, title: 'Información comercial' },
  product('images', 'Imágenes', 'imagenes'),
  product('attributes', 'Atributos técnicos', 'atributos'),
  product('compatibilities', 'Compatibilidades', 'compatibilidades'),
];
