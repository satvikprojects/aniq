import type { GenderScope, ServiceItem, ServicePillar } from '../types/models';

export function getServicePillar(item: ServiceItem): ServicePillar {
  if (item.pillar) return item.pillar;
  if (item.world === 'tattoo') return 'tattoo';
  const hairCats = new Set([
    'Grooming',
    'Hair Colour',
    'Hair Cuts & Styling',
    'Smoothening & Keratin',
    'Hair Spa',
  ]);
  if (hairCats.has(item.category)) return 'hair';
  return 'spa';
}

export function getServiceGender(item: ServiceItem): 'men' | 'women' | 'unisex' {
  if (item.world === 'men') return 'men';
  if (item.world === 'women') return 'women';
  if (item.name.toLowerCase().includes('(men)')) return 'men';
  if (item.name.toLowerCase().includes('(women)')) return 'women';
  return 'unisex';
}

export function filterCatalogHierarchy(params: {
  items: ServiceItem[];
  pillar: 'all' | ServicePillar;
  gender: GenderScope;
  category: string;
  useCase: string | null;
  query: string;
}): ServiceItem[] {
  const { items, pillar, gender, category, useCase, query } = params;
  const q = query.trim().toLowerCase();

  return items.filter((item) => {
    if (pillar !== 'all' && getServicePillar(item) !== pillar) return false;
    const itemGender = getServiceGender(item);
    if (gender === 'men' && itemGender === 'women') return false;
    if (gender === 'women' && itemGender === 'men') return false;
    if (category !== 'all' && item.category !== category) return false;
    if (useCase && !item.useCases.includes(useCase as never)) return false;
    if (q && !`${item.name} ${item.category} ${item.description} ${item.brand ?? ''}`.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });
}
