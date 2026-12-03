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
      {/* Section 1: Full-Bleed Manipur Landscape & Boutique E-Commerce Hero */}
      <section className="relative w-full min-h-[78svh] sm:min-h-[600px] lg:min-h-[700px] flex items-end lg:items-center overflow-hidden bg-[#1C1B19]">
        {/* Full-Section Background Photography */}
        <div className="absolute inset-0">
          <SmartImage
            src={heroManipurImg}
            alt="Sunlit Moko Store pavilion overlooking misty Manipur hills and Loktak Lake with brass hardware, stoneware, handloom textiles, and gold filigree jewellery on travertine"
            loading="eager"
            fetchPriority="high"
            objectPosition="62% 48%"
            className="w-full h-full"
          />
          {/* Measured Multi-Directional Contrast Scrim (WCAG AA+ over every frame region) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#141311]/92 via-[#141311]/55 to-[#141311]/25 lg:bg-gradient-to-r lg:from-[#141311]/88 lg:via-[#141311]/48 lg:to-[#141311]/10"
          />
        </div>

        {/* Hero Foreground Content */}
        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 pt-24 pb-10 sm:py-16 lg:py-20">
          <div className="max-w-xl">
            <p className="text-[11px] sm:text-xs font-medium tracking-[0.18em] uppercase text-[#E2CCA0] mb-3 sm:mb-4">
              {STORE_INFO.name} · {STORE_INFO.addressLine1}
            </p>

            <h1 className="font-serif text-[2.25rem] sm:text-5xl lg:text-[4rem] font-medium leading-[1.06] tracking-tight text-[#FBF9F5] mb-4 sm:mb-5">
              Rooted in Manipur, curated for modern living
            </h1>

            <p className="text-sm sm:text-base text-[#E6E1D6] leading-relaxed max-w-lg mb-7 sm:mb-8">
              Shop heirloom jewellery, handwoven clothing, solid brass home
              finishing hardware, decorative stoneware, and Manipuri textiles—
              delivered across India or ready for same-day pickup in Thongju.
            </p>

            {/* Primary & Secondary E-Commerce CTAs */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => openCategory('all')}
                className="w-full sm:w-auto h-12 px-7 rounded-md bg-[#F6F3EC] text-[#1C1B19] hover:bg-[#EFEAE0] transition-colors text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Shop All Collections</span>
                <ArrowRight className="w-4 h-4 stroke-[2]" />
              </button>

              <button
                type="button"
                onClick={() => openCategory('hardware')}
                className="w-full sm:w-auto h-12 px-6 rounded-md bg-[#1C1B19]/55 backdrop-blur-sm border border-[#F6F3EC]/35 text-[#FBF9F5] hover:bg-[#1C1B19]/80 hover:border-[#E2CCA0] transition-colors text-sm font-medium inline-flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Brass Hardware
              </button>
            </div>

            {/* Quiet E-Commerce Value Strip */}
            <div className="mt-8 sm:mt-10 pt-5 border-t border-[#FBF9F5]/20 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#DDD7CA]">
              <span>Free delivery over ₹2,500</span>
              <span aria-hidden="true">·</span>
              <span>Free Thongju pickup</span>
              <span aria-hidden="true">·</span>
              <span>UPI, Card &amp; Cash on Delivery</span>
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
