import type React from 'react';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { CategoryId, PriceBand, SortOption } from '../types/store';

export interface CatalogFilterContextValue {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: CategoryId | 'all';
  setSelectedCategoryRaw: (cat: CategoryId | 'all') => void;
  priceBand: PriceBand;
  setPriceBand: (band: PriceBand) => void;
  inStockOnly: boolean;
  setInStockOnly: (v: boolean) => void;
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
  resetFilterValues: () => void;
}

const CatalogFilterContext = createContext<CatalogFilterContextValue | null>(null);

export function CatalogFilterProvider({
  initialCategory = 'all',
  children,
}: {
  initialCategory?: CategoryId | 'all';
  children: React.ReactNode;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategoryRaw] = useState<CategoryId | 'all'>(
    initialCategory
  );
  const [priceBand, setPriceBand] = useState<PriceBand>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const resetFilterValues = useCallback(() => {
    setSearchQuery('');
    setSelectedCategoryRaw('all');
    setPriceBand('all');
    setInStockOnly(false);
    setSortBy('featured');
  }, []);

  const value = useMemo<CatalogFilterContextValue>(
    () => ({
      searchQuery,
      setSearchQuery,
      selectedCategory,
      setSelectedCategoryRaw,
      priceBand,
      setPriceBand,
      inStockOnly,
      setInStockOnly,
      sortBy,
      setSortBy,
      resetFilterValues,
    }),
    [searchQuery, selectedCategory, priceBand, inStockOnly, sortBy, resetFilterValues]
  );

  return (
    <CatalogFilterContext.Provider value={value}>
      {children}
    </CatalogFilterContext.Provider>
  );
}

export function useCatalogFilters(): CatalogFilterContextValue {
  const ctx = useContext(CatalogFilterContext);
  if (!ctx) {
    throw new Error('useCatalogFilters must be used inside CatalogFilterProvider');
  }
  return ctx;
}
