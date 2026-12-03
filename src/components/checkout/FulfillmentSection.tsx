import { Copy, MapPin, Store, Truck } from 'lucide-react';
import { INDIAN_STATES, STORE_INFO, formatInr } from '../../data/catalog';
import type { FulfillmentMode } from '../../types/store';
import { PICKUP_DAYS, PICKUP_SLOTS } from './useCheckoutForm';

interface FulfillmentSectionProps {
  fulfillment: FulfillmentMode;
  onFulfillmentChange: (mode: FulfillmentMode) => void;
  netSubtotal: number;
  fullName: string;
  onFullNameChange: (v: string) => void;
  phone: string;
  onPhoneChange: (v: string) => void;
  email: string;
  onEmailChange: (v: string) => void;
  addressLine: string;
  onAddressLineChange: (v: string) => void;
  landmark: string;
  onLandmarkChange: (v: string) => void;
  city: string;
  onCityChange: (v: string) => void;
  stateName: string;
  onStateNameChange: (v: string) => void;
  pincode: string;
  onPincodeChange: (v: string) => void;
  pickupDay: string;
  onPickupDayChange: (v: string) => void;
  pickupSlot: string;
  onPickupSlotChange: (v: string) => void;
  orderNote: string;
  onOrderNoteChange: (v: string) => void;
  onCopyPickupAddress: () => void;
  errors: Record<string, string>;
}

export function FulfillmentSection({
  fulfillment,
  onFulfillmentChange,
  netSubtotal,
  fullName,
  onFullNameChange,
  phone,
  onPhoneChange,
  email,
  onEmailChange,
  addressLine,
  onAddressLineChange,
  landmark,
  onLandmarkChange,
  city,
  onCityChange,
  stateName,
  onStateNameChange,
  pincode,
  onPincodeChange,
  pickupDay,
  onPickupDayChange,
  pickupSlot,
  onPickupSlotChange,
  orderNote,
  onOrderNoteChange,
  onCopyPickupAddress,
  errors,
}: FulfillmentSectionProps) {
  return (
    <section className="rounded-md bg-[#FBF9F5] border border-[#1C1B19]/12 p-5 sm:p-6 space-y-5">
      <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">
        01. Delivery or Local Thongju Pickup
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          aria-pressed={fulfillment === 'delivery'}
          onClick={() => onFulfillmentChange('delivery')}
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
          onClick={() => onFulfillmentChange('pickup')}
          className={`p-4 rounded-md border text-left transition-colors cursor-pointer ${
            fulfillment === 'pickup'
              ? 'border-[#1C1B19] bg-[#1C1B19] text-[#F6F3EC]'
              : 'border-[#1C1B19]/18 bg-[#F6F3EC] text-[#1C1B19] hover:border-[#1C1B19]'
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <Store className="w-4 h-4" />
            <span
              className={`font-mono text-xs ${
                fulfillment === 'pickup' ? 'text-[#C9AF79]' : 'text-[#7D612D]'
              }`}
            >
              FREE
            </span>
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
            onChange={(e) => onFullNameChange(e.target.value)}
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
            onChange={(e) => onPhoneChange(e.target.value)}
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
            onChange={(e) => onEmailChange(e.target.value)}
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
              onChange={(e) => onAddressLineChange(e.target.value)}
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
              onChange={(e) => onLandmarkChange(e.target.value)}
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
              onChange={(e) => onCityChange(e.target.value)}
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
              onChange={(e) => onStateNameChange(e.target.value)}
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
              onChange={(e) => onPincodeChange(e.target.value.replace(/\D/g, ''))}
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
              onClick={onCopyPickupAddress}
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
                onChange={(e) => onPickupDayChange(e.target.value)}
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
                onChange={(e) => onPickupSlotChange(e.target.value)}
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
          onChange={(e) => onOrderNoteChange(e.target.value)}
          placeholder="e.g., Gift wrap jewellery, or include 35mm brass bolts"
          className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none"
        />
      </div>
    </section>
  );
}
