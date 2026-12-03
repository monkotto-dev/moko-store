import { describe, expect, it, vi } from 'vitest';
import type { OrderRecord } from '../types/store';
import {
  getSupabaseConfig,
  syncInquiryToSupabase,
  syncNewsletterToSupabase,
  syncOrderToSupabase,
} from './supabaseClient';

const SAMPLE_ORDER: OrderRecord = {
  orderNumber: 'MOKO-4242',
  placedAt: '3 Dec 2026, 10:00 AM',
  fulfillment: 'pickup',
  paymentMethod: 'cod',
  paymentDetailLabel: 'Pay at Thongju Pickup Counter (COD)',
  customerName: 'Thoiba Ningthoujam',
  customerPhone: '9862012345',
  customerEmail: 'thoiba@example.com',
  destinationSummary: 'Moko Store, Thongju, Imphal - 795003, Manipur',
  pickupSlot: 'Today (Ready in 2 hrs) · 1:00 PM – 4:00 PM',
  items: [
    {
      productId: 'knurled-brass-cabinet-pull',
      name: 'Sovereign Knurled Solid Brass T-Pull',
      sku: 'MK-HDW-01',
      variantLabel: '160 mm · Antique Brass',
      quantity: 2,
      unitPriceInr: 1450,
      image: 'mock.webp',
    },
  ],
  subtotalInr: 2900,
  discountInr: 0,
  shippingInr: 0,
  totalInr: 2900,
  status: 'Confirmed — Preparing for Thongju Pickup',
};

describe('supabaseClient Milestone 2 sync', () => {
  it('stays disabled gracefully when env variables are unset', async () => {
    expect(getSupabaseConfig({})).toBeNull();
    expect(await syncOrderToSupabase(SAMPLE_ORDER, null)).toBe(false);
    expect(
      await syncInquiryToSupabase(
        { name: 'Test', contact: '9862012345', topic: 'General', message: 'Hi' },
        null
      )
    ).toBe(false);
    expect(await syncNewsletterToSupabase('test@example.com', null)).toBe(false);
  });

  it('posts atomic guest order RPC and inquiry/newsletter payloads when configured', async () => {
    const mockFetch = vi.fn().mockResolvedValue({ ok: true }) as unknown as typeof fetch;
    const cfg = { url: 'https://demo.supabase.co', anonKey: 'anon-test-key' };

    const okOrder = await syncOrderToSupabase(SAMPLE_ORDER, cfg, mockFetch);
    expect(okOrder).toBe(true);
    expect(mockFetch).toHaveBeenCalledWith(
      'https://demo.supabase.co/rest/v1/rpc/create_guest_order',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          apikey: 'anon-test-key',
          Authorization: 'Bearer anon-test-key',
        }),
      })
    );

    const okInq = await syncInquiryToSupabase(
      { name: 'Sanatomba', contact: '9862011122', topic: 'Bulk Hardware', message: '12 levers' },
      cfg,
      mockFetch
    );
    expect(okInq).toBe(true);

    const okNews = await syncNewsletterToSupabase('shopper@mokostore.in', cfg, mockFetch);
    expect(okNews).toBe(true);
  });
});
