import { StoreProvider, useStore } from './context/StoreContext';
import { BagDrawer } from './components/BagDrawer';
import { CheckoutView } from './components/CheckoutView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { OrdersView } from './components/OrdersView';
import { ProductDetailView } from './components/ProductDetailView';
import { SearchModal } from './components/SearchModal';
import { ShopView } from './components/ShopView';
import { ShowroomView } from './components/ShowroomView';
import { Toast } from './components/Toast';
import { WishlistDrawer } from './components/WishlistDrawer';

function MokoStoreShell() {
  const { view } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F3EC] text-[#1C1B19]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-md focus:bg-[#1C1B19] focus:text-[#F6F3EC] focus:text-xs focus:font-medium"
      >
        Skip to main content
      </a>
      <Navbar />

      <main id="main-content" className="flex-1">
        {view.name === 'home' && <HomeView />}
        {view.name === 'shop' && <ShopView />}
        {view.name === 'product' && (
          <ProductDetailView key={view.productId} productId={view.productId} />
        )}
        {view.name === 'checkout' && <CheckoutView />}
        {view.name === 'showroom' && <ShowroomView />}
        {view.name === 'orders' && <OrdersView />}
      </main>

      <Footer />

      <BagDrawer />
      <WishlistDrawer />
      <SearchModal />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <MokoStoreShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
