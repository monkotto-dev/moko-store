import { CheckCircle2, Printer } from 'lucide-react';
import { STORE_INFO, formatInr } from '../../data/catalog';
import type { OrderRecord } from '../../types/store';

interface OrderConfirmationViewProps {
  order: OrderRecord;
  onViewOrders: () => void;
  onContinueShopping: () => void;
}

export function OrderConfirmationView({
  order,
  onViewOrders,
  onContinueShopping,
}: OrderConfirmationViewProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-20">
      <div className="rounded-md bg-[#FBF9F5] border border-[#1C1B19]/12 p-6 sm:p-10 space-y-8">
        <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#1C1B19]/10">
          <div className="flex items-start gap-4">
            <CheckCircle2 className="w-9 h-9 text-[#2D5E2A] shrink-0 stroke-[1.75]" />
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#7D612D] mb-1">
                Order Confirmed · {order.orderNumber}
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
                Thank you, {order.customerName}
              </h1>
              <p className="text-sm text-[#625D55] mt-2">
                {order.fulfillment === 'pickup'
                  ? `Your pieces are being prepared at our ${STORE_INFO.addressLine1} showroom counter.`
                  : 'Your order is confirmed and being packed at our Thongju, Imphal studio for dispatch.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="no-print hidden sm:inline-flex h-9 px-3.5 rounded-md border border-[#1C1B19]/20 text-xs font-medium text-[#1C1B19] hover:border-[#1C1B19] items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Receipt</span>
          </button>
        </div>

        {/* Fulfillment & Payment Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 text-sm">
          <div className="rounded-md bg-[#EFEAE0]/60 p-4 space-y-1">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#7D612D]">
              {order.fulfillment === 'pickup'
                ? 'Local Store Pickup'
                : 'Delivery Destination'}
            </p>
            <p className="font-medium text-[#1C1B19]">
              {order.destinationSummary}
            </p>
            {order.pickupSlot && (
              <p className="text-xs text-[#625D55]">
                Pickup Window: {order.pickupSlot}
              </p>
            )}
            <p className="text-xs text-[#625D55] font-mono pt-1">
              {order.customerPhone}
            </p>
          </div>

          <div className="rounded-md bg-[#EFEAE0]/60 p-4 space-y-1">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#7D612D]">
              Payment Summary
            </p>
            <p className="font-medium text-[#1C1B19]">
              {order.paymentDetailLabel}
            </p>
            <p className="font-mono text-lg font-medium text-[#1C1B19] tabular-nums pt-1">
              {formatInr(order.totalInr)}
            </p>
            <p className="text-xs text-[#2D5E2A] font-medium">
              Status: {order.status}
            </p>
          </div>
        </div>

        {order.orderNote && (
          <div className="rounded-md border border-[#1C1B19]/10 bg-[#F6F3EC] px-4 py-3 text-xs text-[#32302C]">
            <span className="font-semibold text-[#1C1B19]">Order Note: </span>
            {order.orderNote}
          </div>
        )}

        {/* Items */}
        <div className="space-y-3">
          <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-[#625D55]">
            Items Ordered ({order.items.reduce((s, i) => s + i.quantity, 0)})
          </h2>
          <ul className="divide-y divide-[#1C1B19]/10 border-y border-[#1C1B19]/10">
            {order.items.map((item) => (
              <li
                key={`${item.productId}-${item.variantLabel}`}
                className="py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <p className="font-medium text-[#1C1B19]">
                    {item.name}{' '}
                    <span className="font-mono text-xs text-[#625D55]">
                      × {item.quantity}
                    </span>
                  </p>
                  <p className="text-xs text-[#625D55]">{item.variantLabel}</p>
                </div>
                <span className="font-mono tabular-nums text-[#1C1B19]">
                  {formatInr(item.unitPriceInr * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="no-print flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onViewOrders}
            className="h-11 px-6 rounded-md bg-[#1C1B19] text-[#F6F3EC] hover:bg-[#32302C] text-sm font-medium cursor-pointer"
          >
            View Order History
          </button>
          <button
            type="button"
            onClick={onContinueShopping}
            className="h-11 px-5 rounded-md border border-[#1C1B19]/20 text-[#1C1B19] hover:border-[#1C1B19] text-sm font-medium cursor-pointer"
          >
            Continue Shopping
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="sm:hidden h-11 px-5 rounded-md border border-[#1C1B19]/20 text-[#1C1B19] text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
}
