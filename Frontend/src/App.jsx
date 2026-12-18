import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { WishlistProvider } from './context/WishlistContext';
import { ShopCMSProvider } from './context/ShopCMSContext';
import { AuthProvider } from './context/AuthContext';

import Navbar         from './components/Navbar';
import CartDrawer     from './components/CartDrawer';
import Footer         from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import ErrorBoundary  from './components/ErrorBoundary';

import Home           from './pages/Home';
import GoldCollection from './pages/GoldCollection';
import SilverCollection from './pages/SilverCollection';
import ProductDetails from './pages/ProductDetails';
import NewArrivals    from './pages/NewArrivals';
import BestSellers    from './pages/BestSellers';
import Wishlist       from './pages/Wishlist';
import Cart           from './pages/Cart';
import About          from './pages/About';
import Contact        from './pages/Contact';
import PrivacyPolicy  from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import ReturnPolicy   from './pages/ReturnPolicy';
import CalculatorPage from './pages/CalculatorPage';
import Auth           from './pages/Auth';
import Account        from './pages/Account';
import Admin          from './pages/Admin';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

const NotFound = () => (
  <div className="min-h-[65vh] flex flex-col items-center justify-center bg-[#F5EFE0] text-[#1E1A16] px-4 text-center">
    <span className="text-[#B8870B] text-xs tracking-widest uppercase font-sans mb-2">404 — Page Not Found</span>
    <h1 className="font-serif text-4xl sm:text-5xl font-normal mb-4">We couldn't find that page</h1>
    <p className="text-sm text-[#6E6558] max-w-md mb-8 font-light leading-relaxed">
      The jewellery collection or page you were seeking may have moved or no longer exists.
    </p>
    <a
      href="/"
      className="px-7 py-3 bg-[#1A3025] text-[#E8DFC8] font-sans text-xs tracking-wide uppercase font-medium hover:bg-[#132419] transition-colors shadow-sm"
    >
      Return to Homepage
    </a>
  </div>
);

const AppLayout = ({ children }) => {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');
  const isAuthPage = ['/login', '/signup', '/register'].includes(pathname);
  const hideChrome = isAdmin || isAuthPage;

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF7F0] text-[#2D211C] selection:bg-[#C49338] selection:text-white">
      {!hideChrome && <CartDrawer />}
      {!hideChrome && <Navbar />}
      <main className="flex-grow">
        {children}
      </main>
      {!hideChrome && <Footer />}
      {!hideChrome && <WhatsAppButton />}
    </div>
  );
};

function App() {
  return (
    <ShopCMSProvider>
      <AuthProvider>
        <WishlistProvider>
          <Router>
            <ScrollToTop />
            <AppLayout>
              <ErrorBoundary>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/gold" element={<GoldCollection />} />
                <Route path="/silver" element={<SilverCollection />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/new-arrivals" element={<NewArrivals />} />
                <Route path="/best-sellers" element={<BestSellers />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/calculator" element={<CalculatorPage />} />
                <Route path="/price-calculator" element={<CalculatorPage />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms-and-conditions" element={<TermsConditions />} />
                <Route path="/return-policy" element={<ReturnPolicy />} />
                <Route path="/login" element={<Auth />} />
                <Route path="/signup" element={<Auth />} />
                <Route path="/register" element={<Auth />} />
                <Route path="/account" element={<Account />} />
                <Route path="/orders" element={<Account />} />
                <Route path="/my-orders" element={<Account />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
              </ErrorBoundary>
            </AppLayout>
          </Router>
        </WishlistProvider>
      </AuthProvider>
    </ShopCMSProvider>
  );
}

export default App;
