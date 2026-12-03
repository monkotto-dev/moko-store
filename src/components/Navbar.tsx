import { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { CATEGORIES, STORE_INFO } from '../data/catalog';
import { useStore } from '../context/StoreContext';

export function Navbar() {
  const {
    view,
    selectedCategory,
    navigate,
    openCategory,
    bagCount,
    wishlistCount,
    orders,
    setBagOpen,
    setWishlistOpen,
    setSearchOpen,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const isHardwareShop = view.name === 'shop' && selectedCategory === 'hardware';

  const navItems: Array<{ label: string; active: boolean; onClick: () => void }> = [
    {
      label: 'Shop',
      active: (view.name === 'shop' && !isHardwareShop) || view.name === 'product',
      onClick: () => {
        setMobileMenuOpen(false);
        openCategory('all');
      },
    },
    {
      label: 'Hardware',
      active: isHardwareShop,
      onClick: () => {
        setMobileMenuOpen(false);
        openCategory('hardware');
      },
    },
    {
      label: 'Showroom',
      active: view.name === 'showroom',
      onClick: () => {
        setMobileMenuOpen(false);
        navigate({ name: 'showroom' });
      },
    },
    {
      label: orders.length > 0 ? `Orders (${orders.length})` : 'Orders',
      active: view.name === 'orders',
      onClick: () => {
        setMobileMenuOpen(false);
        navigate({ name: 'orders' });
      },
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#F6F3EC]/95 backdrop-blur-md border-b border-[#1C1B19]/10">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            navigate({ name: 'home' });
          }}
          className="font-serif text-[22px] sm:text-[26px] font-semibold tracking-tight text-[#1C1B19] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#7D612D] transition-colors"
        >
          Moko Store
        </button>

        {/* Zone 2: 4 Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#625D55]"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              aria-current={item.active ? 'page' : undefined}
              onClick={item.onClick}
              className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#1C1B19] ${
                item.active
                  ? 'text-[#1C1B19] after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#9A7B3E]'
                  : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Compact Mobile-Friendly Action Controls */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setSearchOpen(true);
            }}
            aria-label="Search Moko Store"
            className="w-10 h-10 flex items-center justify-center rounded-md text-[#1C1B19] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px] stroke-[1.75]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setWishlistOpen(true);
            }}
            aria-label={`Wishlist, ${wishlistCount} saved items`}
            className="relative w-10 h-10 flex items-center justify-center rounded-md text-[#1C1B19] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
          >
            <Heart className="w-[18px] h-[18px] stroke-[1.75]" />
            {wishlistCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#7D612D] text-[#FBF9F5] text-[10px] font-mono font-medium tabular-nums flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setBagOpen(true);
            }}
            aria-label={`Shopping bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`}
            className="h-10 px-3 sm:px-4 rounded-md bg-[#1C1B19] text-[#F6F3EC] hover:bg-[#32302C] transition-colors flex items-center gap-1.5 sm:gap-2 text-xs font-medium tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
            <span className="hidden sm:inline">Bag</span>
            <span className="font-mono tabular-nums text-[#D9C7A3]">
              ({bagCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-md text-[#1C1B19] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#1C1B19]/10 bg-[#FBF9F5] px-4 py-4 max-h-[80svh] overflow-y-auto shadow-lg">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className={`text-left px-3 py-3 rounded-md text-sm font-medium transition-colors ${
                  item.active
                    ? 'bg-[#EFEAE0] text-[#1C1B19]'
                    : 'text-[#625D55] hover:bg-[#EFEAE0]/60 hover:text-[#1C1B19]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="mt-4 pt-4 border-t border-[#1C1B19]/10">
            <p className="px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#7D612D] mb-2">
              Departments
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openCategory(category.id);
                  }}
                  className="text-left px-3 py-2.5 rounded-md text-xs font-medium text-[#1C1B19] bg-[#F6F3EC] hover:bg-[#EFEAE0] transition-colors"
                >
                  {category.shortName}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-4 pt-3 border-t border-[#1C1B19]/10 px-3 text-xs text-[#625D55]">
            {STORE_INFO.fullAddress} · {STORE_INFO.phone}
          </p>
        </div>
      )}
    </header>
  );
}
