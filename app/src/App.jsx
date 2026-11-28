import { createContext, lazy, Suspense, useContext, useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Navbar, Footer, BagDrawer, SearchOverlay } from "./components/Chrome";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Product from "./pages/Product";
import Wishlist from "./pages/Wishlist";
import Checkout from "./pages/Checkout";
import Order from "./pages/Order";
import Track from "./pages/Track";
import Account from "./pages/Account";
import About from "./pages/About";
import Help from "./pages/Help";
import NotFound from "./pages/NotFound";

const Admin = lazy(() => import("./pages/admin/Admin"));

const UI = createContext(null);
export const useUI = () => useContext(UI);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

export default function App() {
  const [bag, setBag] = useState(false);
  const [search, setSearch] = useState(false);
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin");
  // Leaving a page closes any open overlay so it never covers the next one.
  useEffect(() => {
    setBag(false);
    setSearch(false);
  }, [pathname]);
  return (
    <UI.Provider value={{ openBag: () => setBag(true) }}>
      <ScrollToTop />
      {!isAdmin && <Navbar onBag={() => setBag(true)} onSearch={() => setSearch(true)} />}
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<Order />} />
          <Route path="/track" element={<Track />} />
          <Route path="/account" element={<Account />} />
          <Route path="/about" element={<About />} />
          <Route path="/help" element={<Help />} />
          <Route path="/admin/*" element={<Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-ink text-paper">Loading…</div>}><Admin /></Suspense>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
      <BagDrawer open={bag} onClose={() => setBag(false)} />
      <SearchOverlay open={search} onClose={() => setSearch(false)} />
    </UI.Provider>
  );
}
