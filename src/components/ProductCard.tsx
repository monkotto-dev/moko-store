import { useState } from 'react';
import { Heart, Plus } from 'lucide-react';
import { formatInr, getCategoryById } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
  eager?: boolean;
}

export function ProductCard({ product, eager = false }: ProductCardProps) {
  const { openProduct, addToBag, isWishlisted, toggleWishlist } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ''
  );
  const saved = isWishlisted(product.id);
  const category = getCategoryById(product.category);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const displayPrice = product.priceInr + (activeVariant?.priceDeltaInr ?? 0);

  return (
    <article className="group flex flex-col bg-[#FBF9F5] border border-[#1C1B19]/10 rounded-md overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9A7B3E]/45 hover:shadow-[0_12px_30px_-16px_rgba(28,27,25,0.22)]">
      {/* 4:3 Studio Image Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFEAE0]">
        <button
          type="button"
          onClick={() => openProduct(product.id)}
          className="block w-full h-full cursor-pointer text-left"
          aria-label={`View ${product.name}`}
        >
          <SmartImage
            src={product.image}
            alt={product.imageAlt}
            objectPosition={product.imageObjectPosition}
            scale={product.imageScale}
            fallbackLabel={product.name}
            loading={eager ? 'eager' : 'lazy'}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </button>

        {/* Quiet Quick Wishlist Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          className={`absolute top-3 right-3 w-10 h-10 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer backdrop-blur-sm ${
            saved
              ? 'bg-[#1C1B19] text-[#D9C7A3]'
              : 'bg-[#FBF9F5]/90 text-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#FBF9F5]'
          }`}
        >
          <Heart className={`w-4 h-4 stroke-[1.75] ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Card Body — Uniform Field Order */}
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        {/* Clean Unboxed Metadata */}
        <div className="flex items-center gap-2 text-xs text-[#625D55] mb-1.5">
          <span>{category?.shortName ?? product.category}</span>
          {product.note && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#7D612D] font-medium">{product.note}</span>
            </>
          )}
        </div>

        {/* Product Title */}
        <h3 className="text-base font-semibold text-[#1C1B19] leading-snug mb-1.5">
          <button
            type="button"
            onClick={() => openProduct(product.id)}
            className="text-left hover:text-[#7D612D] transition-colors cursor-pointer"
          >
            {product.name}
          </button>
        </h3>

        <p className="text-sm text-[#625D55] line-clamp-2 mb-3 flex-1">
          {product.shortDescription}
        </p>

        {/* Interactive Compact Variant Picker (accessible >= 36px hit area) */}
        {product.variants.length > 1 && (
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-0.5 -ml-1.5" role="group" aria-label={`Select option for ${product.name}`}>
              {product.variants.map((variant) => {
                const active = variant.id === activeVariant?.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    title={variant.label}
                    aria-label={variant.label}
                    aria-pressed={active}
                    onClick={() => setSelectedVariantId(variant.id)}
                    className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer group/swatch"
                  >
                    <span
                      className={`w-5 h-5 rounded-full border transition-all block ${
                        active
                          ? 'border-[#1C1B19] ring-1 ring-[#1C1B19] ring-offset-1 ring-offset-[#FBF9F5]'
                          : 'border-[#1C1B19]/25 group-hover/swatch:border-[#1C1B19]'
                      }`}
                      style={{ backgroundColor: variant.swatchHex ?? '#D8CEBC' }}
                    />
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] text-[#625D55] truncate max-w-[140px]">
              {activeVariant?.label}
            </span>
          </div>
        )}

        {/* Price + Quick Add Footer */}
        <div className="pt-3 border-t border-[#1C1B19]/8 flex items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[15px] font-medium text-[#1C1B19] tabular-nums">
              {formatInr(displayPrice)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => addToBag(product.id, activeVariant?.id)}
            className="h-10 sm:h-9 px-3.5 rounded-md border border-[#1C1B19]/20 bg-transparent text-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#F6F3EC] hover:border-[#1C1B19] transition-colors text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2]" />
            <span>Add to Bag</span>
          </button>
        </div>
      </div>
    </article>
  );
}
