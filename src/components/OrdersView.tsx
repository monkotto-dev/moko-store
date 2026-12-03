import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  MapPin,
  Package,
  Printer,
  RotateCcw,
  Search,
  Store,
  Truck,
  XCircle,
} from 'lucide-react';
import { formatInr } from '../data/catalog';
import { useStore } from '../context/StoreContext';

type FulfillmentFilter = 'all' | 'delivery' | 'pickup';

export function OrdersView() {
  const { orders, openCategory, openProduct, cancelOrder, reorderFromOrder } =
    useStore();

  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FulfillmentFilter>('all');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [printingOrderNumber, setPrintingOrderNumber] = useState<string | null>(null);

  useEffect(() => {
    const onAfterPrint = () => setPrintingOrderNumber(null);
    window.addEventListener('afterprint', onAfterPrint);
    return () => window.removeEventListener('afterprint', onAfterPrint);
  }, []);

  const handlePrintOrder = (orderNumber: string) => {
    setPrintingOrderNumber(orderNumber);
    window.setTimeout(() => {
      window.print();
    }, 60);
  };

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (filterMode !== 'all' && order.fulfillment !== filterMode) return false;
      if (q) {
        const hay = [
          order.orderNumber,
          order.customerName,
          order.customerPhone,
          ...order.items.map((i) => i.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, query, filterMode]);

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-16">
      <div className="pb-8 border-b border-[#1C1B19]/10 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7D612D] mb-2">
            Order Receipts &amp; Tracking
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium text-[#1C1B19]">
            Your Orders
          </h1>
        </div>
        <span className="font-mono text-xs text-[#625D55] tabular-nums">
          {orders.length} {orders.length === 1 ? 'order' : 'orders'} saved locally
        </span>
      </div>

      {/* Order Lookup & Filter Controls */}
      {orders.length > 0 && (
        <div className="no-print mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="w-4 h-4 text-[#625D55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find by Order ID, item, or phone..."
              aria-label="Search orders"
              className="w-full h-10 pl-10 pr-3 rounded-md bg-[#FBF9F5] border border-[#1C1B19]/15 text-base sm:text-xs text-[#1C1B19] placeholder:text-[#625D55]/75 focus:border-[#9A7B3E] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'all', label: 'All Orders' },
                { id: 'delivery', label: 'Home Delivery' },
                { id: 'pickup', label: 'Thongju Pickup' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`px-3.5 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  filterMode === tab.id
                    ? 'bg-[#1C1B19] text-[#F6F3EC]'
                    : 'bg-[#EFEAE0] text-[#625D55] hover:text-[#1C1B19]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-md bg-[#FBF9F5] border border-[#1C1B19]/12 py-16 px-6 text-center">
          <Package className="w-8 h-8 text-[#9A7B3E] stroke-[1.5] mx-auto mb-3" />
          <h2 className="font-serif text-2xl text-[#1C1B19] mb-2">
            No orders placed yet
          </h2>
          <p className="text-sm text-[#625D55] max-w-md mx-auto mb-6">
            Orders completed via UPI, Card, or Cash on Delivery—whether for courier
            delivery or Thongju showroom pickup—will appear here with full INR
            receipts.
          </p>
          <button
            type="button"
            onClick={() => openCategory('all')}
            className="h-11 px-6 rounded-md bg-[#1C1B19] text-[#F6F3EC] text-sm font-medium hover:bg-[#32302C] cursor-pointer"
          >
            Explore Moko Store
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-md bg-[#FBF9F5] border border-[#1C1B19]/12 py-12 px-6 text-center">
          <p className="font-serif text-2xl text-[#1C1B19] mb-2">
            No orders match your filter
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilterMode('all');
            }}
            className="text-xs font-medium text-[#7D612D] underline underline-offset-4 cursor-pointer"
          >
            Show all orders
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => {
            const steps =
              order.fulfillment === 'pickup'
                ? ['Order Confirmed', 'Packing at Thongju', 'Ready for Pickup']
                : ['Order Confirmed', 'Packed in Imphal', 'Out for Delivery'];

            const completedStepIndex = /ready|out for delivery|delivered/i.test(order.status)
              ? 2
              : /packed|packing/i.test(order.status)
                ? 1
                : 0;
            const hideInPrint =
              printingOrderNumber !== null && printingOrderNumber !== order.orderNumber;

            return (
              <article
                key={order.orderNumber}
                data-print-hidden={hideInPrint ? 'true' : undefined}
                className="rounded-md bg-[#FBF9F5] border border-[#1C1B19]/12 overflow-hidden"
              >
                <div className="px-5 sm:px-6 py-4 bg-[#EFEAE0]/70 border-b border-[#1C1B19]/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="font-mono font-semibold text-[#1C1B19]">
                      {order.orderNumber}
                    </span>
                    <span className="text-[#625D55]">{order.placedAt}</span>
                    <span
                      className={`font-medium ${
                        order.cancelled ? 'text-[#9E2B20]' : 'text-[#2D5E2A]'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#1C1B19] tabular-nums">
                    {formatInr(order.totalInr)}
                  </span>
                </div>

                <div className="p-5 sm:p-6 space-y-5">
                  {/* Visual Progress Stepper */}
                  {!order.cancelled && (
                    <div className="grid grid-cols-3 gap-2 pb-4 border-b border-[#1C1B19]/10">
                      {steps.map((stepLabel, idx) => {
                        const completed = idx <= completedStepIndex;
                        return (
                          <div key={stepLabel} className="space-y-1.5">
                            <div
                              className={`h-1 rounded-full ${
                                completed ? 'bg-[#9A7B3E]' : 'bg-[#1C1B19]/12'
                              }`}
                            />
                            <p
                              className={`text-[11px] flex items-center gap-1 ${
                                completed
                                  ? 'text-[#1C1B19] font-medium'
                                  : 'text-[#625D55]'
                              }`}
                            >
                              {completed && (
                                <Check className="w-3 h-3 text-[#7D612D] shrink-0" />
                              )}
                              <span className="truncate">{stepLabel}</span>
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#625D55]">
                    <div className="flex items-start gap-2.5">
                      {order.fulfillment === 'pickup' ? (
                        <Store className="w-4 h-4 text-[#7D612D] shrink-0 mt-0.5" />
                      ) : (
                        <Truck className="w-4 h-4 text-[#7D612D] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="font-medium text-[#1C1B19] mb-0.5">
                          {order.fulfillment === 'pickup'
                            ? 'Local Store Pickup'
                            : 'Courier Delivery'}
                        </p>
                        <p>{order.destinationSummary}</p>
                        {order.pickupSlot && (
                          <p className="text-[#7D612D] mt-0.5">
                            Slot: {order.pickupSlot}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#7D612D] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-[#1C1B19] mb-0.5">
                          Payment &amp; Customer
                        </p>
                        <p>{order.paymentDetailLabel}</p>
                        <p>
                          {order.customerName} ·{' '}
                          <span className="font-mono">{order.customerPhone}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {order.orderNote && (
                    <p className="text-xs text-[#32302C] bg-[#F6F3EC] border border-[#1C1B19]/10 rounded px-3 py-2">
                      <strong className="font-medium text-[#1C1B19]">Note:</strong>{' '}
                      {order.orderNote}
                    </p>
                  )}

                  <ul className="divide-y divide-[#1C1B19]/10 border-t border-[#1C1B19]/10 pt-2">
                    {order.items.map((item) => (
                      <li
                        key={`${order.orderNumber}-${item.productId}-${item.variantLabel}`}
                        className="py-2.5 flex items-center justify-between gap-4 text-sm"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() => openProduct(item.productId)}
                            className="font-medium text-[#1C1B19] hover:text-[#7D612D] text-left cursor-pointer"
                          >
                            {item.name}
                          </button>
                          <p className="text-xs text-[#625D55]">
                            {item.variantLabel} · Qty {item.quantity}
                          </p>
                        </div>
                        <span className="font-mono tabular-nums text-[#1C1B19]">
                          {formatInr(item.unitPriceInr * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Order Actions */}
                  <div className="no-print pt-3 border-t border-[#1C1B19]/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => reorderFromOrder(order)}
                        className="h-9 px-3.5 rounded-md bg-[#1C1B19] text-[#F6F3EC] hover:bg-[#32302C] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reorder Items</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePrintOrder(order.orderNumber)}
                        className="h-9 px-3.5 rounded-md border border-[#1C1B19]/20 text-xs font-medium text-[#1C1B19] hover:border-[#1C1B19] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Receipt</span>
                      </button>
                    </div>

                    {!order.cancelled && (
                      confirmCancelId === order.orderNumber ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[#625D55]">Cancel this order?</span>
                          <button
                            type="button"
                            onClick={() => {
                              cancelOrder(order.orderNumber);
                              setConfirmCancelId(null);
                            }}
                            className="h-9 px-3 rounded-md bg-[#9E2B20] text-[#FBF9F5] hover:bg-[#7A1E15] text-xs font-medium cursor-pointer"
                          >
                            Confirm Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="h-9 px-3 rounded-md border border-[#1C1B19]/20 text-xs font-medium text-[#1C1B19] hover:border-[#1C1B19] cursor-pointer"
                          >
                            Keep
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(order.orderNumber)}
                          className="h-9 px-3 rounded-md text-xs font-medium text-[#9E2B20] hover:bg-[#9E2B20]/8 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel Order</span>
                        </button>
                      )
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
