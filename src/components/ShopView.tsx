import { useMemo } from 'react';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, PRODUCTS, getCategoryById } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { PriceBand, SortOption } from '../types/store';
import { ProductCard } from './ProductCard';

export function ShopView() {
  const {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    priceBand,
    setPriceBand,
    inStockOnly,
    setInStockOnly,
    sortBy,
    setSortBy,
    resetFilters,
  } = useStore();

  const activeCategoryInfo =
    selectedCategory === 'all' ? null : getCategoryById(selectedCategory);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = PRODUCTS.filter((product) => {
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }
      if (inStockOnly && !product.inStock) {
        return false;
      }
      if (priceBand === 'under-2000' && product.priceInr >= 2000) {
        return false;
      }
      if (
        priceBand === '2000-5000' &&
        (product.priceInr < 2000 || product.priceInr > 5000)
      ) {
        return false;
      }
      if (priceBand === 'above-5000' && product.priceInr <= 5000) {
        return false;
      }
      if (q) {
        const categoryName = getCategoryById(product.category)?.name ?? '';
        const haystack = [
          product.name,
          product.sku,
          product.shortDescription,
          product.material,
          categoryName,
          product.note ?? '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.priceInr - b.priceInr);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.priceInr - a.priceInr);
    } else if (sortBy === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
    return sorted;
  }, [searchQuery, selectedCategory, priceBand, inStockOnly, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    priceBand !== 'all' ||
    inStockOnly ||
    sortBy !== 'featured';

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#1C1B19]/10">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7D612D] mb-2">
            Moko Store Catalog
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium text-[#1C1B19]">
            {activeCategoryInfo ? activeCategoryInfo.name : 'All Collections'}
          </h1>
          <p className="text-sm sm:text-base text-[#625D55] mt-2 max-w-2xl">
            {activeCategoryInfo
              ? activeCategoryInfo.description
              : 'Jewellery, handwoven clothing, solid brass home finishing hardware, decorative accents, textiles, and tableware—priced in INR with doorstep delivery or Thongju showroom pickup.'}
          </p>
        </div>

        <p className="font-mono text-xs text-[#625D55] tabular-nums whitespace-nowrap">
          Showing {filteredProducts.length} of {PRODUCTS.length} items
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter by category"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar py-4 sm:py-5 border-b border-[#1C1B19]/10 -mx-4 px-4 sm:mx-0 sm:px-0"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'all'}
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2.5 sm:py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[#1C1B19] text-[#F6F3EC]'
              : 'bg-[#EFEAE0] text-[#625D55] hover:text-[#1C1B19]'
          }`}
        >
          All Categories
        </button>

        {CATEGORIES.map((category) => {
          const catCount = PRODUCTS.filter((p) => p.category === category.id).length;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2.5 sm:py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === category.id
                  ? 'bg-[#1C1B19] text-[#F6F3EC]'
                  : 'bg-[#EFEAE0] text-[#625D55] hover:text-[#1C1B19]'
              }`}
            >
              {category.name} <span className="font-mono opacity-70 ml-1">({catCount})</span>
            </button>
          );
        })}
      </div>

      {/* Instant Search + Faceted Filter Controls */}
      <div className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        {/* Live Search Input */}
        <div className="relative flex-1 lg:max-w-md">
          <Search className="w-4 h-4 text-[#625D55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search jewellery, brass pulls, silk, SKU..."
            aria-label="Search products"
            className="w-full h-11 pl-10 pr-9 rounded-md bg-[#FBF9F5] border border-[#1C1B19]/15 text-base sm:text-sm text-[#1C1B19] placeholder:text-[#625D55]/75 focus:border-[#9A7B3E] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#625D55] hover:text-[#1C1B19] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Price, Stock & Sort Controls */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2 text-xs text-[#625D55]">
            <SlidersHorizontal className="w-3.5 h-3.5 hidden sm:block shrink-0" />
            <label htmlFor="price-band-select" className="sr-only">
              Price Range
            </label>
            <select
              id="price-band-select"
              value={priceBand}
              onChange={(e) => setPriceBand(e.target.value as PriceBand)}
              className="w-full sm:w-auto h-10 px-3 rounded-md bg-[#FBF9F5] border border-[#1C1B19]/15 text-xs font-medium text-[#1C1B19] cursor-pointer"
            >
              <option value="all">All Prices (INR)</option>
              <option value="under-2000">Under ₹2,000</option>
              <option value="2000-5000">₹2,000 – ₹5,000</option>
              <option value="above-5000">Above ₹5,000</option>
            </select>
          </div>

          <div>
            <label htmlFor="sort-select" className="sr-only">
              Sort products
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full sm:w-auto h-10 px-3 rounded-md bg-[#FBF9F5] border border-[#1C1B19]/15 text-xs font-medium text-[#1C1B19] cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>

          <label className="h-10 px-3 rounded-md bg-[#FBF9F5] border border-[#1C1B19]/15 inline-flex items-center justify-center sm:justify-start gap-2 text-xs font-medium text-[#1C1B19] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#1C1B19] rounded"
            />
            <span className="whitespace-nowrap">In Stock</span>
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="h-10 px-3 rounded-md text-xs font-medium text-[#7D612D] bg-[#EFEAE0]/70 sm:bg-transparent hover:bg-[#EFEAE0] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Clean Inline Active Filter Summary */}
      {hasActiveFilters && (
        <div className="pb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#625D55]">
          <span className="font-medium text-[#1C1B19]">Active filters:</span>
          {activeCategoryInfo && (
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="inline-flex items-center gap-1 hover:text-[#1C1B19] underline underline-offset-4 cursor-pointer"
            >
              <span>{activeCategoryInfo.shortName}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {searchQuery.trim() && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-1 hover:text-[#1C1B19] underline underline-offset-4 cursor-pointer"
            >
              <span>Search: “{searchQuery.trim()}”</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {priceBand !== 'all' && (
            <button
              type="button"
              onClick={() => setPriceBand('all')}
              className="inline-flex items-center gap-1 hover:text-[#1C1B19] underline underline-offset-4 cursor-pointer"
            >
              <span>
                {priceBand === 'under-2000'
                  ? 'Under ₹2,000'
                  : priceBand === '2000-5000'
                    ? '₹2,000 – ₹5,000'
                    : 'Above ₹5,000'}
              </span>
              <X className="w-3 h-3" />
            </button>
          )}
          {inStockOnly && (
            <button
              type="button"
              onClick={() => setInStockOnly(false)}
              className="inline-flex items-center gap-1 hover:text-[#1C1B19] underline underline-offset-4 cursor-pointer"
            >
              <span>In Stock Only</span>
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      )}

      {/* Product Grid or Clean Empty State */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-md border border-[#1C1B19]/12 bg-[#FBF9F5] py-16 px-6 text-center">
          <p className="font-serif text-2xl text-[#1C1B19] mb-2">
            No matching pieces found
          </p>
          <p className="text-sm text-[#625D55] max-w-md mx-auto mb-6">
            Try adjusting your search keywords, switching categories, or clearing
            the selected INR price band.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="h-10 px-5 rounded-md bg-[#1C1B19] text-[#F6F3EC] text-xs font-medium hover:bg-[#32302C] transition-colors cursor-pointer"
          >
            Show All Collections
          </button>
        </div>
      )}
    </div>
  );
}
