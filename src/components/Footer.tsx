import { useState } from 'react';
import { CATEGORIES, STORE_INFO } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { storeRepository } from '../services/storeRepository';
import { isValidEmail } from '../utils/validation';

export function Footer() {
  const { navigate, openCategory, showToast } = useStore();
  const [emailInput, setEmailInput] = useState('');
  const [subscribed, setSubscribed] = useState(() =>
    storeRepository.isNewsletterSubscribed()
  );
  const [emailError, setEmailError] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim();
    if (!isValidEmail(cleaned)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    storeRepository.subscribeNewsletter(cleaned);
    setEmailError('');
    setSubscribed(true);
    setEmailInput('');
    showToast('Subscribed to Moko Store new arrival notes.');
  };

  return (
    <footer className="bg-[#1C1B19] text-[#E6E2D8] border-t border-[#1C1B19]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#F6F3EC]/12">
          {/* Brand Summary + Quiet Newsletter */}
          <div className="lg:col-span-4 space-y-4">
            <p className="font-serif text-2xl font-semibold text-[#F6F3EC]">
              {STORE_INFO.name}
            </p>
            <p className="text-sm text-[#B8B2A6] leading-relaxed max-w-xs">
              Curated jewellery, handwoven clothing, solid brass home finishing
              hardware, decorative objects, textiles, and dining essentials.
            </p>

            {/* Quiet Dispatches Signup */}
            <div className="pt-2 max-w-xs">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#C9AF79] mb-2">
                New Arrivals &amp; Studio Drops
              </p>
              {subscribed ? (
                <p className="text-xs text-[#D9C7A3]">
                  You’re on the list for small-batch releases from Thongju.
                </p>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-1.5" noValidate>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="Email address"
                      aria-label="Email for Moko Store new arrivals"
                      className="flex-1 min-w-0 h-10 px-3 rounded-md bg-[#2A2825] border border-[#F6F3EC]/15 text-base sm:text-xs text-[#F6F3EC] placeholder:text-[#9C968B] focus:border-[#C9AF79] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-10 px-4 rounded-md bg-[#F6F3EC] text-[#1C1B19] hover:bg-[#EFEAE0] text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Join
                    </button>
                  </div>
                  {emailError && (
                    <p className="text-[11px] text-[#E6A39B]">{emailError}</p>
                  )}
                </form>
              )}
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-[#C9AF79] mb-4">
              Departments
            </h2>
            <ul className="space-y-2.5 text-sm text-[#D7D2C8]">
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <button
                    type="button"
                    onClick={() => openCategory(category.id)}
                    className="hover:text-[#F6F3EC] transition-colors cursor-pointer"
                  >
                    {category.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Navigation */}
          <div className="lg:col-span-2">
            <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-[#C9AF79] mb-4">
              Storefront
            </h2>
            <ul className="space-y-2.5 text-sm text-[#D7D2C8]">
              <li>
                <button
                  type="button"
                  onClick={() => openCategory('all')}
                  className="hover:text-[#F6F3EC] transition-colors cursor-pointer"
                >
                  All Products
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'showroom' })}
                  className="hover:text-[#F6F3EC] transition-colors cursor-pointer"
                >
                  Showroom &amp; Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'orders' })}
                  className="hover:text-[#F6F3EC] transition-colors cursor-pointer"
                >
                  Track Orders
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'checkout' })}
                  className="hover:text-[#F6F3EC] transition-colors cursor-pointer"
                >
                  Checkout
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Us Address */}
          <div className="lg:col-span-3">
            <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-[#C9AF79] mb-4">
              Contact Us
            </h2>
            <address className="not-italic text-sm text-[#D7D2C8] space-y-2">
              <p className="font-medium text-[#F6F3EC]">{STORE_INFO.name}</p>
              <p>{STORE_INFO.addressLine1}</p>
              <p>{STORE_INFO.addressLine2}</p>
              <p className="pt-1 font-mono text-xs text-[#D7D2C8]">
                <a
                  href={`tel:${STORE_INFO.phone.replace(/\s+/g, '')}`}
                  className="hover:text-[#F6F3EC] underline-offset-4 hover:underline"
                >
                  {STORE_INFO.phone}
                </a>
              </p>
              <p className="text-xs text-[#B8B2A6]">
                <a
                  href={`mailto:${STORE_INFO.email}`}
                  className="hover:text-[#F6F3EC] underline-offset-4 hover:underline"
                >
                  {STORE_INFO.email}
                </a>
              </p>
              <p className="pt-1 text-xs text-[#B8B2A6]">
                {STORE_INFO.hoursWeekday} · {STORE_INFO.hoursSunday}
              </p>
            </address>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#9C968B]">
          <p>© {new Date().getFullYear()} {STORE_INFO.name} · {STORE_INFO.addressLine1}</p>
          <p>Prices inclusive of GST · UPI, Card &amp; Cash on Delivery</p>
        </div>
      </div>
    </footer>
  );
}
