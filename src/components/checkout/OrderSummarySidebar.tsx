import { useState } from 'react';
import { Tag } from 'lucide-react';
import { STORE_INFO, formatInr, getProductById } from '../../data/catalog';
import type { BagItem, FulfillmentMode, PaymentMethod } from '../../types/store';
import { SmartImage } from '../SmartImage';

interface OrderSummarySidebarProps {
  bag: BagItem[];
  bagSubtotalInr: number;
  promoCode: string;
  promoDiscountInr: number;
  fulfillment: FulfillmentMode;
  paymentMethod: PaymentMethod;
  shippingInr: number;
  grandTotalInr: number;
  onApplyPromo: (code: string) => { ok: boolean; message: string };
  onRemovePromo: () => void;
}

export function OrderSummarySidebar({
  bag,
  bagSubtotalInr,
  promoCode,
  promoDiscountInr,
  fulfillment,
  paymentMethod,
  shippingInr,
  grandTotalInr,
  onApplyPromo,
  onRemovePromo,
}: OrderSummarySidebarProps) {
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  const handleCheckoutPromo = () => {
    const res = onApplyPromo(promoInput);
    if (res.ok) {
      setPromoInput('');
      setPromoError('');
    } else {
      setPromoError(res.message);
    }
  };

  return (
    <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-md bg-[#FBF9F5] border border-[#1C1B19]/12 p-5 sm:p-6 space-y-5">
      <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">
        Order Summary
      </h2>

      <ul className="divide-y divide-[#1C1B19]/10 max-h-72 overflow-y-auto pr-1">
        {bag.map((item) => {
          const product = getProductById(item.productId);
          if (!product) return null;
          return (
            <li key={item.key} className="py-3 first:pt-0 flex items-center gap-3">
              <div className="w-16 aspect-[4/3] rounded-sm overflow-hidden bg-[#EFEAE0] shrink-0">
                <SmartImage
                  src={product.image}
                  alt={product.imageAlt}
                  objectPosition={product.imageObjectPosition}
                  scale={product.imageScale}
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#1C1B19] truncate">
                  {product.name}
                </p>
                <p className="text-xs text-[#625D55]">
                  {item.variantLabel} · Qty {item.quantity}
                </p>
              </div>
              <span className="font-mono text-sm tabular-nums text-[#1C1B19] shrink-0">
                {formatInr(item.unitPriceInr * item.quantity)}
              </span>
            </li>
          );
        })}
      </ul>

      {/* Inline Promo Code Support inside Checkout */}
      <div className="border-t border-[#1C1B19]/10 pt-4">
        {promoCode ? (
          <div className="flex items-center justify-between text-xs bg-[#EFEAE0] px-3 py-2.5 rounded-md">
            <span className="inline-flex items-center gap-1.5 text-[#2D5E2A] font-medium">
              <Tag className="w-3.5 h-3.5" />
              <span>{promoCode} applied (10% off)</span>
            </span>
            <button
              type="button"
              onClick={() => {
                onRemovePromo();
                setPromoError('');
              }}
              className="text-[#625D55] hover:text-[#1C1B19] underline cursor-pointer"
            >
              Remove
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder={`Promo code (${STORE_INFO.promoCode})`}
                aria-label="Checkout promo code"
                className="flex-1 h-10 px-3 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/15 text-base sm:text-xs text-[#1C1B19] placeholder:text-[#625D55]/75 focus:border-[#9A7B3E] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCheckoutPromo}
                className="h-10 px-4 rounded-md border border-[#1C1B19]/25 text-xs font-medium text-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#F6F3EC] transition-colors whitespace-nowrap cursor-pointer"
              >
                Apply
              </button>
            </div>
            {promoError && (
              <p className="text-[11px] text-[#9E2B20]">{promoError}</p>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-[#1C1B19]/10 pt-4 space-y-2 text-sm">
        <div className="flex justify-between text-[#625D55]">
          <span>Subtotal</span>
          <span className="font-mono tabular-nums">
            {formatInr(bagSubtotalInr)}
          </span>
        </div>

        {promoDiscountInr > 0 && (
          <div className="flex justify-between text-[#2D5E2A]">
            <span>Promo ({promoCode})</span>
            <span className="font-mono tabular-nums">
              −{formatInr(promoDiscountInr)}
            </span>
          </div>
        )}

        <div className="flex justify-between text-[#625D55]">
          <span>
            {fulfillment === 'pickup'
              ? 'Thongju Store Pickup'
              : 'Courier Shipping'}
          </span>
          <span className="font-mono tabular-nums text-[#2D5E2A]">
            {shippingInr === 0 ? 'FREE' : formatInr(shippingInr)}
          </span>
        </div>

        <div className="flex justify-between items-baseline font-semibold text-[#1C1B19] pt-3 border-t border-[#1C1B19]/10">
          <span>Total Payable (Incl. GST)</span>
          <span className="font-mono text-xl tabular-nums">
            {formatInr(grandTotalInr)}
          </span>
        </div>
      </div>

      <button
        type="submit"
        className="w-full h-12 rounded-md bg-[#1C1B19] text-[#F6F3EC] hover:bg-[#32302C] transition-colors text-sm font-medium cursor-pointer"
      >
        {paymentMethod === 'cod'
          ? `Confirm Demo Order · ${formatInr(grandTotalInr)}`
          : `Place Demo Order · ${formatInr(grandTotalInr)}`}
      </button>

      <p className="text-[11px] text-[#625D55] text-center">
        Demo order receipts are saved automatically in your local Order History.
      </p>
    </aside>
  );
}
