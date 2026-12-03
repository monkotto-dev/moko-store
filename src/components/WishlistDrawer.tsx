import { useRef } from 'react';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatInr, getCategoryById, getProductById } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { SmartImage } from './SmartImage';

export function WishlistDrawer() {
  const {
    isWishlistOpen,
    setWishlistOpen,
    wishlist,
    toggleWishlist,
    moveWishlistToBag,
    moveAllWishlistToBag,
    openProduct,
    openCategory,
  } = useStore();

  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, isWishlistOpen);

  if (!isWishlistOpen) return null;

  const savedProducts = wishlist
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const savedTotalInr = savedProducts.reduce((sum, p) => sum + p.priceInr, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved wishlist items"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#1C1B19]/45 backdrop-blur-[2px]"
        onClick={() => setWishlistOpen(false)}
      />

      {/* Drawer Panel */}
      <div
        ref={panelRef}
        className="relative z-10 w-full max-w-md bg-[#F6F3EC] h-full flex flex-col border-l border-[#1C1B19]/15 shadow-2xl"
      >
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#1C1B19]/10 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">
              Saved Wishlist
            </h2>
            <p className="font-mono text-xs text-[#625D55] tabular-nums">
              {savedProducts.length} {savedProducts.length === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setWishlistOpen(false)}
            aria-label="Close wishlist"
            className="w-10 h-10 rounded-md flex items-center justify-center text-[#1C1B19] hover:bg-[#EFEAE0] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <Heart className="w-8 h-8 text-[#9A7B3E] stroke-[1.5] mb-3" />
              <p className="font-serif text-2xl text-[#1C1B19] mb-2">
                Your wishlist is empty
              </p>
              <p className="text-sm text-[#625D55] max-w-xs mb-6">
                Save jewellery, solid brass hardware, or handloom textiles to compare
                finishes and revisit anytime.
              </p>
              <button
                type="button"
                onClick={() => openCategory('all')}
                className="h-11 px-5 rounded-md bg-[#1C1B19] text-[#F6F3EC] text-xs font-medium hover:bg-[#32302C] transition-colors cursor-pointer"
              >
                Explore Catalog
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#1C1B19]/10">
              {savedProducts.map((product) => {
                const category = getCategoryById(product.category);
                return (
                  <li key={product.id} className="py-4 first:pt-0 flex gap-4">
                    <button
                      type="button"
                      onClick={() => openProduct(product.id)}
                      className="w-24 aspect-[4/3] rounded-sm overflow-hidden bg-[#EFEAE0] shrink-0 cursor-pointer"
                    >
                      <SmartImage
                        src={product.image}
                        alt={product.imageAlt}
                        objectPosition={product.imageObjectPosition}
                        scale={product.imageScale}
                      />
                    </button>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] text-[#625D55]">
                          {category?.shortName}
                        </p>
                        <button
                          type="button"
                          onClick={() => openProduct(product.id)}
                          className="text-sm font-semibold text-[#1C1B19] hover:text-[#7D612D] text-left line-clamp-1 cursor-pointer"
                        >
                          {product.name}
                        </button>
                        <p className="font-mono text-sm text-[#1C1B19] tabular-nums mt-0.5">
                          {formatInr(product.priceInr)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 mt-3">
                        <button
                          type="button"
                          onClick={() => moveWishlistToBag(product.id)}
                          className="h-9 px-3.5 rounded-md bg-[#1C1B19] text-[#F6F3EC] hover:bg-[#32302C] text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Move to Bag</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          aria-label={`Remove ${product.name} from wishlist`}
                          className="h-9 w-9 rounded-md border border-[#1C1B19]/15 flex items-center justify-center text-[#625D55] hover:text-[#9E2B20] hover:border-[#9E2B20]/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Sticky Move All Footer */}
        {savedProducts.length > 1 && (
          <div className="border-t border-[#1C1B19]/12 bg-[#FBF9F5] px-5 sm:px-6 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-3">
            <div className="flex items-center justify-between text-xs text-[#625D55]">
              <span>Saved collection total</span>
              <span className="font-mono text-sm font-medium text-[#1C1B19] tabular-nums">
                {formatInr(savedTotalInr)}
              </span>
            </div>
            <button
              type="button"
              onClick={moveAllWishlistToBag}
              className="w-full h-11 rounded-md bg-[#1C1B19] text-[#F6F3EC] hover:bg-[#32302C] transition-colors text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Move All ({savedProducts.length}) to Bag</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
