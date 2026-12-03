import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Mail,
  MapPin,
  Phone,
  Wrench,
} from 'lucide-react';
import { CATEGORIES, STORE_INFO } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { storeRepository } from '../services/storeRepository';
import { SmartImage } from './SmartImage';

const STORE_FAQS = [
  {
    q: 'How fast is Local Store Pickup at Thongju, Imphal?',
    a: 'In-stock jewellery, clothing, decor, textiles, and standard brass hardware orders are packed within 2 hours during showroom hours. Simply show your MOKO order number at our Thongju, Imphal - 795003 counter.',
  },
  {
    q: 'Do you supply bulk home-finishing hardware for whole houses or builders?',
    a: 'Yes. Architects, contractors, and homeowners in Manipur can request trade pricing for matched sets of solid brass door levers, cabinet T-pulls, and fluted drawer knobs using the inquiry form above.',
  },
  {
    q: 'What payment methods and shipping rates apply across India?',
    a: 'We accept UPI, Credit/Debit Cards, and Cash on Delivery (zero COD surcharge). Courier delivery is free on orders above ₹2,500 (₹180 below threshold), and Thongju local pickup is always free.',
  },
  {
    q: 'Can I exchange clothing sizes or hardware finishes?',
    a: 'Unworn garments and unused, uninstalled brass hardware can be exchanged within 7 days either directly at our Thongju showroom or by courier.',
  },
] as const;

export function ShowroomView() {
  const { openCategory, showToast } = useStore();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [topic, setTopic] = useState('General Store Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const hardwareImg = CATEGORIES.find((c) => c.id === 'hardware')!;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(STORE_INFO.fullAddress);
      showToast('Copied Thongju, Imphal - 795003 address');
    } catch {
      showToast(STORE_INFO.fullAddress);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) {
      setError('Please complete your name, phone or email, and message.');
      return;
    }
    storeRepository.submitShowroomInquiry({
      name: name.trim(),
      contact: contact.trim(),
      topic,
      message: message.trim(),
    });
    setError('');
    setSubmitted(true);
    showToast(
      storeRepository.isCloudSyncEnabled()
        ? 'Inquiry sent to Moko Store, Thongju.'
        : 'Inquiry saved locally (MVP preview).'
    );
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-16 space-y-14">
      {/* Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center pb-12 border-b border-[#1C1B19]/10">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7D612D]">
            Visit &amp; Contact Us
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium text-[#1C1B19] leading-tight">
            Moko Store Showroom — Thongju, Imphal
          </h1>
          <p className="text-sm sm:text-base text-[#625D55] leading-relaxed">
            Whether you are selecting solid brass hardware for a new home build,
            trying on handwoven garments, or choosing heirloom filigree jewellery
            for a family occasion, our showroom desk in Thongju welcomes walk-ins,
            trade appointments, and same-day online order pickups.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => openCategory('hardware')}
              className="h-11 px-5 rounded-md bg-[#1C1B19] text-[#F6F3EC] hover:bg-[#32302C] text-sm font-medium cursor-pointer"
            >
              Browse Home Hardware
            </button>
            <button
              type="button"
              onClick={() => openCategory('all')}
              className="h-11 px-5 rounded-md border border-[#1C1B19]/20 text-[#1C1B19] hover:border-[#1C1B19] text-sm font-medium cursor-pointer"
            >
              View Full Catalog
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 aspect-[4/3] rounded-md overflow-hidden bg-[#EFEAE0] border border-[#1C1B19]/10">
          <SmartImage
            src={hardwareImg.image}
            alt="Solid brass architectural hardware sample display at Moko Store Thongju"
            loading="eager"
          />
        </div>
      </div>

      {/* Address + Contact Form Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-start">
        {/* Left: Official Contact Details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-md bg-[#FBF9F5] border border-[#1C1B19]/12 p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">
                Contact &amp; Showroom Details
              </h2>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="h-8 px-2.5 rounded border border-[#1C1B19]/15 bg-[#F6F3EC] text-xs font-medium text-[#1C1B19] hover:border-[#1C1B19] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Address</span>
              </button>
            </div>

            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#7D612D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#625D55] mb-1">
                    Contact Us Address
                  </p>
                  <p className="font-semibold text-[#1C1B19] text-base">
                    {STORE_INFO.name}
                  </p>
                  <p className="text-[#32302C]">{STORE_INFO.addressLine1}</p>
                  <p className="text-[#625D55]">{STORE_INFO.addressLine2}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 border-t border-[#1C1B19]/10">
                <Clock className="w-5 h-5 text-[#7D612D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#625D55] mb-1">
                    Showroom &amp; Pickup Hours
                  </p>
                  <p className="text-[#1C1B19]">{STORE_INFO.hoursWeekday}</p>
                  <p className="text-[#625D55]">{STORE_INFO.hoursSunday}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 border-t border-[#1C1B19]/10">
                <Phone className="w-5 h-5 text-[#7D612D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#625D55] mb-1">
                    Phone Desk
                  </p>
                  <p className="font-mono text-[#1C1B19]">
                    <a
                      href={`tel:${STORE_INFO.phone.replace(/\s+/g, '')}`}
                      className="hover:text-[#7D612D] underline-offset-4 hover:underline"
                    >
                      {STORE_INFO.phone}
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 pt-4 border-t border-[#1C1B19]/10">
                <Mail className="w-5 h-5 text-[#7D612D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-[#625D55] mb-1">
                    Email
                  </p>
                  <p className="text-[#1C1B19]">
                    <a
                      href={`mailto:${STORE_INFO.email}`}
                      className="hover:text-[#7D612D] underline-offset-4 hover:underline"
                    >
                      {STORE_INFO.email}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-md bg-[#EFEAE0]/80 border border-[#1C1B19]/10 p-6 flex items-start gap-3.5">
            <Wrench className="w-5 h-5 text-[#7D612D] shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-[#1C1B19] mb-1">
                Home Builders &amp; Bulk Hardware Quotes
              </p>
              <p className="text-[#625D55] leading-relaxed">
                Furnishing an entire residence or boutique hotel in Imphal? Send
                your door and cabinet counts for trade pricing on solid brass
                levers, T-pulls, and fluted knobs.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Contact Inquiry Form */}
        <div className="lg:col-span-7 rounded-md bg-[#FBF9F5] border border-[#1C1B19]/12 p-6 sm:p-8">
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1B19] mb-2">
            Write to Our Thongju Team
          </h2>
          <p className="text-sm text-[#625D55] mb-6">
            Ask about custom sizing, hardware finish samples, bulk home-finishing
            orders, or local pickup readiness.
          </p>

          {submitted ? (
            <div className="rounded-md bg-[#EFEAE0]/70 border border-[#2D5E2A]/25 p-6 space-y-3">
              <div className="flex items-center gap-2.5 text-[#2D5E2A] font-medium">
                <CheckCircle2 className="w-5 h-5" />
                <span>Message received</span>
              </div>
              <p className="text-sm text-[#32302C]">
                Thank you, <strong>{name}</strong>. Your <em>{topic}</em> note
                for <strong>{STORE_INFO.addressLine1}</strong>{' '}
                {storeRepository.isCloudSyncEnabled()
                  ? 'has been logged for our Thongju desk.'
                  : 'has been saved locally in this MVP preview.'}{' '}
                For urgent enquiries, please call{' '}
                <span className="font-mono text-xs">{STORE_INFO.phone}</span> or
                email <span className="font-mono text-xs">{STORE_INFO.email}</span>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setContact('');
                  setMessage('');
                }}
                className="text-xs font-medium text-[#1C1B19] underline underline-offset-4 cursor-pointer"
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="showroom-name" className="block text-xs font-medium text-[#1C1B19] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    id="showroom-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    aria-invalid={Boolean(error && !name.trim())}
                    className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="showroom-contact" className="block text-xs font-medium text-[#1C1B19] mb-1.5">
                    Phone or Email *
                  </label>
                  <input
                    id="showroom-contact"
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="+91 98620... or email"
                    aria-invalid={Boolean(error && !contact.trim())}
                    className="w-full h-11 px-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="showroom-topic" className="block text-xs font-medium text-[#1C1B19] mb-1.5">
                  Inquiry Topic
                </label>
                <select
                  id="showroom-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full h-11 px-3 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none"
                >
                  <option>General Store Inquiry</option>
                  <option>Home Finishing Hardware Bulk Quote</option>
                  <option>Jewellery &amp; Handloom Styling</option>
                  <option>Thongju Local Pickup Assistance</option>
                </select>
              </div>

              <div>
                <label htmlFor="showroom-message" className="block text-xs font-medium text-[#1C1B19] mb-1.5">
                  Message *
                </label>
                <textarea
                  id="showroom-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share product SKUs, room hardware counts, or questions..."
                  aria-invalid={Boolean(error && !message.trim())}
                  className="w-full p-3.5 rounded-md bg-[#F6F3EC] border border-[#1C1B19]/18 text-base sm:text-sm focus:border-[#9A7B3E] focus:outline-none resize-y"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-[#9E2B20]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full sm:w-auto h-11 px-6 rounded-md bg-[#1C1B19] text-[#F6F3EC] hover:bg-[#32302C] transition-colors text-sm font-medium cursor-pointer"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Store & Shipping FAQs */}
      <section className="pt-10 border-t border-[#1C1B19]/10">
        <div className="max-w-3xl">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7D612D] mb-2">
            Common Questions
          </p>
          <h2 className="font-serif text-3xl font-medium text-[#1C1B19] mb-6">
            Pickup, Delivery &amp; Hardware Trade FAQs
          </h2>

          <div className="divide-y divide-[#1C1B19]/12 border-y border-[#1C1B19]/12">
            {STORE_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left text-sm sm:text-base font-medium text-[#1C1B19] cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#625D55] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm text-[#625D55] leading-relaxed">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
