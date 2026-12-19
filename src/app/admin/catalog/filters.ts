import { Resource } from '../navigation';
import { Field, definitions, hierarchy } from './fields';
export interface Filter {
  key: string;
  label: string;
  choices?: string[];
  field?: Field;
}
const active = { key: 'isActive', label: 'Activo', choices: ['true', 'false'] };
const search = { key: 'search', label: 'Buscar' };
const order = (...choices: string[]) => ({
  key: 'sortBy',
  label: 'Ordenar por',
  choices: ['newest', 'oldest', ...choices],
});
const alphabetical = order('name_asc', 'name_desc');
export function filters(key: Resource, parent: string): Filter[] {
  function pick(...names: string[]): Filter[] {
    return names.map((name) => {
      const f = definitions[key].find((x) => x.key === name)!;
      return {
        key: name,
        label: f.label,
        choices: f.kind === 'flag' ? ['true', 'false'] : f.choices,
        field: f.lookup ? { ...f, required: false } : undefined,
      };
    });
  }
  const base = [search, active];
  switch (key) {
    case 'makes':
      return [...base, { ...active, key: 'featured', label: 'Destacada' }];
    case 'segments':
      return base;
    case 'brands':
      return [...base, alphabetical];
    case 'categories':
      return [...base, ...pick('parentId'), alphabetical];
    case 'products':
      return [
        ...base,
        ...pick(
          'brandId',
          'categoryId',
          'productType',
          'compatibilityType',
          'condition',
          'unitOfMeasure',
        ),
        order('name_asc', 'name_desc', 'sku_asc', 'sku_desc', 'updated'),
      ];
    case 'listings':
      return [
        search,
        { key: 'status', label: 'Estado', choices: ['PUBLISHED', 'DRAFT', 'ARCHIVED'] },
        ...pick('currency', 'availability', 'isFeatured', ...(parent ? [] : ['productId'])),
        order('updated', 'title_asc', 'title_desc', 'sort_order'),
      ];
    case 'identifiers':
      return [
        search,
        ...pick('identifierType', 'isPrimary'),
        order('value_asc', 'value_desc', 'type_asc'),
      ];
    case 'compatibilities':
      return [
        active,
        ...pick('variantId', 'fitmentType'),
        {
          key: 'verificationStatus',
          label: 'Revisión',
          choices: ['PENDING', 'VERIFIED', 'REJECTED'],
        },
      ];
    case 'attributes':
    case 'images':
      return [];
    default: {
      const levels = hierarchy.slice(0, key === 'models' ? 1 : key === 'generations' ? 2 : 3);
      return [
        ...base,
        ...levels.map((f) => ({ key: f.key, label: f.label, field: { ...f, required: false } })),
        { key: 'segmentId', label: 'Segmento', field: definitions.models[1] },
        ...(key !== 'models' ? [{ key: 'year', label: 'Año' }] : []),
        ...(key === 'variants'
          ? [
              { key: 'minCc', label: 'Mínimo cc' },
              { key: 'maxCc', label: 'Máximo cc' },
              { key: 'market', label: 'Mercado' },
            ]
          : []),
      ];
    }
  }
}
