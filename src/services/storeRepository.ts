import type { BagItem, OrderRecord } from '../types/store';
import {
  type CheckoutDraft,
  STORAGE_KEYS,
  type ShowroomInquiryRecord,
  appendShowroomInquiry,
  readBagStorage,
  readCheckoutDraft,
  readOrdersStorage,
  readStringArrayStorage,
  readStringStorage,
  safeWriteStorage,
} from '../utils/storage';

/**
 * Persistence seam for Moko Store (ADR-0001).
 * Milestone 1 is backed by validated localStorage; Milestone 2 swaps
 * orders, inquiries, and newsletter persistence to Supabase here
 * without changing UI components.
 */
export interface StoreRepository {
  loadBag: () => BagItem[];
  saveBag: (bag: BagItem[]) => void;

  loadWishlist: () => string[];
  saveWishlist: (wishlist: string[]) => void;

  loadOrders: () => OrderRecord[];
  saveOrders: (orders: OrderRecord[]) => void;

  loadPromoCode: () => string;
  savePromoCode: (code: string) => void;

  loadRecentlyViewed: () => string[];
  saveRecentlyViewed: (ids: string[]) => void;

  loadCheckoutDraft: () => CheckoutDraft;
  saveCheckoutDraft: (draft: CheckoutDraft) => void;

  isNewsletterSubscribed: () => boolean;
  subscribeNewsletter: (email: string) => void;

  submitShowroomInquiry: (
    inquiry: Omit<ShowroomInquiryRecord, 'id' | 'submittedAt'>
  ) => ShowroomInquiryRecord;
}

export const storeRepository: StoreRepository = {
  loadBag: readBagStorage,
  saveBag: (bag) => safeWriteStorage(STORAGE_KEYS.bag, bag),

  loadWishlist: () => readStringArrayStorage(STORAGE_KEYS.wishlist),
  saveWishlist: (wishlist) => safeWriteStorage(STORAGE_KEYS.wishlist, wishlist),

  loadOrders: readOrdersStorage,
  saveOrders: (orders) => safeWriteStorage(STORAGE_KEYS.orders, orders),

  loadPromoCode: () => readStringStorage(STORAGE_KEYS.promo, ''),
  savePromoCode: (code) => safeWriteStorage(STORAGE_KEYS.promo, code),

  loadRecentlyViewed: () => readStringArrayStorage(STORAGE_KEYS.recent),
  saveRecentlyViewed: (ids) => safeWriteStorage(STORAGE_KEYS.recent, ids),

  loadCheckoutDraft: readCheckoutDraft,
  saveCheckoutDraft: (draft) => safeWriteStorage(STORAGE_KEYS.checkoutDraft, draft),

  isNewsletterSubscribed: () => {
    try {
      return Boolean(window.localStorage.getItem(STORAGE_KEYS.newsletter));
    } catch {
      return false;
    }
  },
  subscribeNewsletter: (email) => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.newsletter, email);
    } catch {
      // ignore storage quota issues
    }
  },

  submitShowroomInquiry: appendShowroomInquiry,
};
