import { useRef, useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { STORE_INFO, formatInr, getProductById } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { SmartImage } from './SmartImage';

export function BagDrawer() {
  const {
    isBagOpen,
    setBagOpen,
    bag,
    bagCount,
    bagSubtotalInr,
    promoCode,
    promoDiscountInr,
    applyPromoCode,
    removePromoCode,
    updateBagQuantity,
    removeBagItem,
    clearBag,
    navigate,
    openProduct,
    openCategory,
  } = useStore();

  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, isBagOpen);

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  if (!isBagOpen) return null;

  const netSubtotal = Math.max(0, bagSubtotalInr - promoDiscountInr);
  const remainingForFreeShipping = Math.max(
    0,
    STORE_INFO.freeShippingThresholdInr - netSubtotal
  );
  const shippingProgressPct = Math.min(
    100,
    Math.round((netSubtotal / STORE_INFO.freeShippingThresholdInr) * 100)
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res);
    if (res.ok) setPromoInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#1C1B19]/45 backdrop-blur-[2px]"
        onClick={() => setBagOpen(false)}
      />

      {/* Drawer Panel */}
      <div
        ref={panelRef}
        className="relative z-10 w-full max-w-md bg-[#F6F3EC] h-full flex flex-col border-l border-[#1C1B19]/15 shadow-2xl"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#1C1B19]/10 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">
              Shopping Bag
            </h2>
            <p className="font-mono text-xs text-[#625D55] tabular-nums">
              {bagCount} {bagCount === 1 ? 'item' : 'items'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {bag.length > 1 && (
              <button
                type="button"
                onClick={clearBag}
                className="text-xs text-[#625D55] hover:text-[#9E2B20] underline underline-offset-4 px-2 py-1 cursor-pointer"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={() => setBagOpen(false)}
              aria-label="Close shopping bag"
              className="w-10 h-10 rounded-md flex items-center justify-center text-[#1C1B19] hover:bg-[#EFEAE0] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Free Delivery / Thongju Pickup Progress */}
        {bag.length > 0 && (
          <div className="px-6 py-3 bg-[#EFEAE0]/80 border-b border-[#1C1B19]/10 text-xs text-[#32302C]">
            {remainingForFreeShipping > 0 ? (
              <p>
                Add{' '}
                <span className="font-mono font-semibold text-[#1C1B19]">
                  {formatInr(remainingForFreeShipping)}
                </span>{' '}
                more for free courier delivery, or choose{' '}
                <strong className="font-semibold">free Thongju pickup</strong> at checkout.
              </p>
            ) : (
              <p className="text-[#2D5E2A] font-medium">
                Unlocked free delivery across Imphal &amp; India (or free Thongju pickup).
              </p>
            )}
            <div className="h-1 w-full bg-[#1C1B19]/10 rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-[#9A7B3E] transition-all duration-300"
                style={{ width: `${shippingProgressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {bag.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-8 h-8 text-[#9A7B3E] stroke-[1.5] mb-3" />
              <p className="font-serif text-2xl text-[#1C1B19] mb-2">
                Your bag is empty
              </p>
              <p className="text-sm text-[#625D55] max-w-xs mb-6">
                Explore handcrafted jewellery, clothing, architectural brass hardware,
                and home accents curated in Thongju.
              </p>
              <button
                type="button"
                onClick={() => openCategory('all')}
                className="h-10 px-5 rounded-md bg-[#1C1B19] text-[#F6F3EC] text-xs font-medium hover:bg-[#32302C] transition-colors cursor-pointer"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#1C1B19]/10">
              {bag.map((item) => {
                const product = getProductById(item.productId);
                if (!product) return null;
                return (
                  <li key={item.key} className="py-4 first:pt-0 flex gap-4">
                    <button
                      type="button"
                      onClick={() => openProduct(product.id)}
                      className="w-20 aspect-[4/3] rounded-sm overflow-hidden bg-[#EFEAE0] shrink-0 cursor-pointer"
                    >
                      <SmartImage
                        src={product.image}
                        alt={product.imageAlt}
                        objectPosition={product.imageObjectPosition}
                        scale={product.imageScale}
                      />
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openProduct(product.id)}
                          className="text-sm font-semibold text-[#1C1B19] hover:text-[#7D612D] text-left leading-snug cursor-pointer"
                        >
                          {product.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBagItem(item.key)}
                          aria-label={`Remove ${product.name}`}
                          className="text-[#625D55] hover:text-[#9E2B20] p-0.5 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-xs text-[#625D55] mt-0.5">
                        {item.variantLabel}
                      </p>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#1C1B19]/18 rounded-md bg-[#FBF9F5]">
                          <button
                            type="button"
                            onClick={() => updateBagQuantity(item.key, -1)}
                            aria-label="Decrease quantity"
                            className="w-9 h-9 flex items-center justify-center hover:bg-[#EFEAE0] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-mono text-xs tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateBagQuantity(item.key, 1)}
                            aria-label="Increase quantity"
                            className="w-9 h-9 flex items-center justify-center hover:bg-[#EFEAE0] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="font-mono text-sm font-medium text-[#1C1B19] tabular-nums">
                          {formatInr(item.unitPriceInr * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Summary & Checkout Footer */}
        {bag.length > 0 && (
          <div className="border-t border-[#1C1B19]/12 bg-[#FBF9F5] px-5 sm:px-6 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4">
            {/* Promo Code Input */}
            {promoCode ? (
              <div className="flex items-center justify-between text-xs bg-[#EFEAE0] px-3 py-2.5 rounded-md">
                <span className="inline-flex items-center gap-1.5 text-[#2D5E2A] font-medium">
                  <Tag className="w-3.5 h-3.5" />
                  <span>{promoCode} applied (10% off)</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    removePromoCode();
                    setPromoFeedback(null);
                  }}
                  className="text-[#625D55] hover:text-[#1C1B19] underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="space-y-1.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={`Promo code (try ${STORE_INFO.promoCode})`}
                    aria-label="Promo code"
                    className="flex-1 h-10 px-3 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/15 text-base sm:text-xs text-[#1C1B19] placeholder:text-[#625D55]/75 focus:border-[#9A7B3E] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-md border border-[#1C1B19]/25 text-xs font-medium text-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#F6F3EC] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoFeedback && !promoFeedback.ok && (
                  <p className="text-[11px] text-[#9E2B20]">{promoFeedback.message}</p>
                )}
              </form>
            )}

            {/* Totals */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#625D55]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatInr(bagSubtotalInr)}</span>
              </div>
              {promoDiscountInr > 0 && (
                <div className="flex justify-between text-[#2D5E2A]">
                  <span>Discount ({promoCode})</span>
                  <span className="font-mono tabular-nums">
                    −{formatInr(promoDiscountInr)}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-[#1C1B19] pt-2 border-t border-[#1C1B19]/10">
                <span>Estimated Total</span>
                <span className="font-mono text-base tabular-nums">
                  {formatInr(netSubtotal)}
                </span>
              </div>
              <p className="text-[11px] text-[#625D55]">
                Select Home Delivery or Free Thongju Pickup on the next step.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate({ name: 'checkout' })}
              className="w-full h-12 rounded-md bg-[#1C1B19] text-[#F6F3EC] hover:bg-[#32302C] transition-colors text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
