import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { products } from "../data/catalog";
import { AUTO_STEPS, ORDER_FLOW, code, initialStock, stockKey, withOverrides } from "../lib/utils";

/*
 * Everything is persisted to localStorage: bag, wishlist, accounts, orders,
 * returns and live stock. The admin dashboard reads the same data, even from
 * another tab. There is no server.
 */

const KEY = "mixtas:v1";

const initial = () => ({
  cart: [],
  wishlist: [],
  recent: [],
  orders: [],
  returns: [],
  reviews: [],
  users: [],
  session: null, // email of the signed-in customer
  stock: initialStock(),
  overrides: {},
  messages: [],
  subscribers: [],
  giftCards: [], // issued gift cards { code, balance }
});

const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initial();
    const s = { ...initial(), ...JSON.parse(raw) };
    s.stock = { ...initialStock(), ...s.stock }; // new products get their launch stock
    return s;
  } catch {
    return initial();
  }
};

const FINAL = ["delivered", "cancelled", "refunded"];

function reducer(state, a) {
  switch (a.type) {
    case "hydrate":
      return a.state;

    /* bag */
    case "cart/add": {
      const found = state.cart.find((l) => l.key === a.line.key);
      const cart = found ? state.cart.map((l) => (l.key === a.line.key ? { ...l, qty: Math.min(l.qty + a.line.qty, a.max ?? 99) } : l)) : [...state.cart, a.line];
      return { ...state, cart };
    }
    case "cart/qty":
      return { ...state, cart: state.cart.map((l) => (l.key === a.key ? { ...l, qty: a.qty } : l)).filter((l) => l.qty > 0) };
    case "cart/remove":
      return { ...state, cart: state.cart.filter((l) => l.key !== a.key) };
    case "cart/clear":
      return { ...state, cart: [] };

    /* wishlist & recently viewed */
    case "wish/toggle":
      return { ...state, wishlist: state.wishlist.includes(a.id) ? state.wishlist.filter((x) => x !== a.id) : [a.id, ...state.wishlist] };
    case "recent/add":
      return { ...state, recent: [a.id, ...state.recent.filter((x) => x !== a.id)].slice(0, 8) };

    /* orders */
    case "order/place": {
      const stock = { ...state.stock };
      for (const l of a.order.lines) if (!l.gift) stock[stockKey(l.productId, l.colorId, l.size)] -= l.qty;
      const giftCards = a.order.giftCard
        ? state.giftCards.map((g) => (g.code === a.order.giftCard.code ? { ...g, balance: g.balance - a.order.giftCard.used } : g))
        : state.giftCards;
      const issued = a.order.lines.filter((l) => l.gift).flatMap((l) => Array.from({ length: l.qty }, () => ({ code: `GIFT-${code(4)}-${code(4)}`, balance: l.price, orderId: a.order.id })));
      return { ...state, cart: [], stock, giftCards: [...giftCards, ...issued], orders: [{ ...a.order, issuedGiftCards: issued.map((g) => g.code) }, ...state.orders] };
    }
    case "order/import":
      return { ...state, orders: [...state.orders, a.order].sort((x, y) => y.placedAt - x.placedAt) };
    case "order/status": {
      const order = state.orders.find((o) => o.id === a.id);
      let stock = state.stock;
      // Cancelling puts the items back on the shelf.
      if (a.status === "cancelled" && order && !["cancelled", "refunded"].includes(order.status)) {
        stock = { ...stock };
        for (const l of order.lines) if (!l.gift) stock[stockKey(l.productId, l.colorId, l.size)] += l.qty;
      }
      return {
        ...state,
        stock,
        orders: state.orders.map((o) =>
          o.id === a.id
            ? { ...o, status: a.status, auto: false, tracking: a.tracking ?? o.tracking, history: [...o.history, { status: a.status, at: Date.now() }] }
            : o
        ),
      };
    }
    case "order/tick": {
      let changed = false;
      const orders = state.orders.map((o) => {
        if (!o.auto || FINAL.includes(o.status)) return o;
        const elapsed = (Date.now() - o.placedAt) / 1000;
        let idx = 0;
        AUTO_STEPS.forEach((s, i) => elapsed >= s && (idx = i));
        if (!o.physical) idx = 3; // gift cards are delivered instantly
        const next = ORDER_FLOW[idx];
        if (next === o.status) return o;
        changed = true;
        return {
          ...o,
          status: next,
          tracking: next === "shipped" && !o.tracking ? `MX${Math.floor(100000000 + Math.random() * 899999999)}` : o.tracking,
          history: [...o.history, { status: next, at: Date.now() }],
        };
      });
      return changed ? { ...state, orders } : state;
    }

    /* returns */
    case "return/request":
      return { ...state, returns: [a.ret, ...state.returns] };
    case "return/status": {
      const ret = state.returns.find((r) => r.id === a.id);
      let { stock, orders } = state;
      if (a.status === "received" && ret) {
        stock = { ...stock };
        const order = orders.find((o) => o.id === ret.orderId);
        for (const it of ret.items) {
          const l = order.lines[it.line];
          stock[stockKey(l.productId, l.colorId, l.size)] += it.qty;
        }
      }
      if (a.status === "refunded" && ret) {
        const order = orders.find((o) => o.id === ret.orderId);
        const allBack = order.lines.every((l, i) => (ret.items.find((x) => x.line === i)?.qty || 0) >= l.qty);
        if (allBack) orders = orders.map((o) => (o.id === order.id ? { ...o, status: "refunded", history: [...o.history, { status: "refunded", at: Date.now() }] } : o));
      }
      return { ...state, stock, orders, returns: state.returns.map((r) => (r.id === a.id ? { ...r, status: a.status, updatedAt: Date.now() } : r)) };
    }

    /* reviews */
    case "review/add":
      return { ...state, reviews: [a.review, ...state.reviews] };
    case "review/remove":
      return { ...state, reviews: state.reviews.filter((r) => r.id !== a.id) };

    /* accounts */
    case "user/register":
      return { ...state, users: [...state.users, a.user], session: a.user.email };
    case "user/login":
      return { ...state, session: a.email };
    case "user/logout":
      return { ...state, session: null };
    case "user/update":
      return { ...state, users: state.users.map((u) => (u.email === state.session ? { ...u, ...a.patch } : u)) };

    /* admin */
    case "stock/set":
      return { ...state, stock: { ...state.stock, [a.key]: Math.max(0, a.qty) } };
    case "product/override":
      return { ...state, overrides: { ...state.overrides, [a.id]: { ...state.overrides[a.id], ...a.patch } } };

    case "message/send":
      return { ...state, messages: [a.message, ...state.messages] };
    case "message/read":
      return { ...state, messages: state.messages.map((m) => (m.id === a.id ? { ...m, read: true } : m)) };
    case "subscribe":
      return state.subscribers.some((s) => s.email === a.email) ? state : { ...state, subscribers: [{ email: a.email, at: Date.now() }, ...state.subscribers] };

    case "demo/reset":
      return initial();
    default:
      return state;
  }
}

const StoreContext = createContext(null);
const ToastContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const skip = useRef(false);

  useEffect(() => {
    if (skip.current) {
      skip.current = false;
      return;
    }
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    const on = (e) => {
      if (e.key !== KEY) return;
      skip.current = true;
      dispatch({ type: "hydrate", state: load() });
    };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);

  // Demo fulfilment: orders move from placed to delivered over a few minutes.
  useEffect(() => {
    const id = setInterval(() => dispatch({ type: "order/tick" }), 4000);
    dispatch({ type: "order/tick" });
    return () => clearInterval(id);
  }, []);

  const catalog = useMemo(() => products.map((p) => withOverrides(p, state.overrides)), [state.overrides]);
  const user = state.users.find((u) => u.email === state.session) || null;
  const value = useMemo(() => ({ state, dispatch, catalog, user }), [state, catalog, user]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
export const newOrderId = () => `MX-${Math.floor(10000 + Math.random() * 89999)}`;
export const newRef = () => code(6);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, tone = "default") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`animate-fade-in rounded-full px-5 py-3 text-sm font-medium shadow-lift ${t.tone === "error" ? "bg-sale text-white" : "bg-ink text-paper"}`}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
