import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Heart, ShoppingBag, User, Menu as MenuIcon, X, Trash2, ArrowRight, Truck, RotateCcw, ShieldCheck } from "lucide-react";
import { Button, Drawer, QtyStepper, Empty } from "./ui";
import { GiftArt, Price } from "./Shop";
import { useStore, useToast } from "../store/store";
import { FREE_SHIPPING_OVER, store as shop, types } from "../data/catalog";
import { money, stockKey, validators } from "../lib/utils";
import BrandMark from "./BrandMark";

const nav = [
  { to: "/shop?cat=women", label: "Women" },
  { to: "/shop?cat=men", label: "Men" },
  { to: "/shop?cat=accessories", label: "Accessories" },
  { to: "/shop?sale=1", label: "Sale" },
  { to: "/about", label: "Our story" },
];

export function Logo({ light }) {
  return (
    <Link to="/" aria-label="Mixtas — home" className={`flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight ${light ? "text-paper" : "text-ink"}`}>
      <BrandMark light={light} className="h-8 w-8" />
      <span>MIXTAS<span className="text-sun">.</span></span>
    </Link>
  );
}

/* Full-screen search with instant results as you type. */
function SearchOverlay({ open, onClose }) {
  const { catalog } = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    if (open) setTimeout(() => ref.current?.focus(), 50);
    else setQ("");
  }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const esc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, onClose]);

  const term = q.trim().toLowerCase();
  const results = term
    ? catalog.filter((p) => !p.hidden && `${p.name} ${p.type} ${p.category} ${p.colors.map((c) => c.name).join(" ")} ${p.description}`.toLowerCase().includes(term))
    : [];
  const go = (e) => {
    e.preventDefault();
    if (!term) return;
    onClose();
    navigate(`/shop?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] bg-ink/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div initial={{ y: -30 }} animate={{ y: 0 }} exit={{ y: -30 }} className="bg-paper shadow-lift" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Search">
            <form onSubmit={go} className="container-x flex items-center gap-4 py-6">
              <Search className="text-stone" />
              <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search jackets, dresses, linen…" aria-label="Search products" className="flex-1 bg-transparent font-display text-2xl font-semibold outline-none placeholder:text-stone/50 sm:text-4xl" />
              <button type="button" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-ink/5" aria-label="Close search"><X /></button>
            </form>
            {term && (
              <div className="container-x max-h-[60vh] overflow-y-auto border-t border-line pb-8 pt-6">
                {results.length === 0 ? (
                  <p className="text-stone">Nothing for “{q}”. Try “denim” or “dress”.</p>
                ) : (
                  <>
                    <p className="mb-4 text-sm text-stone">{results.length} {results.length === 1 ? "result" : "results"}</p>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
                      {results.slice(0, 12).map((p) => (
                        <Link key={p.id} to={`/product/${p.id}`} onClick={onClose} className="group">
                          {p.gift ? <GiftArt className="rounded-xl" amount="€25+" /> : <img src={p.colors[0].images[0]} alt="" className="aspect-[4/5] w-full rounded-xl object-cover" />}
                          <p className="mt-2 text-sm font-semibold group-hover:underline">{p.name}</p>
                          <Price p={p} className="text-sm" />
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
            {!term && (
              <div className="container-x flex flex-wrap gap-2 pb-6">
                {types.slice(0, 6).map((t) => (
                  <Link key={t.id} to={`/shop?type=${t.id}`} onClick={onClose} className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-ink">{t.label}</Link>
                ))}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function BagDrawer({ open, onClose }) {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const subtotal = state.cart.reduce((s, l) => s + l.price * l.qty, 0);
  const toFree = Math.max(0, FREE_SHIPPING_OVER - subtotal);
  const count = state.cart.reduce((s, l) => s + l.qty, 0);

  return (
    <Drawer open={open} onClose={onClose} label="Your bag">
      <div className="flex items-center justify-between border-b border-line px-6 py-5">
        <h2 className="font-display text-2xl font-bold">Your bag <span className="text-stone">({count})</span></h2>
        <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink/5" aria-label="Close"><X size={20} /></button>
      </div>
      {state.cart.length === 0 ? (
        <div className="flex flex-1 items-center p-6">
          <Empty icon={ShoppingBag} title="Your bag is empty" text="Good things are waiting in the shop." action={<Button onClick={() => { onClose(); navigate("/shop"); }}>Start shopping</Button>} />
        </div>
      ) : (
        <>
          <div className="border-b border-line px-6 py-4">
            <p className="text-sm">{toFree > 0 ? <>You're <b>{money(toFree)}</b> away from free shipping.</> : <b className="text-moss">Free standard shipping unlocked.</b>}</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cloud"><div className="h-full rounded-full bg-ink transition-all" style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_OVER) * 100)}%` }} /></div>
          </div>
          <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
            {state.cart.map((l) => {
              const max = l.gift ? 10 : state.stock[stockKey(l.productId, l.colorId, l.size)] ?? 0;
              return (
                <li key={l.key} className="flex gap-4 py-5">
                  <Link to={`/product/${l.productId}`} onClick={onClose} className="shrink-0">
                    {l.image ? <img src={l.image} alt="" className="h-28 w-[90px] rounded-xl object-cover" /> : <GiftArt amount={l.size} className="h-28 w-[90px] rounded-xl !p-2 [&_p]:!text-sm" />}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3">
                      <p className="font-semibold">{l.name}</p>
                      <p className="font-semibold tabular-nums">{money(l.price * l.qty)}</p>
                    </div>
                    <p className="text-sm text-stone">{l.gift ? `Amount ${l.size}` : `${l.colorName} · Size ${l.size}`}</p>
                    {!l.gift && l.qty > max && <p className="mt-1 text-sm font-semibold text-sale">Only {max} left, please reduce.</p>}
                    <div className="mt-3 flex items-center justify-between">
                      <QtyStepper size="sm" min={0} max={Math.max(1, max)} value={l.qty} onChange={(qty) => dispatch({ type: "cart/qty", key: l.key, qty })} />
                      <button type="button" onClick={() => dispatch({ type: "cart/remove", key: l.key })} className="flex items-center gap-1 text-sm text-stone hover:text-sale"><Trash2 size={14} /> Remove</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="border-t border-line bg-white px-6 py-5">
            <div className="flex items-baseline justify-between"><span className="text-stone">Subtotal</span><span className="font-display text-3xl font-bold tabular-nums">{money(subtotal)}</span></div>
            <p className="text-xs text-stone">Shipping and discounts calculated at checkout. Prices include VAT.</p>
            <Button className="mt-4 w-full" size="lg" onClick={() => { onClose(); navigate("/checkout"); }}>Checkout <ArrowRight size={18} /></Button>
          </div>
        </>
      )}
    </Drawer>
  );
}

export function Navbar({ onBag, onSearch }) {
  const { state, user } = useStore();
  const { pathname, search } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const bagCount = state.cart.reduce((s, l) => s + l.qty, 0);
  useEffect(() => setOpen(false), [pathname, search]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const icon = "relative flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-ink/5";
  const active = (to) => `${pathname}${search}` === to;

  return (
    <>
      <div className="overflow-hidden bg-ink py-2 text-xs font-semibold text-paper">
        <div className="flex w-max animate-marquee gap-12 whitespace-nowrap">
          {[0, 1].map((k) => (
            <div key={k} className="flex gap-12" aria-hidden={k === 1}>
              {["Free shipping over €80", "Free 30-day returns", "Made in small runs in Kosovo & Portugal", "New: linen for summer", "Use WELCOME15 for 15% off your first order"].map((t) => <span key={t}>✦ {t}</span>)}
            </div>
          ))}
        </div>
      </div>
      <header className={`sticky top-0 z-50 border-b transition-colors ${scrolled ? "border-line bg-paper/90 backdrop-blur-xl" : "border-transparent bg-paper"}`}>
        <div className="container-x flex h-16 items-center justify-between gap-4 sm:h-20">
          <div className="flex items-center gap-2 lg:hidden">
            <button type="button" className={icon} onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Menu">{open ? <X /> : <MenuIcon />}</button>
          </div>
          <Logo />
          <nav className="hidden flex-1 justify-center gap-1 lg:flex">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} className={() => `rounded-full px-4 py-2 text-sm font-semibold transition ${active(n.to) ? "bg-ink text-paper" : n.label === "Sale" ? "text-sale hover:bg-sale/10" : "hover:bg-ink/5"}`}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center">
            <button type="button" className={icon} onClick={onSearch} aria-label="Search"><Search size={20} /></button>
            <Link to="/account" className={`${icon} hidden sm:flex`} aria-label={user ? `Account (${user.name})` : "Sign in"}>
              <User size={20} />
              {user && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-moss" />}
            </Link>
            <Link to="/wishlist" className={icon} aria-label={`Wishlist, ${state.wishlist.length} items`}>
              <Heart size={20} />
              {state.wishlist.length > 0 && <span className="absolute -right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold text-paper">{state.wishlist.length}</span>}
            </Link>
            <button type="button" className={icon} onClick={onBag} aria-label={`Bag, ${bagCount} items`}>
              <ShoppingBag size={20} />
              {bagCount > 0 && <span className="absolute -right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-sun px-1 text-[10px] font-bold text-ink">{bagCount}</span>}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden border-t border-line bg-paper lg:hidden">
              <div className="container-x flex flex-col py-3">
                {[...nav, { to: "/shop", label: "Shop all" }, { to: "/account", label: user ? "My account" : "Sign in" }, { to: "/track", label: "Track an order" }].map((n) => (
                  <Link key={n.to + n.label} to={n.to} className={`border-b border-line py-4 font-display text-3xl font-bold ${n.label === "Sale" ? "text-sale" : ""}`}>{n.label}</Link>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

export function Footer() {
  const { dispatch } = useStore();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const perks = useMemo(() => [
    { icon: Truck, title: "Free shipping over €80", text: "Same-day in Prishtinë" },
    { icon: RotateCcw, title: "30-day free returns", text: "Start online in a minute" },
    { icon: ShieldCheck, title: "Secure checkout", text: "Cards, gift cards, cash on delivery" },
  ], []);

  return (
    <footer className="bg-ink text-paper">
      <div className="border-b border-paper/10">
        <div className="container-x grid gap-6 py-10 sm:grid-cols-3">
          {perks.map((p) => (
            <div key={p.title} className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sun text-ink"><p.icon size={20} /></span>
              <div><p className="font-semibold">{p.title}</p><p className="text-sm text-paper/60">{p.text}</p></div>
            </div>
          ))}
        </div>
      </div>
      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-paper/60">Considered clothing made in small runs. Fewer, better pieces, worn for years.</p>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              const m = validators.email(email);
              if (m) return setError(m);
              dispatch({ type: "subscribe", email: email.trim().toLowerCase() });
              setEmail("");
              setError("");
              toast("You're in. Check your inbox for 15% off.");
            }}
            className="mt-6"
          >
            <p className="text-sm font-semibold">Get 15% off your first order</p>
            <div className="mt-2 flex max-w-sm rounded-full border border-paper/20 p-1 focus-within:border-sun">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" aria-label="Email address" className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-paper/40" />
              <button type="submit" className="rounded-full bg-sun px-5 py-2.5 text-sm font-bold text-ink hover:bg-paper">Join</button>
            </div>
            {error && <p className="mt-2 text-sm text-sun">{error}</p>}
          </form>
        </div>
        {[
          ["Shop", [["/shop?cat=women", "Women"], ["/shop?cat=men", "Men"], ["/shop?cat=accessories", "Accessories"], ["/shop?sale=1", "Sale"], ["/product/gift-card", "Gift cards"]]],
          ["Help", [["/track", "Track an order"], ["/account", "Returns"], ["/help", "Shipping & FAQ"], ["/help#contact", "Contact us"]]],
          ["Mixtas", [["/about", "Our story"], ["/about#studio", "The studio"], ["/admin", "Staff login"]]],
        ].map(([title, links]) => (
          <div key={title}>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-sun">{title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-paper/70">
              {links.map(([to, l]) => <li key={to}><Link to={to} className="hover:text-paper">{l}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-x flex flex-col gap-2 border-t border-paper/10 py-6 text-xs text-paper/45 sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} Mixtas · {shop.address}. A portfolio project by Albina Demaj.</p>
        <p>Demo store: orders and payments are simulated and stay in your browser.</p>
      </div>
    </footer>
  );
}

export { SearchOverlay };
