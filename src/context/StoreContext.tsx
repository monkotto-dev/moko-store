import type React from 'react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS, STORE_INFO, getProductById } from '../data/catalog';
import { storeRepository } from '../services/storeRepository';
import type {
  BagItem,
  CategoryId,
  OrderRecord,
  PriceBand,
  SortOption,
  StoreView,
  ToastItem,
} from '../types/store';
import { CatalogFilterProvider, useCatalogFilters } from './CatalogFilterContext';
import { buildHash, getDocumentTitle, parseHashLocation } from './hashRouter';

function clampQuantity(qty: number): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.max(1, Math.min(20, Math.round(qty)));
}

interface StoreContextValue {
  view: StoreView;
  navigate: (next: StoreView) => void;
  openCategory: (category: CategoryId | 'all') => void;
  openProduct: (productId: string) => void;

  // Catalog filter state
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: CategoryId | 'all';
  setSelectedCategory: (cat: CategoryId | 'all') => void;
  priceBand: PriceBand;
  setPriceBand: (band: PriceBand) => void;
  inStockOnly: boolean;
  setInStockOnly: (v: boolean) => void;
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
  resetFilters: () => void;

  // Bag state
  bag: BagItem[];
  bagCount: number;
  bagSubtotalInr: number;
  promoCode: string;
  promoDiscountInr: number;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  removePromoCode: () => void;
  addToBag: (productId: string, variantId?: string, quantity?: number, openDrawer?: boolean) => void;
  updateBagQuantity: (key: string, delta: number) => void;
  removeBagItem: (key: string) => void;
  clearBag: () => void;

  // Wishlist state
  wishlist: string[];
  wishlistCount: number;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
  moveWishlistToBag: (productId: string) => void;
  moveAllWishlistToBag: () => void;

  // Recently viewed
  recentlyViewed: string[];

  // Drawers
  isBagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  // Orders
  orders: OrderRecord[];
  latestOrder: OrderRecord | null;
  setLatestOrder: (order: OrderRecord | null) => void;
  placeOrder: (order: OrderRecord) => void;
  cancelOrder: (orderNumber: string) => void;
  reorderFromOrder: (order: OrderRecord) => void;

  // Toast
  toast: ToastItem | null;
  showToast: (message: string, actionLabel?: string, onAction?: () => void) => void;
  dismissToast: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function StoreProviderInner({
  initialView,
  children,
}: {
  initialView: StoreView;
  children: React.ReactNode;
}) {
  const {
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
  } = useCatalogFilters();

  const [view, setView] = useState<StoreView>(initialView);
  const [bag, setBag] = useState<BagItem[]>(() => storeRepository.loadBag());
  const [wishlist, setWishlist] = useState<string[]>(() =>
    storeRepository.loadWishlist()
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    storeRepository.loadOrders()
  );
  const [promoCode, setPromoCode] = useState<string>(() =>
    storeRepository.loadPromoCode()
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    storeRepository.loadRecentlyViewed()
  );
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);

  const [isBagOpen, setBagOpen] = useState(false);
  const [isWishlistOpen, setWishlistOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<ToastItem | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashLocation();
      setView(parsed.view);
      if (parsed.view.name !== 'checkout') {
        setLatestOrder(null);
      }
      if (parsed.category) {
        setSelectedCategoryRaw(parsed.category);
      }
      setBagOpen(false);
      setWishlistOpen(false);
      setSearchOpen(false);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [setSelectedCategoryRaw]);

  useEffect(() => {
    document.title = getDocumentTitle(view, selectedCategory);
  }, [view, selectedCategory]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setBagOpen(false);
        setWishlistOpen(false);
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setBagOpen(false);
        setWishlistOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const anyOverlayOpen = isBagOpen || isWishlistOpen || isSearchOpen;
  useEffect(() => {
    if (!anyOverlayOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [anyOverlayOpen]);

  const viewedProductId = view.name === 'product' ? view.productId : '';
  useEffect(() => {
    if (viewedProductId && getProductById(viewedProductId)) {
      setRecentlyViewed((prev) =>
        [viewedProductId, ...prev.filter((id) => id !== viewedProductId)].slice(0, 6)
      );
    }
  }, [viewedProductId]);

  useEffect(() => {
    storeRepository.saveBag(bag);
  }, [bag]);

  useEffect(() => {
    storeRepository.saveWishlist(wishlist);
  }, [wishlist]);

  useEffect(() => {
    storeRepository.saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    storeRepository.savePromoCode(promoCode);
  }, [promoCode]);

  useEffect(() => {
    storeRepository.saveRecentlyViewed(recentlyViewed);
  }, [recentlyViewed]);

  const toastId = toast?.id;
  useEffect(() => {
    if (!toastId) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastId]);

  const showToast = useCallback(
    (message: string, actionLabel?: string, onAction?: () => void) => {
      setToast({ id: Date.now() + Math.random(), message, actionLabel, onAction });
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const pushHash = useCallback((next: StoreView, cat?: CategoryId | 'all') => {
    const targetHash = buildHash(next, cat);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }, []);

  const navigate = useCallback(
    (next: StoreView) => {
      setView(next);
      if (next.name !== 'checkout') setLatestOrder(null);
      pushHash(next, next.name === 'shop' ? selectedCategory : undefined);
      setBagOpen(false);
      setWishlistOpen(false);
      setSearchOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushHash, selectedCategory]
  );

  const setSelectedCategory = useCallback(
    (cat: CategoryId | 'all') => {
      setSelectedCategoryRaw(cat);
      if (view.name === 'shop') pushHash({ name: 'shop' }, cat);
    },
    [pushHash, setSelectedCategoryRaw, view.name]
  );

  const openCategory = useCallback(
    (category: CategoryId | 'all') => {
      setSelectedCategoryRaw(category);
      setView({ name: 'shop' });
      setLatestOrder(null);
      pushHash({ name: 'shop' }, category);
      setBagOpen(false);
      setWishlistOpen(false);
      setSearchOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushHash, setSelectedCategoryRaw]
  );

  const openProduct = useCallback(
    (productId: string) => {
      const next: StoreView = { name: 'product', productId };
      setView(next);
      setLatestOrder(null);
      pushHash(next);
      setBagOpen(false);
      setWishlistOpen(false);
      setSearchOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushHash]
  );

  const resetFilters = useCallback(() => {
    resetFilterValues();
    if (view.name === 'shop') pushHash({ name: 'shop' }, 'all');
  }, [pushHash, resetFilterValues, view.name]);

  const addToBag = useCallback(
    (productId: string, variantId?: string, quantity = 1, openDrawer = false) => {
      const product = getProductById(productId);
      if (!product) return;
      if (!product.inStock) {
        showToast(`${product.name} is currently out of stock.`);
        return;
      }
      const safeQty = clampQuantity(quantity);
      const variant =
        product.variants.find((v) => v.id === variantId) ?? product.variants[0];
      if (!variant) return;
      const unitPriceInr = product.priceInr + (variant.priceDeltaInr ?? 0);
      const key = `${product.id}::${variant.id}`;

      setBag((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? { ...item, quantity: clampQuantity(item.quantity + safeQty) }
              : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            variantId: variant.id,
            variantLabel: variant.label,
            quantity: safeQty,
            unitPriceInr,
          },
        ];
      });

      if (openDrawer) {
        setBagOpen(true);
      } else {
        showToast(`Added ${product.name} to bag`, 'View Bag', () => setBagOpen(true));
      }
    },
    [showToast]
  );

  const updateBagQuantity = useCallback((key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(20, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeBagItem = useCallback((key: string) => {
    setBag((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearBag = useCallback(() => {
    setBag([]);
    setPromoCode('');
  }, []);

  const bagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag]
  );

  const bagSubtotalInr = useMemo(
    () => bag.reduce((sum, item) => sum + item.unitPriceInr * item.quantity, 0),
    [bag]
  );

  const promoDiscountInr = useMemo(() => {
    if (promoCode === STORE_INFO.promoCode && bagSubtotalInr > 0) {
      return Math.round(bagSubtotalInr * STORE_INFO.promoDiscountRate);
    }
    return 0;
  }, [promoCode, bagSubtotalInr]);

  const applyPromoCode = useCallback(
    (raw: string): { ok: boolean; message: string } => {
      const cleaned = raw.trim().toUpperCase();
      if (!cleaned) return { ok: false, message: 'Enter a promo code to apply.' };
      if (cleaned === STORE_INFO.promoCode) {
        setPromoCode(STORE_INFO.promoCode);
        showToast('Code MOKO10 applied — 10% off your bag.');
        return { ok: true, message: '10% welcome discount applied.' };
      }
      return {
        ok: false,
        message: `Code "${cleaned}" not recognized. Try ${STORE_INFO.promoCode} for 10% off.`,
      };
    },
    [showToast]
  );

  const removePromoCode = useCallback(() => setPromoCode(''), []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      const exists = wishlist.includes(productId);
      setWishlist((prev) =>
        exists ? prev.filter((id) => id !== productId) : [productId, ...prev]
      );
      if (product) {
        if (exists) {
          showToast(`Removed ${product.name} from wishlist`);
        } else {
          showToast(`Saved ${product.name} to wishlist`, 'View Saved', () =>
            setWishlistOpen(true)
          );
        }
      }
    },
    [wishlist, showToast]
  );

  const moveWishlistToBag = useCallback(
    (productId: string) => {
      const product = getProductById(productId);
      if (!product || !product.inStock) {
        showToast('This item is currently unavailable.');
        return;
      }
      addToBag(productId, undefined, 1, false);
      setWishlist((prev) => prev.filter((id) => id !== productId));
    },
    [addToBag, showToast]
  );

  const moveAllWishlistToBag = useCallback(() => {
    if (wishlist.length === 0) return;
    const eligibleProducts = wishlist
      .map((id) => getProductById(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p && p.inStock && p.variants[0]));

    if (eligibleProducts.length === 0) {
      showToast('No in-stock wishlist items to move.');
      return;
    }

    setBag((prev) => {
      const next = [...prev];
      for (const product of eligibleProducts) {
        const variant = product.variants[0];
        const unitPriceInr = product.priceInr + (variant.priceDeltaInr ?? 0);
        const key = `${product.id}::${variant.id}`;
        const existingIdx = next.findIndex((item) => item.key === key);
        if (existingIdx >= 0) {
          next[existingIdx] = {
            ...next[existingIdx],
            quantity: clampQuantity(next[existingIdx].quantity + 1),
          };
        } else {
          next.push({
            key,
            productId: product.id,
            variantId: variant.id,
            variantLabel: variant.label,
            quantity: 1,
            unitPriceInr,
          });
        }
      }
      return next;
    });

    const movedIds = new Set(eligibleProducts.map((p) => p.id));
    setWishlist((prev) => prev.filter((id) => !movedIds.has(id)));
    setWishlistOpen(false);
    setBagOpen(true);
    const count = eligibleProducts.length;
    showToast(`Moved ${count} saved ${count === 1 ? 'item' : 'items'} to your bag`);
  }, [wishlist, showToast]);

  const placeOrder = useCallback(
    (order: OrderRecord) => {
      setOrders((prev) => [order, ...prev]);
      storeRepository.recordOrder(order);
      setLatestOrder(order);
      clearBag();
    },
    [clearBag]
  );

  const cancelOrder = useCallback(
    (orderNumber: string) => {
      setOrders((prev) =>
        prev.map((o) =>
          o.orderNumber === orderNumber
            ? { ...o, cancelled: true, status: 'Cancelled by Customer' }
            : o
        )
      );
      showToast(`Order ${orderNumber} has been cancelled`);
    },
    [showToast]
  );

  const reorderFromOrder = useCallback(
    (order: OrderRecord) => {
      let added = 0;
      for (const item of order.items) {
        const product = getProductById(item.productId);
        if (!product || !product.inStock) continue;
        const matchedVariant =
          product.variants.find((v) => v.label === item.variantLabel) ??
          product.variants[0];
        if (!matchedVariant) continue;
        const qty = clampQuantity(item.quantity);
        addToBag(product.id, matchedVariant.id, qty, false);
        added += qty;
      }
      if (added > 0) {
        setBagOpen(true);
        showToast(
          `Added ${added} item${added === 1 ? '' : 's'} from ${order.orderNumber} to bag`
        );
      }
    },
    [addToBag, showToast]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      view,
      navigate,
      openCategory,
      openProduct,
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
      bag,
      bagCount,
      bagSubtotalInr,
      promoCode,
      promoDiscountInr,
      applyPromoCode,
      removePromoCode,
      addToBag,
      updateBagQuantity,
      removeBagItem,
      clearBag,
      wishlist,
      wishlistCount: wishlist.length,
      isWishlisted,
      toggleWishlist,
      moveWishlistToBag,
      moveAllWishlistToBag,
      recentlyViewed,
      isBagOpen,
      setBagOpen,
      isWishlistOpen,
      setWishlistOpen,
      isSearchOpen,
      setSearchOpen,
      orders,
      latestOrder,
      setLatestOrder,
      placeOrder,
      cancelOrder,
      reorderFromOrder,
      toast,
      showToast,
      dismissToast,
    }),
    [
      view,
      navigate,
      openCategory,
      openProduct,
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
      bag,
      bagCount,
      bagSubtotalInr,
      promoCode,
      promoDiscountInr,
      applyPromoCode,
      removePromoCode,
      addToBag,
      updateBagQuantity,
      removeBagItem,
      clearBag,
      wishlist,
      isWishlisted,
      toggleWishlist,
      moveWishlistToBag,
      moveAllWishlistToBag,
      recentlyViewed,
      isBagOpen,
      isWishlistOpen,
      isSearchOpen,
      orders,
      latestOrder,
      placeOrder,
      cancelOrder,
      reorderFromOrder,
      toast,
      showToast,
      dismissToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const initialLoc = useMemo(() => parseHashLocation(), []);
  return (
    <CatalogFilterProvider initialCategory={initialLoc.category ?? 'all'}>
      <StoreProviderInner initialView={initialLoc.view}>
        {children}
      </StoreProviderInner>
    </CatalogFilterProvider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}

export { useCatalogFilters };
