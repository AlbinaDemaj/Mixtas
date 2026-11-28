import { products, promoCodes, shippingMethods, countries, FREE_SHIPPING_OVER } from "../data/catalog";

/* ---------- formatting ---------- */

export const money = (n) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n || 0);
export const money2 = (n) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(n || 0);

export const fmtDate = (d, opts = { day: "numeric", month: "short", year: "numeric" }) => new Intl.DateTimeFormat("en-GB", opts).format(new Date(d));
export const fmtDateTime = (d) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(d));

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const code = (len = 6) => Array.from({ length: len }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");

/* ---------- products ---------- */

export const stockKey = (pid, colorId, size) => `${pid}|${colorId}|${size}`;

export const initialStock = () => {
  const s = {};
  for (const p of products) for (const c of p.colors) p.sizes.forEach((size, i) => (s[stockKey(p.id, c.id, size)] = c.stock[i] ?? 0));
  return s;
};

/** Product with admin overrides (price, sale price, hidden) applied. */
export const withOverrides = (p, overrides = {}) => {
  const o = overrides[p.id] || {};
  return { ...p, price: o.price ?? p.price, compareAt: o.compareAt === null ? undefined : o.compareAt ?? p.compareAt, hidden: Boolean(o.hidden) };
};

export const unitPrice = (p, size) => (p.sizePrices ? p.sizePrices[p.sizes.indexOf(size)] ?? p.price : p.price);
export const onSale = (p) => p.compareAt && p.compareAt > p.price;
export const discountPct = (p) => (onSale(p) ? Math.round((1 - p.price / p.compareAt) * 100) : 0);

export const totalStock = (p, stock) => p.colors.reduce((s, c) => s + p.sizes.reduce((t, size) => t + (stock[stockKey(p.id, c.id, size)] ?? 0), 0), 0);

/* ---------- cart & checkout ---------- */

export const lineKey = (pid, colorId, size) => `${pid}|${colorId}|${size}`;

export const applyPromo = (raw) => {
  const c = (raw || "").trim().toUpperCase();
  const p = promoCodes[c];
  return p ? { ok: true, code: c, ...p } : { ok: false, error: "That code isn't valid." };
};

export const zoneOf = (countryCode) => countries.find((c) => c.code === countryCode)?.zone || "world";

export function cartTotals({ lines, promo, country = "XK", method = "standard", giftCardBalance = 0 }) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  let discount = 0;
  if (promo?.percent) {
    const eligible = lines.filter((l) => !l.gift && (!promo.types || promo.types.includes(l.type)));
    discount = Math.round(eligible.reduce((s, l) => s + l.price * l.qty, 0) * promo.percent) / 100;
  }
  const physical = lines.some((l) => !l.gift);
  const methods = shippingMethods[zoneOf(country)];
  const m = methods.find((x) => x.id === method) || methods[0];
  const freeStandard = subtotal - discount >= FREE_SHIPPING_OVER || promo?.freeShipping;
  const shipping = !physical ? 0 : m.id === "standard" && freeStandard ? 0 : m.price;
  const beforeGift = Math.max(0, subtotal - discount + shipping);
  const giftApplied = Math.min(giftCardBalance, beforeGift);
  const total = Math.round((beforeGift - giftApplied) * 100) / 100;
  const vat = Math.round((total - total / 1.18) * 100) / 100; // prices include 18% VAT
  return { subtotal, discount, shipping, method: m, physical, giftApplied, total, vat, toFree: Math.max(0, FREE_SHIPPING_OVER - (subtotal - discount)) };
}

export const deliveryWindow = (method, from = Date.now()) => {
  const add = (n) => {
    const d = new Date(from);
    let added = 0;
    while (added < n) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0) added++; // no Sunday deliveries
    }
    return d;
  };
  const [a, b] = method.days;
  const opts = { weekday: "short", day: "numeric", month: "short" };
  if (b === 0) return "Today";
  return a === b ? fmtDate(add(a), opts) : `${fmtDate(add(a), opts)} – ${fmtDate(add(b), opts)}`;
};

/* ---------- orders ---------- */

export const ORDER_FLOW = ["placed", "packed", "shipped", "delivered"];
export const ORDER_LABEL = { placed: "Order placed", packed: "Packed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled", refunded: "Refunded" };
export const AUTO_STEPS = [0, 90, 240, 480]; // demo: seconds after placing

export const RETURN_REASONS = ["Too small", "Too big", "Not as pictured", "Changed my mind", "Faulty or damaged", "Arrived late"];
export const RETURN_LABEL = { requested: ["Requested", "gold"], approved: ["Approved", "green"], received: ["Received", "dark"], refunded: ["Refunded", "neutral"], rejected: ["Rejected", "red"] };
export const RETURN_DAYS = 30;

export const canReturn = (order, now = Date.now()) =>
  order.status === "delivered" && now - (order.history.find((h) => h.status === "delivered")?.at || now) < RETURN_DAYS * 86400000;

/* ---------- accounts (demo only) ---------- */

/** SHA-256 of salt + password. This is a demo: real auth belongs on a server. */
export async function hashPassword(email, password) {
  const data = new TextEncoder().encode(`mixtas:${email.toLowerCase()}:${password}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/* ---------- validation ---------- */

export const validators = {
  required: (v) => (String(v || "").trim() ? "" : "This field is required."),
  name: (v) => (String(v || "").trim().length >= 2 ? "" : "Please enter your full name."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim()) ? "" : "Enter a valid email address."),
  phone: (v) => (/^\+?[\d\s().-]{8,20}$/.test(String(v || "").trim()) ? "" : "Enter a valid phone number."),
  password: (v) => (String(v || "").length >= 8 ? "" : "Use at least 8 characters."),
  postcode: (v) => (/^[A-Za-z0-9 -]{3,10}$/.test(String(v || "").trim()) ? "" : "Enter a valid postcode."),
  card: (v) => {
    const digits = String(v || "").replace(/\s+/g, "");
    if (!/^\d{13,19}$/.test(digits)) return "Enter a valid card number.";
    let sum = 0;
    let dbl = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let n = Number(digits[i]);
      if (dbl) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
      dbl = !dbl;
    }
    return sum % 10 === 0 ? "" : "That card number doesn't look right.";
  },
  expiry: (v) => {
    const m = String(v || "").match(/^(\d{2})\s*\/\s*(\d{2})$/);
    if (!m) return "Use MM/YY.";
    const month = Number(m[1]);
    if (month < 1 || month > 12) return "Use MM/YY.";
    return new Date(2000 + Number(m[2]), month, 1) > new Date() ? "" : "This card has expired.";
  },
  cvc: (v) => (/^\d{3,4}$/.test(String(v || "")) ? "" : "3 or 4 digits."),
};

export const validate = (values, rules) => {
  const errors = {};
  for (const [field, fns] of Object.entries(rules)) {
    for (const fn of [].concat(fns)) {
      const msg = fn(values[field], values);
      if (msg) {
        errors[field] = msg;
        break;
      }
    }
  }
  return errors;
};
