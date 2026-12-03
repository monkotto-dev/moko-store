import {
  CATEGORIES,
  STORE_INFO,
  getCategoryById,
  getProductById,
} from '../data/catalog';
import type { CategoryId, StoreView } from '../types/store';

const VALID_CATEGORY_IDS = new Set<string>(CATEGORIES.map((c) => c.id));

export function parseHashLocation(
  hash: string = window.location.hash
): { view: StoreView; category?: CategoryId | 'all' } {
  try {
    const rawHash = hash.replace(/^#/, '') || '/';
    const clean = rawHash.startsWith('/') ? rawHash : `/${rawHash}`;
    const parts = clean.split('/').filter(Boolean);

    if (parts.length === 0) {
      return { view: { name: 'home' } };
    }
    if (parts[0] === 'shop') {
      const cat = parts[1];
      if (cat && VALID_CATEGORY_IDS.has(cat)) {
        return { view: { name: 'shop' }, category: cat as CategoryId };
      }
      return { view: { name: 'shop' }, category: 'all' };
    }
    if (parts[0] === 'product' && parts[1]) {
      return { view: { name: 'product', productId: decodeURIComponent(parts[1]) } };
    }
    if (parts[0] === 'checkout') return { view: { name: 'checkout' } };
    if (parts[0] === 'showroom') return { view: { name: 'showroom' } };
    if (parts[0] === 'orders') return { view: { name: 'orders' } };
    return { view: { name: 'home' } };
  } catch {
    return { view: { name: 'home' } };
  }
}

export function buildHash(
  view: StoreView,
  category?: CategoryId | 'all'
): string {
  switch (view.name) {
    case 'home':
      return '#/';
    case 'shop':
      return category && category !== 'all' ? `#/shop/${category}` : '#/shop';
    case 'product':
      return `#/product/${encodeURIComponent(view.productId)}`;
    case 'checkout':
      return '#/checkout';
    case 'showroom':
      return '#/showroom';
    case 'orders':
      return '#/orders';
  }
}

export function getDocumentTitle(
  view: StoreView,
  selectedCategory: CategoryId | 'all'
): string {
  const base = `${STORE_INFO.name} — Thongju, Imphal`;
  switch (view.name) {
    case 'home':
      return `${STORE_INFO.name} — Curated Boutique & Home Finishing | Thongju, Imphal`;
    case 'shop': {
      const cat = selectedCategory === 'all' ? null : getCategoryById(selectedCategory);
      return cat ? `${cat.name} | ${base}` : `All Collections | ${base}`;
    }
    case 'product': {
      const p = getProductById(view.productId);
      return p ? `${p.name} | ${base}` : `Piece Not Found | ${base}`;
    }
    case 'checkout':
      return `Checkout | ${base}`;
    case 'showroom':
      return `Showroom & Contact | ${base}`;
    case 'orders':
      return `Your Orders | ${base}`;
  }
}
