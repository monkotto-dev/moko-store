import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CATEGORIES, PRODUCTS, STORE_INFO, getProductById } from '../data/catalog';
import type {
  BagItem,
  CategoryId,
  OrderRecord,
  PriceBand,
  SortOption,
  StoreView,
  ToastItem,
} from '../types/store';

const STORAGE_KEYS = {
  bag: 'moko_store_bag_v1',
  wishlist: 'moko_store_wishlist_v1',
  orders: 'moko_store_orders_v1',
  promo: 'moko_store_promo_v1',
  recent: 'moko_store_recent_v1',
} as const;

const VALID_CATEGORY_IDS = new Set<string>(CATEGORIES.map((c) => c.id));

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function parseHashLocation(): { view: StoreView; category?: CategoryId | 'all' } {
  try {
    const rawHash = window.location.hash.replace(/^#/, '') || '/';
    const clean = rawHash.startsWith('/') ? rawHash : `/${rawHash}`;
    const parts = clean.split('/').filter(Boolean);

    if (parts.length === 0) {
      return { view: { name: 'home' } };
    }
    if (parts[0] === 'shop') {
      const cat = parts[1];
      if (cat && VALID_CATEGORY_IDS.has(cat)) {
        return { view: { name: 'shop' }, category: cat as CategoryId };
      }
      return { view: { name: 'shop' }, category: 'all' };
    }
    if (parts[0] === 'product' && parts[1]) {
      return { view: { name: 'product', productId: decodeURIComponent(parts[1]) } };
    }
    if (parts[0] === 'checkout') return { view: { name: 'checkout' } };
    if (parts[0] === 'showroom') return { view: { name: 'showroom' } };
    if (parts[0] === 'orders') return { view: { name: 'orders' } };
    return { view: { name: 'home' } };
  } catch {
    return { view: { name: 'home' } };
  }
}

function buildHash(view: StoreView, category?: CategoryId | 'all'): string {
  switch (view.name) {
    case 'home':
      return '#/';
    case 'shop':
      return category && category !== 'all' ? `#/shop/${category}` : '#/shop';
    case 'product':
      return `#/product/${encodeURIComponent(view.productId)}`;
    case 'checkout':
      return '#/checkout';
    case 'showroom':
      return '#/showroom';
    case 'orders':
      return '#/orders';
  }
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

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const initialLoc = useMemo(() => parseHashLocation(), []);
  const [view, setView] = useState<StoreView>(initialLoc.view);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategoryState] = useState<CategoryId | 'all'>(
    initialLoc.category ?? 'all'
  );
  const [priceBand, setPriceBand] = useState<PriceBand>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [bag, setBag] = useState<BagItem[]>(() => safeReadStorage<BagItem[]>(STORAGE_KEYS.bag, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    safeReadStorage<string[]>(STORAGE_KEYS.wishlist, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    safeReadStorage<OrderRecord[]>(STORAGE_KEYS.orders, [])
  );
  const [promoCode, setPromoCode] = useState<string>(() =>
    safeReadStorage<string>(STORAGE_KEYS.promo, '')
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    safeReadStorage<string[]>(STORAGE_KEYS.recent, [])
  );
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);

  const [isBagOpen, setBagOpen] = useState(false);
  const [isWishlistOpen, setWishlistOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<ToastItem | null>(null);

  // Sync browser Back / Forward hash changes
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashLocation();
      setView(parsed.view);
      if (parsed.category) {
        setSelectedCategoryState(parsed.category);
      }
      setBagOpen(false);
      setWishlistOpen(false);
      setSearchOpen(false);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global keyboard shortcuts (Cmd/Ctrl+K for search, Escape to close drawers)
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

  // Body scroll lock when any overlay drawer/modal is open
  const anyOverlayOpen = isBagOpen || isWishlistOpen || isSearchOpen;
  useEffect(() => {
    if (!anyOverlayOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [anyOverlayOpen]);

  // Track recently viewed products
  useEffect(() => {
    if (view.name === 'product' && getProductById(view.productId)) {
      setRecentlyViewed((prev) => {
        const next = [view.productId, ...prev.filter((id) => id !== view.productId)].slice(0, 6);
        return next;
      });
    }
  }, [view.name === 'product' ? view.productId : '']);

  // Persist states
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.bag, JSON.stringify(bag));
    } catch {
      // ignore storage quota issues
    }
  }, [bag]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.promo, JSON.stringify(promoCode));
    } catch {
      // ignore
    }
  }, [promoCode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(recentlyViewed));
    } catch {
      // ignore
    }
  }, [recentlyViewed]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [toast?.id]);

  const showToast = (message: string, actionLabel?: string, onAction?: () => void) => {
    setToast({
      id: Date.now(),
      message,
      actionLabel,
      onAction,
    });
  };

  const dismissToast = () => setToast(null);

  const pushHash = (next: StoreView, cat?: CategoryId | 'all') => {
    const targetHash = buildHash(next, cat);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  };

  const navigate = (next: StoreView) => {
    setView(next);
    pushHash(next, next.name === 'shop' ? selectedCategory : undefined);
    setBagOpen(false);
    setWishlistOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setSelectedCategory = (cat: CategoryId | 'all') => {
    setSelectedCategoryState(cat);
    if (view.name === 'shop') {
      pushHash({ name: 'shop' }, cat);
    }
  };

  const openCategory = (category: CategoryId | 'all') => {
    setSelectedCategoryState(category);
    setView({ name: 'shop' });
    pushHash({ name: 'shop' }, category);
    setBagOpen(false);
    setWishlistOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProduct = (productId: string) => {
    const next: StoreView = { name: 'product', productId };
    setView(next);
    pushHash(next);
    setBagOpen(false);
    setWishlistOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategoryState('all');
    setPriceBand('all');
    setInStockOnly(false);
    setSortBy('featured');
    if (view.name === 'shop') {
      pushHash({ name: 'shop' }, 'all');
    }
  };

  const addToBag = (
    productId: string,
    variantId?: string,
    quantity = 1,
    openDrawer = false
  ) => {
    const product = getProductById(productId);
    if (!product) return;
    const variant =
      product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    const unitPriceInr = product.priceInr + (variant.priceDeltaInr ?? 0);
    const key = `${product.id}::${variant.id}`;

    setBag((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(20, item.quantity + quantity) }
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
          quantity,
          unitPriceInr,
        },
      ];
    });

    if (openDrawer) {
      setBagOpen(true);
    } else {
      showToast(`Added ${product.name} to bag`, 'View Bag', () => setBagOpen(true));
    }
  };

  const updateBagQuantity = (key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(20, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeBagItem = (key: string) => {
    setBag((prev) => prev.filter((item) => item.key !== key));
  };

  const clearBag = () => {
    setBag([]);
    setPromoCode('');
  };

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

  const applyPromoCode = (raw: string): { ok: boolean; message: string } => {
    const cleaned = raw.trim().toUpperCase();
    if (!cleaned) {
      return { ok: false, message: 'Enter a promo code to apply.' };
    }
    if (cleaned === STORE_INFO.promoCode) {
      setPromoCode(STORE_INFO.promoCode);
      showToast('Code MOKO10 applied — 10% off your bag.');
      return { ok: true, message: '10% welcome discount applied.' };
    }
    return {
      ok: false,
      message: `Code "${cleaned}" not recognized. Try ${STORE_INFO.promoCode} for 10% off.`,
    };
  };

  const removePromoCode = () => {
    setPromoCode('');
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const toggleWishlist = (productId: string) => {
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
  };

  const moveWishlistToBag = (productId: string) => {
    addToBag(productId, undefined, 1, false);
    setWishlist((prev) => prev.filter((id) => id !== productId));
  };

  const moveAllWishlistToBag = () => {
    if (wishlist.length === 0) return;
    const count = wishlist.length;
    wishlist.forEach((id) => {
      const product = getProductById(id);
      if (!product) return;
      const variant = product.variants[0];
      const unitPriceInr = product.priceInr + (variant.priceDeltaInr ?? 0);
      const key = `${product.id}::${variant.id}`;
      setBag((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? { ...item, quantity: Math.min(20, item.quantity + 1) }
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
            quantity: 1,
            unitPriceInr,
          },
        ];
      });
    });
    setWishlist([]);
    setWishlistOpen(false);
    setBagOpen(true);
    showToast(`Moved ${count} saved ${count === 1 ? 'item' : 'items'} to your bag`);
  };

  const placeOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setLatestOrder(order);
    clearBag();
  };

  const cancelOrder = (orderNumber: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.orderNumber === orderNumber
          ? { ...o, cancelled: true, status: 'Cancelled by Customer' }
          : o
      )
    );
    showToast(`Order ${orderNumber} has been cancelled`);
  };

  const reorderFromOrder = (order: OrderRecord) => {
    let added = 0;
    order.items.forEach((item) => {
      const product = getProductById(item.productId);
      if (!product) return;
      const matchedVariant =
        product.variants.find((v) => v.label === item.variantLabel) ??
        product.variants[0];
      addToBag(product.id, matchedVariant.id, item.quantity, false);
      added += item.quantity;
    });
    if (added > 0) {
      setBagOpen(true);
      showToast(`Added ${added} item${added === 1 ? '' : 's'} from ${order.orderNumber} to bag`);
    }
  };

  const value: StoreContextValue = {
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
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
