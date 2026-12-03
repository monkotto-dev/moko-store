import type { BagItem, FulfillmentMode, OrderRecord } from '../types/store';

export interface CheckoutDraft {
  fulfillment: FulfillmentMode;
  fullName: string;
  phone: string;
  email: string;
  addressLine: string;
  landmark: string;
  city: string;
  stateName: string;
  pincode: string;
  orderNote: string;
}

export interface ShowroomInquiryRecord {
  id: string;
  submittedAt: string;
  name: string;
  contact: string;
  topic: string;
  message: string;
}

export const STORAGE_KEYS = {
  bag: 'moko_store_bag_v1',
  wishlist: 'moko_store_wishlist_v1',
  orders: 'moko_store_orders_v1',
  promo: 'moko_store_promo_v1',
  recent: 'moko_store_recent_v1',
  checkoutDraft: 'moko_store_checkout_draft_v1',
  newsletter: 'moko_store_newsletter_v1',
  inquiries: 'moko_store_inquiries_v1',
} as const;

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function readRawJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return undefined;
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

export function safeWriteStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

function isValidBagItem(val: unknown): val is BagItem {
  if (!isRecord(val)) return false;
  return (
    typeof val.key === 'string' &&
    typeof val.productId === 'string' &&
    typeof val.variantId === 'string' &&
    typeof val.variantLabel === 'string' &&
    typeof val.quantity === 'number' &&
    Number.isFinite(val.quantity) &&
    val.quantity >= 1 &&
    val.quantity <= 20 &&
    typeof val.unitPriceInr === 'number' &&
    Number.isFinite(val.unitPriceInr) &&
    val.unitPriceInr >= 0
  );
}

export function readBagStorage(): BagItem[] {
  const parsed = readRawJson(STORAGE_KEYS.bag);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(isValidBagItem);
}

export function readStringArrayStorage(key: string): string[] {
  const parsed = readRawJson(key);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item): item is string => typeof item === 'string');
}

export function readStringStorage(key: string, fallback = ''): string {
  const parsed = readRawJson(key);
  return typeof parsed === 'string' ? parsed : fallback;
}

function isValidOrderRecord(val: unknown): val is OrderRecord {
  if (!isRecord(val)) return false;
  return (
    typeof val.orderNumber === 'string' &&
    typeof val.placedAt === 'string' &&
    (val.fulfillment === 'delivery' || val.fulfillment === 'pickup') &&
    (val.paymentMethod === 'upi' ||
      val.paymentMethod === 'card' ||
      val.paymentMethod === 'cod') &&
    typeof val.paymentDetailLabel === 'string' &&
    typeof val.customerName === 'string' &&
    typeof val.customerPhone === 'string' &&
    typeof val.customerEmail === 'string' &&
    typeof val.destinationSummary === 'string' &&
    Array.isArray(val.items) &&
    typeof val.totalInr === 'number' &&
    Number.isFinite(val.totalInr) &&
    typeof val.status === 'string'
  );
}

export function readOrdersStorage(): OrderRecord[] {
  const parsed = readRawJson(STORAGE_KEYS.orders);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(isValidOrderRecord);
}

const DEFAULT_CHECKOUT_DRAFT: CheckoutDraft = {
  fulfillment: 'delivery',
  fullName: '',
  phone: '',
  email: '',
  addressLine: '',
  landmark: '',
  city: 'Imphal',
  stateName: 'Manipur',
  pincode: '795003',
  orderNote: '',
};

export function readCheckoutDraft(): CheckoutDraft {
  const parsed = readRawJson(STORAGE_KEYS.checkoutDraft);
  if (!isRecord(parsed)) return { ...DEFAULT_CHECKOUT_DRAFT };
  return {
    fulfillment: parsed.fulfillment === 'pickup' ? 'pickup' : 'delivery',
    fullName: typeof parsed.fullName === 'string' ? parsed.fullName : '',
    phone: typeof parsed.phone === 'string' ? parsed.phone : '',
    email: typeof parsed.email === 'string' ? parsed.email : '',
    addressLine:
      typeof parsed.addressLine === 'string' ? parsed.addressLine : '',
    landmark: typeof parsed.landmark === 'string' ? parsed.landmark : '',
    city: typeof parsed.city === 'string' ? parsed.city : 'Imphal',
    stateName:
      typeof parsed.stateName === 'string' ? parsed.stateName : 'Manipur',
    pincode: typeof parsed.pincode === 'string' ? parsed.pincode : '795003',
    orderNote: typeof parsed.orderNote === 'string' ? parsed.orderNote : '',
  };
}

export function appendShowroomInquiry(
  inquiry: Omit<ShowroomInquiryRecord, 'id' | 'submittedAt'>
): ShowroomInquiryRecord {
  const parsed = readRawJson(STORAGE_KEYS.inquiries);
  const existing = Array.isArray(parsed) ? parsed : [];
  const record: ShowroomInquiryRecord = {
    id: `INQ-${Date.now().toString(36).toUpperCase()}`,
    submittedAt: new Date().toISOString(),
    ...inquiry,
  };
  safeWriteStorage(STORAGE_KEYS.inquiries, [record, ...existing].slice(0, 25));
  return record;
}
