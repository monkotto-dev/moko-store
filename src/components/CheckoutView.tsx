import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Copy,
  CreditCard,
  Info,
  MapPin,
  Printer,
  Smartphone,
  Store,
  Tag,
  Truck,
} from 'lucide-react';
import {
  INDIAN_STATES,
  STORE_INFO,
  formatInr,
  getProductById,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type {
  FulfillmentMode,
  OrderRecord,
  PaymentMethod,
} from '../types/store';
import {
  STORAGE_KEYS,
  readCheckoutDraft,
  safeWriteStorage,
} from '../utils/storage';
import {
  formatCardNumber,
  formatExpiry,
  generateUniqueOrderNumber,
  isValidCardExpiry,
  isValidEmail,
  isValidIndianMobile,
  isValidIndianPincode,
  isValidUpiId,
  luhnCheck,
} from '../utils/validation';
import { SmartImage } from './SmartImage';

const PICKUP_DAYS = ['Today (Ready in 2 hrs)', 'Tomorrow', 'This Weekend'] as const;
const PICKUP_SLOTS = [
  '10:30 AM – 1:00 PM',
  '1:00 PM – 4:00 PM',
  '4:00 PM – 7:00 PM',
] as const;
const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'] as const;

export function CheckoutView() {
  const {
    bag,
    bagSubtotalInr,
    promoCode,
    promoDiscountInr,
    applyPromoCode,
    removePromoCode,
    orders,
    latestOrder,
    setLatestOrder,
    placeOrder,
    navigate,
    openCategory,
    showToast,
  } = useStore();

  const formTopRef = useRef<HTMLDivElement>(null);
  const initialDraft = useRef(readCheckoutDraft()).current;

  const [fulfillment, setFulfillment] = useState<FulfillmentMode>(
    initialDraft.fulfillment
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');

  // Shared contact (non-sensitive fields persisted as checkout draft)
  const [fullName, setFullName] = useState(initialDraft.fullName);
  const [phone, setPhone] = useState(initialDraft.phone);
  const [email, setEmail] = useState(initialDraft.email);
  const [orderNote, setOrderNote] = useState(initialDraft.orderNote);

  // Delivery fields
  const [addressLine, setAddressLine] = useState(initialDraft.addressLine);
  const [landmark, setLandmark] = useState(initialDraft.landmark);
  const [city, setCity] = useState(initialDraft.city);
  const [stateName, setStateName] = useState<string>(initialDraft.stateName);
  const [pincode, setPincode] = useState(initialDraft.pincode);

  // Local pickup fields
  const [pickupDay, setPickupDay] = useState<string>(PICKUP_DAYS[0]);
  const [pickupSlot, setPickupSlot] = useState<string>(PICKUP_SLOTS[1]);

  // Payment fields (NEVER persisted to localStorage)
  const [upiApp, setUpiApp] = useState<string>(UPI_APPS[0]);
  const [upiId, setUpiId] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Promo input inside Checkout
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Persist non-sensitive contact & shipping draft
  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.checkoutDraft, {
      fulfillment,
      fullName,
      phone,
      email,
      addressLine,
      landmark,
      city,
      stateName,
      pincode,
      orderNote,
    });
  }, [
    fulfillment,
    fullName,
    phone,
    email,
    addressLine,
    landmark,
    city,
    stateName,
    pincode,
    orderNote,
  ]);

  const copyPickupAddress = async () => {
    try {
      await navigator.clipboard.writeText(STORE_INFO.fullAddress);
      showToast('Copied Thongju showroom address');
    } catch {
      showToast(STORE_INFO.fullAddress);
    }
  };

  // Order Confirmation State
  if (latestOrder && bag.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-20">
        <div className="rounded-md bg-[#FBF9F5] border border-[#1C1B19]/12 p-6 sm:p-10 space-y-8">
          <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#1C1B19]/10">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="w-9 h-9 text-[#2D5E2A] shrink-0 stroke-[1.75]" />
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#7D612D] mb-1">
                  Order Confirmed · {latestOrder.orderNumber}
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
                  Thank you, {latestOrder.customerName}
                </h1>
                <p className="text-sm text-[#625D55] mt-2">
                  {latestOrder.fulfillment === 'pickup'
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
                {latestOrder.fulfillment === 'pickup'
                  ? 'Local Store Pickup'
                  : 'Delivery Destination'}
              </p>
              <p className="font-medium text-[#1C1B19]">
                {latestOrder.destinationSummary}
              </p>
              {latestOrder.pickupSlot && (
                <p className="text-xs text-[#625D55]">
                  Pickup Window: {latestOrder.pickupSlot}
                </p>
              )}
              <p className="text-xs text-[#625D55] font-mono pt-1">
                {latestOrder.customerPhone}
              </p>
            </div>

            <div className="rounded-md bg-[#EFEAE0]/60 p-4 space-y-1">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#7D612D]">
                Payment Summary
              </p>
              <p className="font-medium text-[#1C1B19]">
                {latestOrder.paymentDetailLabel}
              </p>
              <p className="font-mono text-lg font-medium text-[#1C1B19] tabular-nums pt-1">
                {formatInr(latestOrder.totalInr)}
              </p>
              <p className="text-xs text-[#2D5E2A] font-medium">
                Status: {latestOrder.status}
              </p>
            </div>
          </div>

          {latestOrder.orderNote && (
            <div className="rounded-md border border-[#1C1B19]/10 bg-[#F6F3EC] px-4 py-3 text-xs text-[#32302C]">
              <span className="font-semibold text-[#1C1B19]">Order Note: </span>
              {latestOrder.orderNote}
            </div>
          )}

          {/* Items */}
          <div className="space-y-3">
            <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-[#625D55]">
              Items Ordered ({latestOrder.items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
            <ul className="divide-y divide-[#1C1B19]/10 border-y border-[#1C1B19]/10">
              {latestOrder.items.map((item) => (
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
              onClick={() => {
                setLatestOrder(null);
                navigate({ name: 'orders' });
              }}
              className="h-11 px-6 rounded-md bg-[#1C1B19] text-[#F6F3EC] hover:bg-[#32302C] text-sm font-medium cursor-pointer"
            >
              View Order History
            </button>
            <button
              type="button"
              onClick={() => {
                setLatestOrder(null);
                openCategory('all');
              }}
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

  // Empty Bag Guard
  if (bag.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#1C1B19] mb-3">
          Your bag is currently empty
        </h1>
        <p className="text-sm text-[#625D55] mb-6">
          Add pieces from Moko Store before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => openCategory('all')}
          className="h-11 px-6 rounded-md bg-[#1C1B19] text-[#F6F3EC] text-sm font-medium cursor-pointer"
        >
          Browse Catalog
        </button>
      </div>
    );
  }

  const netSubtotal = Math.max(0, bagSubtotalInr - promoDiscountInr);
  const shippingInr =
    fulfillment === 'pickup' || netSubtotal >= STORE_INFO.freeShippingThresholdInr
      ? 0
      : STORE_INFO.standardShippingInr;
  const grandTotalInr = netSubtotal + shippingInr;

  const handleCheckoutPromo = () => {
    const res = applyPromoCode(promoInput);
    if (res.ok) {
      setPromoInput('');
      setPromoError('');
    } else {
      setPromoError(res.message);
    }
  };

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!fullName.trim()) nextErrors.fullName = 'Please enter your full name.';
    if (!isValidIndianMobile(phone)) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address for your receipt.';
    }

    if (fulfillment === 'delivery') {
      if (!addressLine.trim()) {
        nextErrors.addressLine = 'Enter house number, street, or locality.';
      }
      if (!city.trim()) nextErrors.city = 'Enter your city or town.';
      if (!isValidIndianPincode(pincode)) {
        nextErrors.pincode = 'Enter a valid 6-digit Indian PIN code.';
      }
    }

    if (paymentMethod === 'upi') {
      if (!isValidUpiId(upiId)) {
        nextErrors.upiId = 'Enter a valid UPI ID (for example: name@okaxis).';
      }
    } else if (paymentMethod === 'card') {
      if (!cardName.trim()) nextErrors.cardName = 'Enter name on card.';
      if (!luhnCheck(cardNumber)) {
        nextErrors.cardNumber = 'Enter a valid card number.';
      }
      if (!isValidCardExpiry(cardExpiry)) {
        nextErrors.cardExpiry = 'Enter a valid future expiry (MM/YY).';
      }
      if (!/^\d{3,4}$/.test(cardCvv)) {
        nextErrors.cardCvv = 'Enter 3 or 4 digit CVV.';
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const orderNumber = generateUniqueOrderNumber(orders.map((o) => o.orderNumber));
    const items = bag.map((item) => {
      const product = getProductById(item.productId);
      return {
        productId: item.productId,
        name: product?.name ?? 'Moko Piece',
        sku: product?.sku ?? 'MK-ITEM',
        variantLabel: item.variantLabel,
        quantity: item.quantity,
        unitPriceInr: item.unitPriceInr,
        image: product?.image ?? '',
      };
    });

    const paymentDetailLabel =
      paymentMethod === 'upi'
        ? `UPI (${upiApp} · ${upiId.trim()})`
        : paymentMethod === 'card'
          ? `Card ending •••• ${cardNumber.replace(/\D/g, '').slice(-4)}`
          : fulfillment === 'pickup'
            ? 'Pay at Thongju Pickup Counter (COD)'
            : 'Cash on Delivery (Pay at Doorstep)';

    const order: OrderRecord = {
      orderNumber,
      placedAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      fulfillment,
      paymentMethod,
      paymentDetailLabel,
      customerName: fullName.trim(),
      customerPhone: phone.trim(),
      customerEmail: email.trim(),
      destinationSummary:
        fulfillment === 'pickup'
          ? STORE_INFO.fullAddress
          : `${addressLine.trim()}${landmark.trim() ? `, ${landmark.trim()}` : ''}, ${city.trim()}, ${stateName} - ${pincode.trim()}`,
      pickupSlot:
        fulfillment === 'pickup' ? `${pickupDay} · ${pickupSlot}` : undefined,
      items,
      subtotalInr: bagSubtotalInr,
      discountInr: promoDiscountInr,
      shippingInr,
      totalInr: grandTotalInr,
      promoCode: promoCode || undefined,
      orderNote: orderNote.trim() || undefined,
      status:
        fulfillment === 'pickup'
          ? 'Confirmed — Preparing for Thongju Pickup'
          : 'Confirmed — Preparing Shipment',
    };

    // Clear sensitive card inputs immediately on order creation
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');

    placeOrder(order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const errorCount = Object.keys(errors).length;

  return (
    <div
      ref={formTopRef}
      className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-14"
    >
      <button
        type="button"
        onClick={() => openCategory('all')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#625D55] hover:text-[#1C1B19] mb-5 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Continue Shopping</span>
      </button>

      <div className="pb-6 sm:pb-8 border-b border-[#1C1B19]/10 mb-6 sm:mb-8">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7D612D] mb-2">
          INR Checkout · MVP Preview
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-medium text-[#1C1B19]">
          Complete Your Order
        </h1>
      </div>

      {/* Transparent MVP Demo Checkout Disclosure */}
      <div className="mb-6 rounded-md bg-[#EFEAE0]/80 border border-[#9A7B3E]/35 px-4 py-3 flex items-start gap-3 text-xs text-[#32302C]">
        <Info className="w-4 h-4 text-[#7D612D] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="font-semibold text-[#1C1B19]">Demo Storefront Checkout:</strong>{' '}
          No real payment is charged. Orders are saved locally in your browser
          for previewing receipts and tracking—please do not enter real live
          bank card credentials.
        </p>
      </div>

      {errorCount > 0 && (
        <div
          role="alert"
          className="mb-6 rounded-md bg-[#9E2B20]/8 border border-[#9E2B20]/30 px-4 py-3.5 flex items-start gap-3 text-sm text-[#7A1E15]"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#9E2B20]" />
          <div>
            <p className="font-semibold">
              Please review {errorCount} highlighted{' '}
              {errorCount === 1 ? 'field' : 'fields'} below before placing your
              order.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={validateAndSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
      >
        {/* Left: Checkout Steps */}
        <div className="lg:col-span-7 space-y-6 sm:space-y-8">
          {/* 1. Fulfillment Selector */}
          <section className="rounded-md bg-[#FBF9F5] border border-[#1C1B19]/12 p-5 sm:p-6 space-y-5">
            <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">
              01. Delivery or Local Thongju Pickup
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={fulfillment === 'delivery'}
                onClick={() => setFulfillment('delivery')}
                className={`p-4 rounded-md border text-left transition-colors cursor-pointer ${
                  fulfillment === 'delivery'
                    ? 'border-[#1C1B19] bg-[#1C1B19] text-[#F6F3EC]'
                    : 'border-[#1C1B19]/18 bg-[#F6F3EC] text-[#1C1B19] hover:border-[#1C1B19]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Truck className="w-4 h-4" />
                  <span className="font-mono text-xs">
                    {netSubtotal >= STORE_INFO.freeShippingThresholdInr
                      ? 'FREE'
                      : formatInr(STORE_INFO.standardShippingInr)}
                  </span>
                </div>
                <p className="text-sm font-semibold">Home Delivery</p>
                <p
                  className={`text-xs mt-0.5 ${
                    fulfillment === 'delivery' ? 'text-[#D7D2C8]' : 'text-[#625D55]'
                  }`}
                >
                  Imphal &amp; Pan-India tracked courier
                </p>
              </button>

              <button
                type="button"
                aria-pressed={fulfillment === 'pickup'}
                onClick={() => setFulfillment('pickup')}
                className={`p-4 rounded-md border text-left transition-colors cursor-pointer ${
                  fulfillment === 'pickup'
                    ? 'border-[#1C1B19] bg-[#1C1B19] text-[#F6F3EC]'
                    : 'border-[#1C1B19]/18 bg-[#F6F3EC] text-[#1C1B19] hover:border-[#1C1B19]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Store className="w-4 h-4" />
                  <span className="font-mono text-xs text-[#C9AF79]">FREE</span>
                </div>
                <p className="text-sm font-semibold">Local Store Pickup</p>
                <p
                  className={`text-xs mt-0.5 ${
                    fulfillment === 'pickup' ? 'text-[#D7D2C8]' : 'text-[#625D55]'
                  }`}
                >
                  Thongju, Imphal - 795003
                </p>
              </button>
            </div>

            {/* Contact Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-full-name"
                  className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="checkout-full-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Thoiba Ningthoujam"
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'err-fullName' : undefined}
                  className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none"
                />
                {errors.fullName && (
                  <p id="err-fullName" className="text-xs text-[#9E2B20] mt-1">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                >
                  Mobile Number (+91) *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98620 00000"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'err-phone' : undefined}
                  className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm font-mono focus:border-[#9A7B3E] focus:outline-none"
                />
                {errors.phone && (
                  <p id="err-phone" className="text-xs text-[#9E2B20] mt-1">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                >
                  Email for Receipt *
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'err-email' : undefined}
                  className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none"
                />
                {errors.email && (
                  <p id="err-email" className="text-xs text-[#9E2B20] mt-1">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            {/* Conditional Delivery Address vs Thongju Pickup Details */}
            {fulfillment === 'delivery' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#1C1B19]/10">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                  >
                    Street Address / Locality *
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    autoComplete="street-address"
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    placeholder="House No., Leikai / Street, Area"
                    aria-invalid={Boolean(errors.addressLine)}
                    aria-describedby={errors.addressLine ? 'err-addressLine' : undefined}
                    className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none"
                  />
                  {errors.addressLine && (
                    <p id="err-addressLine" className="text-xs text-[#9E2B20] mt-1">
                      {errors.addressLine}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-landmark"
                    className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                  >
                    Landmark (Optional)
                  </label>
                  <input
                    id="checkout-landmark"
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Near Canchipur / Thongju Bridge"
                    className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                  >
                    City / Town *
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? 'err-city' : undefined}
                    className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none"
                  />
                  {errors.city && (
                    <p id="err-city" className="text-xs text-[#9E2B20] mt-1">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-state"
                    className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                  >
                    State / UT *
                  </label>
                  <select
                    id="checkout-state"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full h-11 px-3 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="checkout-pincode"
                    className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                  >
                    PIN Code *
                  </label>
                  <input
                    id="checkout-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="795003"
                    aria-invalid={Boolean(errors.pincode)}
                    aria-describedby={errors.pincode ? 'err-pincode' : undefined}
                    className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm font-mono focus:border-[#9A7B3E] focus:outline-none"
                  />
                  {errors.pincode && (
                    <p id="err-pincode" className="text-xs text-[#9E2B20] mt-1">
                      {errors.pincode}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="pt-3 border-t border-[#1C1B19]/10 space-y-4">
                <div className="rounded-md bg-[#EFEAE0]/80 border border-[#9A7B3E]/30 p-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#7D612D] shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-semibold text-[#1C1B19]">
                        Pickup Counter: {STORE_INFO.fullAddress}
                      </p>
                      <p className="text-xs text-[#625D55] mt-1">
                        {STORE_INFO.hoursWeekday} · {STORE_INFO.hoursSunday}. Show your
                        Order ID at the Thongju desk—hardware &amp; jewellery items are
                        packed for instant inspection.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={copyPickupAddress}
                    aria-label="Copy Thongju pickup address"
                    className="h-9 px-2.5 rounded border border-[#1C1B19]/15 bg-[#FBF9F5] text-xs text-[#1C1B19] hover:border-[#1C1B19] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Copy</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="checkout-pickup-day"
                      className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                    >
                      Preferred Pickup Day
                    </label>
                    <select
                      id="checkout-pickup-day"
                      value={pickupDay}
                      onChange={(e) => setPickupDay(e.target.value)}
                      className="w-full h-11 px-3 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none"
                    >
                      {PICKUP_DAYS.map((day) => (
                        <option key={day} value={day}>
                          {day}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-pickup-slot"
                      className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                    >
                      Pickup Time Window
                    </label>
                    <select
                      id="checkout-pickup-slot"
                      value={pickupSlot}
                      onChange={(e) => setPickupSlot(e.target.value)}
                      className="w-full h-11 px-3 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none"
                    >
                      {PICKUP_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Optional Order / Finishing Instructions */}
            <div className="pt-3 border-t border-[#1C1B19]/10">
              <label
                htmlFor="checkout-order-note"
                className="block text-xs font-medium text-[#1C1B19] mb-1.5"
              >
                Delivery or Hardware Note (Optional)
              </label>
              <input
                id="checkout-order-note"
                type="text"
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="e.g., Gift wrap jewellery, or include 35mm brass bolts"
                className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none"
              />
            </div>
          </section>

          {/* 2. Payment Method Selector */}
          <section className="rounded-md bg-[#FBF9F5] border border-[#1C1B19]/12 p-5 sm:p-6 space-y-5">
            <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">
              02. Payment Method (INR · Simulated)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  {
                    id: 'upi',
                    label: 'UPI',
                    sub: 'GPay, PhonePe, Paytm',
                    icon: Smartphone,
                  },
                  {
                    id: 'card',
                    label: 'Credit / Debit Card',
                    sub: 'Visa, Mastercard, RuPay',
                    icon: CreditCard,
                  },
                  {
                    id: 'cod',
                    label: 'Cash on Delivery',
                    sub: fulfillment === 'pickup' ? 'Pay at Thongju Desk' : 'Pay at Doorstep',
                    icon: Banknote,
                  },
                ] as const
              ).map((method) => {
                const Icon = method.icon;
                const active = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPaymentMethod(method.id)}
                    className={`p-4 rounded-md border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1C1B19] bg-[#1C1B19] text-[#F6F3EC]'
                        : 'border-[#1C1B19]/18 bg-[#F6F3EC] text-[#1C1B19] hover:border-[#1C1B19]'
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-2" />
                    <p className="text-sm font-semibold">{method.label}</p>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        active ? 'text-[#D7D2C8]' : 'text-[#625D55]'
                      }`}
                    >
                      {method.sub}
                    </p>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'upi' && (
              <div className="space-y-4 pt-2">
                <div className="flex flex-wrap gap-2">
                  {UPI_APPS.map((app) => (
                    <button
                      key={app}
                      type="button"
                      aria-pressed={upiApp === app}
                      onClick={() => setUpiApp(app)}
                      className={`px-3.5 py-2 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                        upiApp === app
                          ? 'border-[#9A7B3E] bg-[#9A7B3E]/15 text-[#1C1B19]'
                          : 'border-[#1C1B19]/15 bg-[#F6F3EC] text-[#625D55] hover:text-[#1C1B19]'
                      }`}
                    >
                      {app}
                    </button>
                  ))}
                </div>
                <div>
                  <label
                    htmlFor="checkout-upi-id"
                    className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                  >
                    Your UPI ID ({upiApp}) *
                  </label>
                  <input
                    id="checkout-upi-id"
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis or 9862000000@ybl"
                    aria-invalid={Boolean(errors.upiId)}
                    aria-describedby={errors.upiId ? 'err-upiId' : undefined}
                    className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm font-mono focus:border-[#9A7B3E] focus:outline-none"
                  />
                  {errors.upiId && (
                    <p id="err-upiId" className="text-xs text-[#9E2B20] mt-1">
                      {errors.upiId}
                    </p>
                  )}
                </div>
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-card-name"
                    className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                  >
                    Name on Card (Test / Demo) *
                  </label>
                  <input
                    id="checkout-card-name"
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="Full name as printed on card"
                    aria-invalid={Boolean(errors.cardName)}
                    aria-describedby={errors.cardName ? 'err-cardName' : undefined}
                    className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none"
                  />
                  {errors.cardName && (
                    <p id="err-cardName" className="text-xs text-[#9E2B20] mt-1">
                      {errors.cardName}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-card-number"
                    className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                  >
                    Card Number (Demo — e.g. 4242 4242 4242 4242) *
                  </label>
                  <input
                    id="checkout-card-number"
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="4242 4242 4242 4242"
                    aria-invalid={Boolean(errors.cardNumber)}
                    aria-describedby={errors.cardNumber ? 'err-cardNumber' : undefined}
                    className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm font-mono focus:border-[#9A7B3E] focus:outline-none"
                  />
                  {errors.cardNumber && (
                    <p id="err-cardNumber" className="text-xs text-[#9E2B20] mt-1">
                      {errors.cardNumber}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-card-expiry"
                    className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                  >
                    Expiry (MM/YY) *
                  </label>
                  <input
                    id="checkout-card-expiry"
                    type="text"
                    inputMode="numeric"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                    placeholder="08/29"
                    aria-invalid={Boolean(errors.cardExpiry)}
                    aria-describedby={errors.cardExpiry ? 'err-cardExpiry' : undefined}
                    className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm font-mono focus:border-[#9A7B3E] focus:outline-none"
                  />
                  {errors.cardExpiry && (
                    <p id="err-cardExpiry" className="text-xs text-[#9E2B20] mt-1">
                      {errors.cardExpiry}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-card-cvv"
                    className="block text-xs font-medium text-[#1C1B19] mb-1.5"
                  >
                    CVV *
                  </label>
                  <input
                    id="checkout-card-cvv"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                    placeholder="123"
                    aria-invalid={Boolean(errors.cardCvv)}
                    aria-describedby={errors.cardCvv ? 'err-cardCvv' : undefined}
                    className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm font-mono focus:border-[#9A7B3E] focus:outline-none"
                  />
                  {errors.cardCvv && (
                    <p id="err-cardCvv" className="text-xs text-[#9E2B20] mt-1">
                      {errors.cardCvv}
                    </p>
                  )}
                </div>
              </div>
            )}

            {paymentMethod === 'cod' && (
              <div className="rounded-md bg-[#EFEAE0]/80 p-4 text-sm text-[#32302C]">
                <p className="font-medium text-[#1C1B19]">
                  Pay{' '}
                  <span className="font-mono tabular-nums">
                    {formatInr(grandTotalInr)}
                  </span>{' '}
                  upon {fulfillment === 'pickup' ? 'pickup at Thongju' : 'delivery'}
                </p>
                <p className="text-xs text-[#625D55] mt-1">
                  Zero COD surcharge. Cash or QR UPI payment accepted at handover.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right: Sticky Order Summary */}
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
                    removePromoCode();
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
      </form>
    </div>
  );
}
