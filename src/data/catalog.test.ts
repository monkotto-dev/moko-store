import { describe, expect, it } from 'vitest';
import { CATEGORIES, INDIAN_STATES, PRODUCTS, formatInr } from './catalog';

describe('catalog integrity', () => {
  it('includes all 28 Indian states and 8 Union Territories with no duplicates', () => {
    const unique = new Set(INDIAN_STATES);
    expect(INDIAN_STATES).toHaveLength(36);
    expect(unique.size).toBe(36);
    expect(unique.has('Manipur')).toBe(true);
    expect(unique.has('Uttarakhand')).toBe(true);
    expect(unique.has('Andhra Pradesh')).toBe(true);
    expect(unique.has('Chandigarh')).toBe(true);
    expect(unique.has('Ladakh')).toBe(true);
    expect(unique.has('Puducherry')).toBe(true);
  });

  it('ensures all products map to valid categories and have variants', () => {
    const validCategories = new Set(CATEGORIES.map((c) => c.id));
    expect(PRODUCTS.length).toBeGreaterThanOrEqual(18);
    for (const product of PRODUCTS) {
      expect(validCategories.has(product.category)).toBe(true);
      expect(product.variants.length).toBeGreaterThanOrEqual(1);
      expect(product.priceInr).toBeGreaterThan(0);
    }
  });

  it('formats INR amounts with en-IN grouping', () => {
    expect(formatInr(3450)).toBe('₹3,450');
    expect(formatInr(125000)).toBe('₹1,25,000');
  });
});
