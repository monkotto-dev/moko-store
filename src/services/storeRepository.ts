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
import {
  isSupabaseConfigured,
  syncInquiryToSupabase,
  syncNewsletterToSupabase,
  syncOrderToSupabase,
} from './supabaseClient';

/**
 * Persistence seam for Moko Store (ADR-0001).
 * Always persists locally for instant offline-resilient UX, and automatically
 * syncs orders, inquiries, and newsletter signups to Supabase when
 * VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are configured.
 */
export interface StoreRepository {
  isCloudSyncEnabled: () => boolean;

  loadBag: () => BagItem[];
  saveBag: (bag: BagItem[]) => void;

  loadWishlist: () => string[];
  saveWishlist: (wishlist: string[]) => void;

  loadOrders: () => OrderRecord[];
  saveOrders: (orders: OrderRecord[]) => void;
  recordOrder: (order: OrderRecord) => void;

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
  isCloudSyncEnabled: () => isSupabaseConfigured(),

  loadBag: readBagStorage,
  saveBag: (bag) => safeWriteStorage(STORAGE_KEYS.bag, bag),

  loadWishlist: () => readStringArrayStorage(STORAGE_KEYS.wishlist),
  saveWishlist: (wishlist) => safeWriteStorage(STORAGE_KEYS.wishlist, wishlist),

  loadOrders: readOrdersStorage,
  saveOrders: (orders) => safeWriteStorage(STORAGE_KEYS.orders, orders),
  recordOrder: (order) => {
    void syncOrderToSupabase(order);
  },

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
    void syncNewsletterToSupabase(email);
  },

  submitShowroomInquiry: (inquiry) => {
    const record = appendShowroomInquiry(inquiry);
    void syncInquiryToSupabase(inquiry);
    return record;
  },
};
