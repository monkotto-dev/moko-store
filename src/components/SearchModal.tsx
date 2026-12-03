import { useEffect, useMemo, useRef } from 'react';
import { ArrowRight, Clock, Search, X } from 'lucide-react';
import { CATEGORIES, PRODUCTS, formatInr, getCategoryById, getProductById } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { SmartImage } from './SmartImage';

export function SearchModal() {
  const {
    isSearchOpen,
    setSearchOpen,
    searchQuery,
    setSearchQuery,
    recentlyViewed,
    openProduct,
    openCategory,
    navigate,
  } = useStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, isSearchOpen);

  useEffect(() => {
    if (isSearchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isSearchOpen]);

  const matches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PRODUCTS.filter((p) => p.featured).slice(0, 6);
    return PRODUCTS.filter((p) => {
      const catName = getCategoryById(p.category)?.name ?? '';
      return [p.name, p.sku, p.material, p.shortDescription, catName]
        .join(' ')
        .toLowerCase()
        .includes(q);
    }).slice(0, 6);
  }, [searchQuery]);

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => getProductById(id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 3),
    [recentlyViewed]
  );

  if (!isSearchOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ name: 'shop' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search Moko Store"
    >
      <div
        className="fixed inset-0 bg-[#1C1B19]/45 backdrop-blur-[2px]"
        onClick={() => setSearchOpen(false)}
      />

      <div
        ref={dialogRef}
        className="relative z-10 w-full max-w-2xl rounded-md bg-[#F6F3EC] border border-[#1C1B19]/15 shadow-2xl overflow-hidden"
      >
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-[#1C1B19]/10 bg-[#FBF9F5]"
        >
          <Search className="w-5 h-5 text-[#625D55] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search jewellery, clothing, brass pulls, stoneware, SKU..."
            aria-label="Search Moko Store products"
            className="flex-1 bg-transparent text-base text-[#1C1B19] placeholder:text-[#625D55]/75 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="text-xs text-[#625D55] hover:text-[#1C1B19] px-2 py-1 cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#625D55] hover:text-[#1C1B19] hover:bg-[#EFEAE0] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Category Jump */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#1C1B19]/8 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[11px] uppercase tracking-[0.12em] text-[#625D55] shrink-0 mr-1">
            Departments:
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => openCategory(cat.id)}
              className="px-3 py-1.5 rounded text-xs font-medium bg-[#EFEAE0] text-[#32302C] hover:bg-[#1C1B19] hover:text-[#F6F3EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {cat.shortName}
            </button>
          ))}
        </div>

        {/* Instant Results */}
        <div className="max-h-[58vh] overflow-y-auto p-4 sm:p-5 space-y-5">
          {!searchQuery.trim() && recentProducts.length > 0 && (
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#625D55] mb-2.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Recently Viewed</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {recentProducts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openProduct(item.id)}
                    className="flex items-center gap-2.5 p-2 rounded-md bg-[#FBF9F5] border border-[#1C1B19]/10 hover:border-[#9A7B3E] text-left cursor-pointer"
                  >
                    <div className="w-12 aspect-[4/3] rounded-sm overflow-hidden bg-[#EFEAE0] shrink-0">
                      <SmartImage
                        src={item.image}
                        alt={item.imageAlt}
                        objectPosition={item.imageObjectPosition}
                        scale={item.imageScale}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#1C1B19] truncate">
                        {item.name}
                      </p>
                      <p className="font-mono text-[11px] text-[#625D55] tabular-nums">
                        {formatInr(item.priceInr)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#7D612D] mb-2.5">
              {searchQuery.trim()
                ? `Matching Pieces (${matches.length})`
                : 'Popular in Moko Store'}
            </p>

            {matches.length === 0 ? (
              <p className="text-sm text-[#625D55] py-6 text-center">
                No pieces matched "{searchQuery}". Try searching for "brass",
                "filigree", "silk", or "vase".
              </p>
            ) : (
              <ul className="divide-y divide-[#1C1B19]/8">
                {matches.map((product) => {
                  const cat = getCategoryById(product.category);
                  return (
                    <li key={product.id}>
                      <button
                        type="button"
                        onClick={() => openProduct(product.id)}
                        className="w-full py-3 flex items-center gap-3.5 text-left hover:bg-[#EFEAE0]/60 px-2 -mx-2 rounded-md transition-colors cursor-pointer"
                      >
                        <div className="w-16 aspect-[4/3] rounded-sm overflow-hidden bg-[#EFEAE0] shrink-0">
                          <SmartImage
                            src={product.image}
                            alt={product.imageAlt}
                            objectPosition={product.imageObjectPosition}
                            scale={product.imageScale}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#1C1B19] truncate">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#625D55]">
                            {cat?.name} · <span className="font-mono">{product.sku}</span>
                          </p>
                        </div>
                        <span className="font-mono text-sm font-medium text-[#1C1B19] tabular-nums shrink-0">
                          {formatInr(product.priceInr)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <div className="px-4 sm:px-5 py-3 border-t border-[#1C1B19]/10 bg-[#FBF9F5] flex items-center justify-between">
          <span className="hidden sm:inline text-[11px] text-[#625D55]">
            Press Enter to filter in catalog · Esc to close
          </span>
          <button
            type="button"
            onClick={() => navigate({ name: 'shop' })}
            className="text-xs font-medium text-[#1C1B19] hover:text-[#7D612D] inline-flex items-center gap-1.5 ml-auto cursor-pointer"
          >
            <span>Open full catalog filters</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
