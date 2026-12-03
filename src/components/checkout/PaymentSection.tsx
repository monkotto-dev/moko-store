import { Banknote, CreditCard, Smartphone } from 'lucide-react';
import { formatInr } from '../../data/catalog';
import type { FulfillmentMode, PaymentMethod } from '../../types/store';
import { formatCardNumber, formatExpiry } from '../../utils/validation';
import { UPI_APPS } from './useCheckoutForm';

interface PaymentSectionProps {
  fulfillment: FulfillmentMode;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  grandTotalInr: number;
  upiApp: string;
  onUpiAppChange: (app: string) => void;
  upiId: string;
  onUpiIdChange: (v: string) => void;
  cardName: string;
  onCardNameChange: (v: string) => void;
  cardNumber: string;
  onCardNumberChange: (v: string) => void;
  cardExpiry: string;
  onCardExpiryChange: (v: string) => void;
  cardCvv: string;
  onCardCvvChange: (v: string) => void;
  errors: Record<string, string>;
}

export function PaymentSection({
  fulfillment,
  paymentMethod,
  onPaymentMethodChange,
  grandTotalInr,
  upiApp,
  onUpiAppChange,
  upiId,
  onUpiIdChange,
  cardName,
  onCardNameChange,
  cardNumber,
  onCardNumberChange,
  cardExpiry,
  onCardExpiryChange,
  cardCvv,
  onCardCvvChange,
  errors,
}: PaymentSectionProps) {
  return (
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
              onClick={() => onPaymentMethodChange(method.id)}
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
                onClick={() => onUpiAppChange(app)}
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
              onChange={(e) => onUpiIdChange(e.target.value)}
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
              onChange={(e) => onCardNameChange(e.target.value)}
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
              onChange={(e) => onCardNumberChange(formatCardNumber(e.target.value))}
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
              onChange={(e) => onCardExpiryChange(formatExpiry(e.target.value))}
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
              onChange={(e) => onCardCvvChange(e.target.value.replace(/\D/g, ''))}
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
  );
}
