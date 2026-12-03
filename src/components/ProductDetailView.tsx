import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Heart,
  MapPin,
  Maximize2,
  Minus,
  Plus,
  Ruler,
  Share2,
  ShieldCheck,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import {
  PRODUCTS,
  STORE_INFO,
  formatInr,
  getCategoryById,
  getProductById,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { ProductCard } from './ProductCard';
import { SmartImage } from './SmartImage';

interface ProductDetailViewProps {
  productId: string;
}

export function ProductDetailView({ productId }: ProductDetailViewProps) {
  const {
    navigate,
    openCategory,
    addToBag,
    isWishlisted,
    toggleWishlist,
    recentlyViewed,
    showToast,
  } = useStore();

  const product = getProductById(productId);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product?.variants[0]?.id ?? ''
  );
  const [quantity, setQuantity] = useState(1);
  const [viewMode, setViewMode] = useState<'focus' | 'full'>('focus');
  const [openAccordion, setOpenAccordion] = useState<'story' | 'specs' | 'care' | null>('story');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const zoomDialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(zoomDialogRef, zoomOpen);

  useEffect(() => {
    if (!zoomOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [zoomOpen]);

  if (!product) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#1C1B19] mb-3">
          Piece not found
        </h1>
        <p className="text-sm text-[#625D55] mb-6">
          This item may have been archived or moved from the gallery.
        </p>
        <button
          type="button"
          onClick={() => openCategory('all')}
          className="h-11 px-6 rounded-md bg-[#1C1B19] text-[#F6F3EC] text-sm font-medium cursor-pointer"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const category = getCategoryById(product.category);
  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = product.priceInr + (activeVariant?.priceDeltaInr ?? 0);
  const saved = isWishlisted(product.id);
  const hasGarmentSizes =
    product.category === 'clothing' &&
    product.variants.some((v) => v.label.startsWith('Size '));

  const relatedProducts = [
    ...PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id),
    ...PRODUCTS.filter((p) => p.category !== product.category && p.featured),
  ].slice(0, 3);

  const recentOtherProducts = recentlyViewed
    .filter((id) => id !== product.id)
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 3);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/product/${encodeURIComponent(product.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Product link copied to clipboard');
    } catch {
      showToast(`Share link: #/product/${product.id}`);
    }
  };

  const toggleAccordion = (section: 'story' | 'specs' | 'care') => {
    setOpenAccordion((prev) => (prev === section ? null : section));
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 pb-24 sm:pt-10 lg:py-12">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8 text-xs text-[#625D55]">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="hover:text-[#1C1B19] cursor-pointer"
          >
            Home
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => openCategory(product.category)}
            className="hover:text-[#1C1B19] cursor-pointer"
          >
            {category?.name}
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#1C1B19] font-medium">{product.name}</span>
        </div>

        <button
          type="button"
          onClick={() => openCategory(product.category)}
          className="inline-flex items-center gap-1.5 hover:text-[#1C1B19] whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {category?.shortName}</span>
        </button>
      </div>

      {/* Main Split PDP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-start">
        {/* Sticky Left Gallery */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
          <div className="relative group aspect-[4/3] w-full rounded-md overflow-hidden bg-[#EFEAE0] border border-[#1C1B19]/10">
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label={`Inspect ${product.name} full screen`}
              className="block w-full h-full cursor-zoom-in text-left"
            >
              <SmartImage
                src={product.image}
                alt={product.imageAlt}
                objectPosition={viewMode === 'focus' ? product.imageObjectPosition : '50% 50%'}
                scale={viewMode === 'focus' ? product.imageScale : 1}
                fallbackLabel={product.name}
                loading="eager"
                className="transition-all duration-500 ease-out"
              />
            </button>

            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Open full-screen zoom view"
              className="absolute bottom-3 right-3 h-9 px-3 rounded-md bg-[#1C1B19]/75 backdrop-blur-sm text-[#FBF9F5] hover:bg-[#1C1B19] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Inspect</span>
            </button>
          </div>

          {/* Framing Thumbnails */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setViewMode('focus')}
              className={`group flex items-center gap-3 p-2.5 rounded-md border text-left transition-colors cursor-pointer ${
                viewMode === 'focus'
                  ? 'border-[#1C1B19] bg-[#FBF9F5]'
                  : 'border-[#1C1B19]/12 bg-transparent hover:border-[#1C1B19]/30'
              }`}
            >
              <div className="w-14 sm:w-16 h-11 sm:h-12 rounded-sm overflow-hidden bg-[#EFEAE0] shrink-0">
                <SmartImage
                  src={product.image}
                  alt={`${product.name} detail view`}
                  objectPosition={product.imageObjectPosition}
                  scale={product.imageScale}
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#1C1B19] truncate">Detail Framing</p>
                <p className="text-[11px] text-[#625D55] truncate">Focused piece study</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('full')}
              className={`group flex items-center gap-3 p-2.5 rounded-md border text-left transition-colors cursor-pointer ${
                viewMode === 'full'
                  ? 'border-[#1C1B19] bg-[#FBF9F5]'
                  : 'border-[#1C1B19]/12 bg-transparent hover:border-[#1C1B19]/30'
              }`}
            >
              <div className="w-14 sm:w-16 h-11 sm:h-12 rounded-sm overflow-hidden bg-[#EFEAE0] shrink-0">
                <SmartImage src={product.image} alt={`${product.name} collection view`} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#1C1B19] truncate">Studio Collection</p>
                <p className="text-[11px] text-[#625D55] truncate">Full styling context</p>
              </div>
            </button>
          </div>
        </div>

        {/* Contiguous Right Purchase Module */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3 pb-6 border-b border-[#1C1B19]/10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-[#625D55] flex-wrap">
                <span>{category?.name}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{product.sku}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#2D5E2A] font-medium">
                  {product.inStock ? 'In Stock' : 'Made to Order'}
                </span>
              </div>

              <button
                type="button"
                onClick={handleShare}
                aria-label="Copy shareable product link"
                className="w-9 h-9 rounded-md border border-[#1C1B19]/15 bg-[#FBF9F5] flex items-center justify-center text-[#625D55] hover:text-[#1C1B19] hover:border-[#1C1B19] transition-colors shrink-0 cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19] leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="font-mono text-2xl font-medium text-[#1C1B19] tabular-nums">
                {formatInr(unitPrice)}
              </span>
              <span className="text-xs text-[#625D55]">Inclusive of all taxes (GST)</span>
            </div>

            <p className="text-sm sm:text-base text-[#625D55] leading-relaxed pt-1">
              {product.shortDescription}
            </p>
          </div>

          {/* Variant Selector + Contextual Size/Hardware Guide */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[#1C1B19] uppercase tracking-[0.1em]">
                Finish / Option
              </span>

              <div className="flex items-center gap-3">
                <span className="text-[#625D55]">{activeVariant?.label}</span>
                {(hasGarmentSizes || product.category === 'hardware') && (
                  <button
                    type="button"
                    onClick={() => setGuideOpen((v) => !v)}
                    className="inline-flex items-center gap-1 text-[#7D612D] hover:text-[#1C1B19] font-medium underline underline-offset-4 cursor-pointer"
                  >
                    {hasGarmentSizes ? (
                      <>
                        <Ruler className="w-3.5 h-3.5" />
                        <span>Size Guide</span>
                      </>
                    ) : (
                      <>
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Fitting Spec</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const isSelected = variant.id === activeVariant?.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-md border text-xs font-medium transition-colors inline-flex items-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'border-[#1C1B19] bg-[#1C1B19] text-[#F6F3EC]'
                        : 'border-[#1C1B19]/20 bg-[#FBF9F5] text-[#1C1B19] hover:border-[#1C1B19]'
                    }`}
                  >
                    {variant.swatchHex && (
                      <span
                        className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: variant.swatchHex }}
                      />
                    )}
                    <span>{variant.label}</span>
                    {variant.priceDeltaInr ? (
                      <span className="font-mono text-[11px] opacity-80">
                        {variant.priceDeltaInr > 0
                          ? `+${formatInr(variant.priceDeltaInr)}`
                          : `−${formatInr(Math.abs(variant.priceDeltaInr))}`}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Expandable Clothing Size Guide / Hardware Fitting Spec */}
            {guideOpen && hasGarmentSizes && (
              <div className="rounded-md bg-[#FBF9F5] border border-[#1C1B19]/15 p-4 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-[#1C1B19]">Garment Measurements (Inches)</p>
                  <button
                    type="button"
                    onClick={() => setGuideOpen(false)}
                    className="text-[#625D55] hover:text-[#1C1B19] cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <table className="w-full text-left font-mono tabular-nums">
                  <thead className="text-[#625D55] border-b border-[#1C1B19]/10">
                    <tr>
                      <th className="py-1.5 font-medium">Size</th>
                      <th className="py-1.5 font-medium">Chest</th>
                      <th className="py-1.5 font-medium">Shoulder</th>
                      <th className="py-1.5 font-medium">Length</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C1B19]/8 text-[#1C1B19]">
                    <tr><td className="py-1.5">S</td><td>39"</td><td>17.5"</td><td>28"</td></tr>
                    <tr><td className="py-1.5">M</td><td>41"</td><td>18.2"</td><td>29"</td></tr>
                    <tr><td className="py-1.5">L</td><td>43.5"</td><td>19"</td><td>30"</td></tr>
                    <tr><td className="py-1.5">XL</td><td>46"</td><td>19.8"</td><td>30.5"</td></tr>
                  </tbody>
                </table>
              </div>
            )}

            {guideOpen && product.category === 'hardware' && (
              <div className="rounded-md bg-[#FBF9F5] border border-[#1C1B19]/15 p-4 text-xs space-y-2 text-[#32302C]">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-[#1C1B19]">Architectural Installation Notes</p>
                  <button
                    type="button"
                    onClick={() => setGuideOpen(false)}
                    className="text-[#625D55] hover:text-[#1C1B19] cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <ul className="space-y-1.5 list-disc pl-4">
                  <li>Supplied with M4 solid-thread rear bolts (25 mm &amp; 35 mm lengths for cabinet doors 16–28 mm thick).</li>
                  <li>Door levers fit standard 35 mm–50 mm interior timber doors with an 8 mm heavy-duty steel spindle.</li>
                  <li>Need custom screw lengths or bulk room-by-room hardware packing? Mention it in your Checkout Note or call our Thongju desk.</li>
                </ul>
              </div>
            )}
          </div>

          {/* Quantity + Primary Purchase Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="h-12 inline-flex items-center justify-between border border-[#1C1B19]/20 rounded-md bg-[#FBF9F5] px-1 shrink-0 sm:w-32">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-10 flex items-center justify-center text-[#1C1B19] hover:bg-[#EFEAE0] rounded cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-sm font-medium tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
                className="w-10 h-10 flex items-center justify-center text-[#1C1B19] hover:bg-[#EFEAE0] rounded cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => addToBag(product.id, activeVariant?.id, quantity, true)}
              className="flex-1 h-12 px-6 rounded-md bg-[#1C1B19] text-[#F6F3EC] hover:bg-[#32302C] transition-colors text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>Add to Bag</span>
              <span className="text-[#C9AF79]">·</span>
              <span className="font-mono tabular-nums">
                {formatInr(unitPrice * quantity)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`h-12 px-4 rounded-md border transition-colors inline-flex items-center justify-center gap-2 text-sm font-medium whitespace-nowrap cursor-pointer ${
                saved
                  ? 'border-[#9A7B3E] bg-[#9A7B3E]/10 text-[#7D612D]'
                  : 'border-[#1C1B19]/20 bg-[#FBF9F5] text-[#1C1B19] hover:border-[#1C1B19]'
              }`}
            >
              <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
              <span className="sm:hidden">{saved ? 'Saved' : 'Save to Wishlist'}</span>
            </button>
          </div>

          {/* Fulfillment & Trust Details */}
          <div className="rounded-md bg-[#EFEAE0]/70 border border-[#1C1B19]/10 p-4 space-y-3 text-xs text-[#32302C]">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#7D612D] shrink-0 mt-0.5" />
              <p>
                <strong className="font-semibold text-[#1C1B19]">
                  Free Local Store Pickup:
                </strong>{' '}
                Collect same day from {STORE_INFO.fullAddress}.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#7D612D] shrink-0 mt-0.5" />
              <p>
                <strong className="font-semibold text-[#1C1B19]">
                  Imphal &amp; Pan-India Delivery:
                </strong>{' '}
                Free shipping on orders above {formatInr(STORE_INFO.freeShippingThresholdInr)}.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#7D612D] shrink-0 mt-0.5" />
              <p>
                Pay via <strong className="font-semibold text-[#1C1B19]">UPI, Card, or Cash on Delivery</strong>. Code{' '}
                <span className="font-mono font-medium">{STORE_INFO.promoCode}</span>{' '}
                saves 10%.
              </p>
            </div>
          </div>

          {/* Expandable Product Specs Accordion (Clean Independent Toggle) */}
          <div className="border-t border-[#1C1B19]/12 divide-y divide-[#1C1B19]/12">
            <div>
              <button
                type="button"
                aria-expanded={openAccordion === 'story'}
                onClick={() => toggleAccordion('story')}
                className="w-full py-4 flex items-center justify-between text-left text-sm font-medium text-[#1C1B19] cursor-pointer"
              >
                <span>Craft &amp; Provenance</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#625D55] transition-transform ${
                    openAccordion === 'story' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openAccordion === 'story' && (
                <div className="pb-4 text-sm text-[#625D55] space-y-2 leading-relaxed">
                  <p>{product.story}</p>
                  <p className="text-xs text-[#7D612D] font-medium pt-1">
                    Origin: {product.origin}
                  </p>
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                aria-expanded={openAccordion === 'specs'}
                onClick={() => toggleAccordion('specs')}
                className="w-full py-4 flex items-center justify-between text-left text-sm font-medium text-[#1C1B19] cursor-pointer"
              >
                <span>Materials &amp; Dimensions</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#625D55] transition-transform ${
                    openAccordion === 'specs' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openAccordion === 'specs' && (
                <div className="pb-4 text-sm text-[#625D55] space-y-2">
                  <p>
                    <span className="font-medium text-[#1C1B19]">Material:</span>{' '}
                    {product.material}
                  </p>
                  <p className="font-mono text-xs text-[#32302C]">
                    {product.dimensions}
                  </p>
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                aria-expanded={openAccordion === 'care'}
                onClick={() => toggleAccordion('care')}
                className="w-full py-4 flex items-center justify-between text-left text-sm font-medium text-[#1C1B19] cursor-pointer"
              >
                <span>Care &amp; Returns</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#625D55] transition-transform ${
                    openAccordion === 'care' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openAccordion === 'care' && (
                <div className="pb-4 text-sm text-[#625D55] space-y-2 leading-relaxed">
                  <p>{product.care}</p>
                  <p className="flex items-center gap-1.5 text-xs text-[#32302C]">
                    <Check className="w-3.5 h-3.5 text-[#2D5E2A]" />
                    7-day easy exchange at Thongju showroom or via courier.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Pieces */}
      {relatedProducts.length > 0 && (
        <section className="mt-14 sm:mt-16 pt-10 sm:pt-12 border-t border-[#1C1B19]/10">
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1B19] mb-6 sm:mb-8">
            Complementary Pieces
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Strip */}
      {recentOtherProducts.length > 0 && (
        <section className="mt-12 pt-10 border-t border-[#1C1B19]/10">
          <h2 className="font-serif text-2xl font-medium text-[#1C1B19] mb-6">
            Recently Viewed
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {recentOtherProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Full-Screen Zoom Inspection Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#141311]/92 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Full-screen image of ${product.name}`}
          onClick={() => setZoomOpen(false)}
        >
          <div
            ref={zoomDialogRef}
            className="relative w-full max-w-4xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-[#F6F3EC]">
              <div>
                <p className="font-serif text-xl sm:text-2xl">{product.name}</p>
                <p className="text-xs text-[#C9AF79]">
                  {viewMode === 'focus' ? 'Detail Study' : 'Full Studio Collection'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                aria-label="Close zoom view"
                className="w-10 h-10 rounded-md bg-[#F6F3EC]/10 hover:bg-[#F6F3EC]/20 flex items-center justify-center text-[#F6F3EC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-[4/3] w-full rounded-md overflow-hidden bg-[#1C1B19] border border-[#F6F3EC]/15">
              <SmartImage
                src={product.image}
                alt={product.imageAlt}
                objectPosition={viewMode === 'focus' ? product.imageObjectPosition : '50% 50%'}
                scale={viewMode === 'focus' ? product.imageScale : 1}
              />
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setViewMode('focus')}
                className={`px-4 py-2 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  viewMode === 'focus'
                    ? 'bg-[#F6F3EC] text-[#1C1B19]'
                    : 'bg-[#F6F3EC]/12 text-[#F6F3EC] hover:bg-[#F6F3EC]/20'
                }`}
              >
                Detail Framing
              </button>
              <button
                type="button"
                onClick={() => setViewMode('full')}
                className={`px-4 py-2 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  viewMode === 'full'
                    ? 'bg-[#F6F3EC] text-[#1C1B19]'
                    : 'bg-[#F6F3EC]/12 text-[#F6F3EC] hover:bg-[#F6F3EC]/20'
                }`}
              >
                Full Studio View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile-Only Sticky Buy Bar (Compact <= 64px to stay under 15% mobile sticky cap) */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-[#FBF9F5]/95 backdrop-blur-md border-t border-[#1C1B19]/12 px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-base font-semibold text-[#1C1B19] tabular-nums leading-tight">
            {formatInr(unitPrice * quantity)}
          </p>
          <p className="text-[11px] text-[#625D55] truncate">
            {activeVariant?.label}
          </p>
        </div>
        <button
          type="button"
          onClick={() => addToBag(product.id, activeVariant?.id, quantity, true)}
          className="h-11 px-5 rounded-md bg-[#1C1B19] text-[#F6F3EC] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          Add to Bag
        </button>
      </div>
    </div>
  );
}
