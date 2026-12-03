import { describe, expect, it } from 'vitest';
import { buildHash, getDocumentTitle, parseHashLocation } from './hashRouter';

describe('hashRouter', () => {
  it('parses valid hash routes and falls back cleanly on unknown routes', () => {
    expect(parseHashLocation('')).toEqual({ view: { name: 'home' } });
    expect(parseHashLocation('#/shop/hardware')).toEqual({
      view: { name: 'shop' },
      category: 'hardware',
    });
    expect(parseHashLocation('#/shop/unknown')).toEqual({
      view: { name: 'shop' },
      category: 'all',
    });
    expect(parseHashLocation('#/product/loktak-filigree-drops')).toEqual({
      view: { name: 'product', productId: 'loktak-filigree-drops' },
    });
    expect(parseHashLocation('#/checkout')).toEqual({ view: { name: 'checkout' } });
    expect(parseHashLocation('#/nonexistent')).toEqual({ view: { name: 'home' } });
  });

  it('builds canonical hash URLs and route document titles', () => {
    expect(buildHash({ name: 'shop' }, 'jewellery')).toBe('#/shop/jewellery');
    expect(buildHash({ name: 'shop' }, 'all')).toBe('#/shop');
    expect(buildHash({ name: 'product', productId: 'a b' })).toBe('#/product/a%20b');
    expect(getDocumentTitle({ name: 'shop' }, 'hardware')).toContain(
      'Home Finishing Hardware'
    );
    expect(getDocumentTitle({ name: 'checkout' }, 'all')).toContain('Checkout');
  });
});
