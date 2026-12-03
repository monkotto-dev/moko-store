import type { OrderRecord } from '../types/store';
import type { ShowroomInquiryRecord } from '../utils/storage';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export function getSupabaseConfig(
  env: Record<string, string | undefined> = import.meta.env
): SupabaseConfig | null {
  const url = env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '');
  const anonKey = env.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export function isSupabaseConfigured(
  env: Record<string, string | undefined> = import.meta.env
): boolean {
  return getSupabaseConfig(env) !== null;
}

async function postSupabase(
  path: string,
  body: unknown,
  config: SupabaseConfig,
  fetchImpl: typeof fetch = fetch
): Promise<boolean> {
  try {
    const res = await fetchImpl(`${config.url}/rest/v1/${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncOrderToSupabase(
  order: OrderRecord,
  config = getSupabaseConfig(),
  fetchImpl: typeof fetch = fetch
): Promise<boolean> {
  if (!config) return false;
  const payload = {
    p_order: {
      orderNumber: order.orderNumber,
      fulfillment: order.fulfillment,
      paymentMethod: order.paymentMethod,
      paymentDetailLabel: order.paymentDetailLabel,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail,
      destinationSummary: order.destinationSummary,
      pickupSlot: order.pickupSlot ?? null,
      subtotalInr: order.subtotalInr,
      discountInr: order.discountInr,
      shippingInr: order.shippingInr,
      totalInr: order.totalInr,
      promoCode: order.promoCode ?? null,
      orderNote: order.orderNote ?? null,
      status: order.status,
    },
    p_items: order.items.map((item) => ({
      productId: item.productId,
      sku: item.sku,
      name: item.name,
      variantLabel: item.variantLabel,
      quantity: item.quantity,
      unitPriceInr: item.unitPriceInr,
    })),
  };
  return postSupabase('rpc/create_guest_order', payload, config, fetchImpl);
}

export async function syncInquiryToSupabase(
  inquiry: Omit<ShowroomInquiryRecord, 'id' | 'submittedAt'>,
  config = getSupabaseConfig(),
  fetchImpl: typeof fetch = fetch
): Promise<boolean> {
  if (!config) return false;
  return postSupabase(
    'showroom_inquiries',
    {
      name: inquiry.name,
      contact: inquiry.contact,
      topic: inquiry.topic,
      message: inquiry.message,
    },
    config,
    fetchImpl
  );
}

export async function syncNewsletterToSupabase(
  email: string,
  config = getSupabaseConfig(),
  fetchImpl: typeof fetch = fetch
): Promise<boolean> {
  if (!config) return false;
  return postSupabase('newsletter_subscribers', { email }, config, fetchImpl);
}
