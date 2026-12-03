import { describe, expect, it } from 'vitest';
import {
  STORAGE_KEYS,
  readBagStorage,
  readCheckoutDraft,
  readOrdersStorage,
  readStringArrayStorage,
  safeWriteStorage,
} from './storage';

describe('safe localStorage readers', () => {
  it('gracefully recovers from malformed JSON or wrong shapes', () => {
    window.localStorage.setItem(STORAGE_KEYS.bag, '{not-json');
    expect(readBagStorage()).toEqual([]);

    window.localStorage.setItem(STORAGE_KEYS.bag, JSON.stringify({ bad: true }));
    expect(readBagStorage()).toEqual([]);

    window.localStorage.setItem(
      STORAGE_KEYS.bag,
      JSON.stringify([
        { key: 'broken', quantity: 99 },
        {
          key: 'loktak-filigree-drops::22k-gold-ruby',
          productId: 'loktak-filigree-drops',
          variantId: '22k-gold-ruby',
          variantLabel: '22k Gold · Garnet',
          quantity: 2,
          unitPriceInr: 3450,
        },
      ])
    );
    expect(readBagStorage()).toHaveLength(1);
    expect(readBagStorage()[0].quantity).toBe(2);
  });

  it('filters non-string items from string array storage', () => {
    window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(['ok', 123, null]));
    expect(readStringArrayStorage(STORAGE_KEYS.wishlist)).toEqual(['ok']);
  });

  it('sanitizes orders storage and checkout draft defaults', () => {
    window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify([{ broken: true }]));
    expect(readOrdersStorage()).toEqual([]);

    safeWriteStorage(STORAGE_KEYS.checkoutDraft, {
      fulfillment: 'pickup',
      fullName: 'Thoiba',
      phone: '9862012345',
    });
    const draft = readCheckoutDraft();
    expect(draft.fulfillment).toBe('pickup');
    expect(draft.fullName).toBe('Thoiba');
    expect(draft.city).toBe('Imphal');
    expect(draft.stateName).toBe('Manipur');
  });
});
