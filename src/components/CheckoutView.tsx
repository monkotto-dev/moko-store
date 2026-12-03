import { AlertCircle, ArrowLeft, Info } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { storeRepository } from '../services/storeRepository';
import { FulfillmentSection } from './checkout/FulfillmentSection';
import { OrderConfirmationView } from './checkout/OrderConfirmationView';
import { OrderSummarySidebar } from './checkout/OrderSummarySidebar';
import { PaymentSection } from './checkout/PaymentSection';
import { useCheckoutForm } from './checkout/useCheckoutForm';

export function CheckoutView() {
  const {
    bag,
    bagSubtotalInr,
    promoCode,
    promoDiscountInr,
    applyPromoCode,
    removePromoCode,
    latestOrder,
    setLatestOrder,
    navigate,
    openCategory,
  } = useStore();

  const form = useCheckoutForm();

  if (latestOrder && bag.length === 0) {
    return (
      <OrderConfirmationView
        order={latestOrder}
        onViewOrders={() => {
          setLatestOrder(null);
          navigate({ name: 'orders' });
        }}
        onContinueShopping={() => {
          setLatestOrder(null);
          openCategory('all');
        }}
      />
    );
  }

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

  const errorCount = Object.keys(form.errors).length;

  return (
    <div
      ref={form.formTopRef}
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

      <div className="pb-6 sm:pb-8 border-b border-[#1C1B19]/10 mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7D612D] mb-2">
            INR Checkout · MVP Preview
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium text-[#1C1B19]">
            Complete Your Order
          </h1>
        </div>
        <ol
          aria-label="Checkout steps"
          className="flex items-center gap-3 text-xs font-mono text-[#625D55]"
        >
          <li className="text-[#1C1B19] font-medium">01 Fulfillment</li>
          <li aria-hidden="true">·</li>
          <li className="text-[#1C1B19] font-medium">02 Payment</li>
          <li aria-hidden="true">·</li>
          <li>03 Receipt</li>
        </ol>
      </div>

      {/* Transparent MVP Demo Checkout Disclosure */}
      <div className="mb-6 rounded-md bg-[#EFEAE0]/80 border border-[#9A7B3E]/35 px-4 py-3 flex items-start gap-3 text-xs text-[#32302C]">
        <Info className="w-4 h-4 text-[#7D612D] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="font-semibold text-[#1C1B19]">Demo Storefront Checkout:</strong>{' '}
          No real payment is charged.{' '}
          {storeRepository.isCloudSyncEnabled()
            ? 'Orders are recorded in Moko Store’s order database and your browser history—please do not enter real live bank card credentials.'
            : 'Orders are saved locally in your browser for previewing receipts and tracking—please do not enter real live bank card credentials.'}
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
        onSubmit={form.handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
      >
        <div className="lg:col-span-7 space-y-6 sm:space-y-8">
          <FulfillmentSection
            fulfillment={form.fulfillment}
            onFulfillmentChange={form.setFulfillment}
            netSubtotal={form.netSubtotal}
            fullName={form.fullName}
            onFullNameChange={form.setFullName}
            phone={form.phone}
            onPhoneChange={form.setPhone}
            email={form.email}
            onEmailChange={form.setEmail}
            addressLine={form.addressLine}
            onAddressLineChange={form.setAddressLine}
            landmark={form.landmark}
            onLandmarkChange={form.setLandmark}
            city={form.city}
            onCityChange={form.setCity}
            stateName={form.stateName}
            onStateNameChange={form.setStateName}
            pincode={form.pincode}
            onPincodeChange={form.setPincode}
            pickupDay={form.pickupDay}
            onPickupDayChange={form.setPickupDay}
            pickupSlot={form.pickupSlot}
            onPickupSlotChange={form.setPickupSlot}
            orderNote={form.orderNote}
            onOrderNoteChange={form.setOrderNote}
            onCopyPickupAddress={form.copyPickupAddress}
            errors={form.errors}
          />

          <PaymentSection
            fulfillment={form.fulfillment}
            paymentMethod={form.paymentMethod}
            onPaymentMethodChange={form.setPaymentMethod}
            grandTotalInr={form.grandTotalInr}
            upiApp={form.upiApp}
            onUpiAppChange={form.setUpiApp}
            upiId={form.upiId}
            onUpiIdChange={form.setUpiId}
            cardName={form.cardName}
            onCardNameChange={form.setCardName}
            cardNumber={form.cardNumber}
            onCardNumberChange={form.setCardNumber}
            cardExpiry={form.cardExpiry}
            onCardExpiryChange={form.setCardExpiry}
            cardCvv={form.cardCvv}
            onCardCvvChange={form.setCardCvv}
            errors={form.errors}
          />
        </div>

        <OrderSummarySidebar
          bag={bag}
          bagSubtotalInr={bagSubtotalInr}
          promoCode={promoCode}
          promoDiscountInr={promoDiscountInr}
          fulfillment={form.fulfillment}
          paymentMethod={form.paymentMethod}
          shippingInr={form.shippingInr}
          grandTotalInr={form.grandTotalInr}
          onApplyPromo={applyPromoCode}
          onRemovePromo={removePromoCode}
        />
      </form>
    </div>
  );
}
