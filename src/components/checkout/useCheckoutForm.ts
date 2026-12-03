import { useEffect, useRef, useState } from 'react';
import { STORE_INFO, getProductById } from '../../data/catalog';
import { useStore } from '../../context/StoreContext';
import { storeRepository } from '../../services/storeRepository';
import type {
  FulfillmentMode,
  OrderRecord,
  PaymentMethod,
} from '../../types/store';
import {
  generateUniqueOrderNumber,
  isValidCardExpiry,
  isValidEmail,
  isValidIndianMobile,
  isValidIndianPincode,
  isValidUpiId,
  luhnCheck,
} from '../../utils/validation';

export const PICKUP_DAYS = [
  'Today (Ready in 2 hrs)',
  'Tomorrow',
  'This Weekend',
] as const;

export const PICKUP_SLOTS = [
  '10:30 AM – 1:00 PM',
  '1:00 PM – 4:00 PM',
  '4:00 PM – 7:00 PM',
] as const;

export const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'] as const;

export function useCheckoutForm() {
  const {
    bag,
    bagSubtotalInr,
    promoCode,
    promoDiscountInr,
    orders,
    placeOrder,
    showToast,
  } = useStore();

  const formTopRef = useRef<HTMLDivElement>(null);
  const initialDraft = useRef(storeRepository.loadCheckoutDraft()).current;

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

  // Simulated payment fields (never persisted to storage)
  const [upiApp, setUpiApp] = useState<string>(UPI_APPS[0]);
  const [upiId, setUpiId] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    storeRepository.saveCheckoutDraft({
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

  const netSubtotal = Math.max(0, bagSubtotalInr - promoDiscountInr);
  const shippingInr =
    fulfillment === 'pickup' || netSubtotal >= STORE_INFO.freeShippingThresholdInr
      ? 0
      : STORE_INFO.standardShippingInr;
  const grandTotalInr = netSubtotal + shippingInr;

  const copyPickupAddress = async () => {
    try {
      await navigator.clipboard.writeText(STORE_INFO.fullAddress);
      showToast('Copied Thongju showroom address');
    } catch {
      showToast(STORE_INFO.fullAddress);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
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

    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');

    placeOrder(order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return {
    formTopRef,
    fulfillment,
    setFulfillment,
    paymentMethod,
    setPaymentMethod,
    fullName,
    setFullName,
    phone,
    setPhone,
    email,
    setEmail,
    orderNote,
    setOrderNote,
    addressLine,
    setAddressLine,
    landmark,
    setLandmark,
    city,
    setCity,
    stateName,
    setStateName,
    pincode,
    setPincode,
    pickupDay,
    setPickupDay,
    pickupSlot,
    setPickupSlot,
    upiApp,
    setUpiApp,
    upiId,
    setUpiId,
    cardName,
    setCardName,
    cardNumber,
    setCardNumber,
    cardExpiry,
    setCardExpiry,
    cardCvv,
    setCardCvv,
    errors,
    netSubtotal,
    shippingInr,
    grandTotalInr,
    copyPickupAddress,
    handleSubmit,
  };
}
