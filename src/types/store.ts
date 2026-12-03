export type CategoryId =
  | 'jewellery'
  | 'clothing'
  | 'hardware'
  | 'decor'
  | 'textiles'
  | 'kitchenware';

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  priceDeltaInr?: number;
  swatchHex?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: CategoryId;
  priceInr: number;
  shortDescription: string;
  story: string;
  material: string;
  dimensions: string;
  care: string;
  origin: string;
  inStock: boolean;
  featured?: boolean;
  note?: string;
  image: string;
  imageAlt: string;
  imageObjectPosition?: string;
  imageScale?: number;
  variants: ProductVariant[];
}

export interface BagItem {
  key: string;
  productId: string;
  variantId: string;
  variantLabel: string;
  quantity: number;
  unitPriceInr: number;
}

export type FulfillmentMode = 'delivery' | 'pickup';
export type PaymentMethod = 'upi' | 'card' | 'cod';

export interface ShippingDetails {
  fullName: string;
  phone: string;
  email: string;
  addressLine: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
}

export interface PickupDetails {
  fullName: string;
  phone: string;
  email: string;
  pickupDay: string;
  pickupSlot: string;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  sku: string;
  variantLabel: string;
  quantity: number;
  unitPriceInr: number;
  image: string;
}

export interface OrderRecord {
  orderNumber: string;
  placedAt: string;
  fulfillment: FulfillmentMode;
  paymentMethod: PaymentMethod;
  paymentDetailLabel: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  destinationSummary: string;
  pickupSlot?: string;
  items: OrderItemSnapshot[];
  subtotalInr: number;
  discountInr: number;
  shippingInr: number;
  totalInr: number;
  promoCode?: string;
  orderNote?: string;
  status: string;
  cancelled?: boolean;
}

export type StoreView =
  | { name: 'home' }
  | { name: 'shop' }
  | { name: 'product'; productId: string }
  | { name: 'checkout' }
  | { name: 'showroom' }
  | { name: 'orders' };

export type PriceBand = 'all' | 'under-2000' | '2000-5000' | 'above-5000';
export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export interface ToastItem {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}
