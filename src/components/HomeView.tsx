import { ArrowRight, MapPin } from 'lucide-react';
import heroManipurImg from '../assets/images/hero_manipur_moko_1796295898128.webp';
import { CATEGORIES, PRODUCTS, STORE_INFO } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';
import { SmartImage } from './SmartImage';

export function HomeView() {
  const { navigate, openCategory } = useStore();

  const featuredProducts = PRODUCTS.filter((p) => p.featured);

  return (
    <div>
      {/* Section 1: Editorial Hero — Clean Split-Stack on Mobile, Full-Bleed Gallery on Desktop */}
      <section className="relative w-full bg-[#F6F3EC] lg:bg-[#1C1B19] lg:min-h-[600px] xl:min-h-[660px] lg:flex lg:items-center overflow-hidden border-b border-[#1C1B19]/10 lg:border-b-0">
        {/* Photography: Unobstructed 4:3 frame on mobile/tablet; full-bleed backdrop on desktop */}
        <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full bg-[#EFEAE0] lg:aspect-auto lg:absolute lg:inset-0">
          <SmartImage
            src={heroManipurImg}
            alt="Sunlit Moko Store pavilion overlooking misty Manipur hills and Loktak Lake with brass hardware, stoneware, handloom textiles, and gold filigree jewellery on travertine"
            loading="eager"
            fetchPriority="high"
            objectPosition="72% 55%"
            className="w-full h-full"
          />
          {/* Desktop-only soft left scrim so the right-side pavilion & brass pieces stay sunlit */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#141311]/82 via-[#141311]/42 via-45% to-transparent"
          />
        </div>

        {/* Hero Foreground Content */}
        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-5 pt-7 pb-10 sm:px-8 sm:pt-10 sm:pb-12 lg:px-10 lg:py-24">
          <div className="max-w-md lg:max-w-lg">
            <p className="text-[11px] sm:text-xs font-medium tracking-[0.18em] uppercase text-[#7D612D] lg:text-[#E2CCA0] mb-3">
              Thongju, Imphal · 795003
            </p>

            <h1 className="font-serif text-[2.125rem] sm:text-[2.75rem] lg:text-[3.625rem] font-medium leading-[1.08] tracking-tight text-[#1C1B19] lg:text-[#FBF9F5] mb-3.5 sm:mb-4">
              Rooted in Manipur, curated for modern living
            </h1>

            <p className="text-sm sm:text-[15px] text-[#625D55] lg:text-[#E6E1D6] leading-relaxed mb-6 sm:mb-7">
              Jewellery, handloom clothing, solid brass hardware &amp; stoneware.
            </p>

            {/* Primary CTA + Quiet Secondary Link */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <button
                type="button"
                onClick={() => openCategory('all')}
                className="h-11 sm:h-12 px-6 sm:px-7 rounded-md bg-[#1C1B19] text-[#F6F3EC] hover:bg-[#32302C] lg:bg-[#F6F3EC] lg:text-[#1C1B19] lg:hover:bg-[#EFEAE0] transition-colors text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Shop Collections</span>
                <ArrowRight className="w-4 h-4 stroke-[2]" />
              </button>

              <button
                type="button"
                onClick={() => openCategory('hardware')}
                className="h-11 px-1 text-sm font-medium text-[#1C1B19] hover:text-[#7D612D] lg:text-[#FBF9F5] lg:hover:text-[#E2CCA0] underline decoration-[#9A7B3E]/70 underline-offset-8 transition-colors inline-flex items-center whitespace-nowrap shrink-0 cursor-pointer"
              >
                Brass Hardware
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Six Curated Departments */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 sm:mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7D612D] mb-2">
              Six Departments
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
              Browse by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openCategory('all')}
            className="text-sm font-medium text-[#1C1B19] hover:text-[#7D612D] inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto py-1 cursor-pointer"
          >
            <span>View all {PRODUCTS.length} pieces</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {CATEGORIES.map((category) => {
            const count = PRODUCTS.filter((p) => p.category === category.id).length;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => openCategory(category.id)}
                className="group text-left flex flex-col bg-[#FBF9F5] border border-[#1C1B19]/10 rounded-md overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9A7B3E]/45 cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFEAE0]">
                  <SmartImage
                    src={category.image}
                    alt={category.imageAlt}
                    className="transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#1C1B19] group-hover:text-[#7D612D] transition-colors">
                        {category.name}
                      </h3>
                      <span className="font-mono text-xs text-[#625D55] tabular-nums shrink-0">
                        {count} items
                      </span>
                    </div>
                    <p className="text-sm text-[#625D55] leading-relaxed">
                      {category.tagline}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Signature Collection */}
      <section className="bg-[#EFEAE0]/60 border-y border-[#1C1B19]/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 sm:mb-10">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7D612D] mb-2">
                Curator’s Edit
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
                Featured Across the Store
              </h2>
            </div>
            <p className="text-sm text-[#625D55] max-w-md">
              One signature piece from each department—ready for doorstep delivery
              or collection at our Thongju counter.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {featuredProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} eager={index < 3} />
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Thongju Showroom & Local Pickup Feature */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-20">
        <div className="rounded-md bg-[#1C1B19] text-[#F6F3EC] p-6 sm:p-10 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#C9AF79] mb-3">
              Flagship Showroom · Local Pickup
            </p>
            <h2 className="font-serif text-2xl sm:text-4xl font-medium leading-tight mb-4">
              Inspect hardware finishes &amp; weaves in person at Thongju
            </h2>
            <p className="text-sm sm:text-base text-[#D7D2C8] leading-relaxed max-w-xl mb-6">
              Order online and pick up the same day with zero shipping cost, or
              visit our gallery desk to compare solid brass cabinet pulls, door
              levers, textiles, and jewellery finishes firsthand.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => navigate({ name: 'showroom' })}
                className="w-full sm:w-auto h-11 px-6 rounded-md bg-[#F6F3EC] text-[#1C1B19] hover:bg-[#EFEAE0] transition-colors text-sm font-medium whitespace-nowrap cursor-pointer"
              >
                Showroom &amp; Contact Us
              </button>
              <button
                type="button"
                onClick={() => openCategory('hardware')}
                className="w-full sm:w-auto h-11 px-5 rounded-md border border-[#F6F3EC]/25 text-[#F6F3EC] hover:border-[#C9AF79] hover:text-[#C9AF79] transition-colors text-sm font-medium whitespace-nowrap cursor-pointer"
              >
                Explore Home Hardware
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#F6F3EC]/15 lg:pl-10 space-y-5">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#C9AF79] shrink-0 mt-0.5 stroke-[1.75]" />
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-[#B8B2A6] mb-1">
                  Store Address
                </p>
                <p className="font-serif text-xl text-[#F6F3EC]">
                  {STORE_INFO.name}
                </p>
                <p className="text-sm text-[#D7D2C8]">
                  {STORE_INFO.addressLine1}, {STORE_INFO.addressLine2}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#F6F3EC]/12 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#D7D2C8]">
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-[#B8B2A6] mb-1">
                  Hours
                </p>
                <p>{STORE_INFO.hoursWeekday}</p>
                <p>{STORE_INFO.hoursSunday}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.12em] text-[#B8B2A6] mb-1">
                  Contact Desk
                </p>
                <p className="font-mono text-xs sm:text-sm">{STORE_INFO.phone}</p>
                <p className="break-all">{STORE_INFO.email}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
