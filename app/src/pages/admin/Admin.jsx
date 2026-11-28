import { Fragment, useMemo, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes } from "react-router-dom";
import {
  LayoutDashboard, Package, RotateCcw, Shirt, Users, Star, Inbox, Database, LogOut, Lock, ExternalLink, Search, Euro, ShoppingBag, TrendingUp, AlertTriangle, Trash2, ArrowRight,
} from "lucide-react";
import { Badge, Button, Empty, Field } from "../../components/ui";
import { Logo } from "../../components/Chrome";
import { useStore, useToast, newOrderId, newRef } from "../../store/store";
import { products, countries } from "../../data/catalog";
import { ORDER_FLOW, ORDER_LABEL, RETURN_LABEL, cartTotals, fmtDate, fmtDateTime, money, money2, stockKey, totalStock } from "../../lib/utils";

const PIN = "8642";
const SESSION = "mixtas:admin";
const LOW = 3;

function Login({ onIn }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink p-5">
      <form onSubmit={(e) => { e.preventDefault(); if (pin === PIN) { sessionStorage.setItem(SESSION, "1"); onIn(); } else setError("Wrong PIN."); }} className="w-full max-w-sm rounded-3xl bg-paper p-8 shadow-lift">
        <Logo />
        <h1 className="mt-6 font-display text-4xl font-extrabold">Store admin</h1>
        <p className="mt-1 text-stone">Orders, stock and customers.</p>
        <Field className="mt-6" label="PIN" type="password" inputMode="numeric" autoFocus value={pin} onChange={(e) => { setPin(e.target.value); setError(""); }} error={error} />
        <Button type="submit" className="mt-5 w-full"><Lock size={16} /> Sign in</Button>
        <p className="mt-4 rounded-xl bg-sun/30 px-4 py-3 text-sm">Demo PIN: <b className="tracking-widest">{PIN}</b></p>
        <Link to="/" className="mt-4 block text-center text-sm text-stone hover:text-ink">← Back to the shop</Link>
      </form>
    </div>
  );
}

const Stat = ({ icon: Icon, label, value, sub }) => (
  <div className="rounded-3xl bg-white p-6 shadow-card">
    <div className="flex items-center justify-between text-stone"><span className="text-sm font-semibold">{label}</span><Icon size={18} /></div>
    <p className="mt-3 font-display text-4xl font-bold tabular-nums">{value}</p>
    {sub && <p className="mt-1 text-sm text-stone">{sub}</p>}
  </div>
);

const valid = (o) => !["cancelled", "refunded"].includes(o.status);

function Overview() {
  const { state, catalog } = useStore();
  const orders = state.orders.filter(valid);
  const revenue = orders.reduce((s, o) => s + o.totals.total, 0);
  const units = orders.reduce((s, o) => s + o.lines.reduce((t, l) => t + l.qty, 0), 0);
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return d.toISOString().slice(0, 10); });
  const byDay = days.map((d) => orders.filter((o) => new Date(o.placedAt).toISOString().slice(0, 10) === d).reduce((s, o) => s + o.totals.total, 0));
  const max = Math.max(1, ...byDay);
  const sold = {};
  orders.forEach((o) => o.lines.forEach((l) => (sold[l.productId] = (sold[l.productId] || 0) + l.qty)));
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const low = [];
  catalog.filter((p) => !p.gift).forEach((p) => p.colors.forEach((c) => p.sizes.forEach((s) => { const n = state.stock[stockKey(p.id, c.id, s)] ?? 0; if (n <= LOW) low.push({ p, c, s, n }); })));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Euro} label="Revenue" value={money(Math.round(revenue))} sub={`${orders.length} orders`} />
        <Stat icon={TrendingUp} label="Average order" value={money2(orders.length ? revenue / orders.length : 0)} />
        <Stat icon={ShoppingBag} label="Units sold" value={units} />
        <Stat icon={AlertTriangle} label="Low or out of stock" value={low.length} sub={`${low.filter((x) => x.n === 0).length} sold out`} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <h3 className="font-semibold">Revenue, last 14 days</h3>
          <div className="mt-6 flex h-48 items-end gap-2">
            {byDay.map((v, i) => (
              <div key={days[i]} className="flex flex-1 flex-col items-center gap-2" title={`${days[i]}: ${money2(v)}`}>
                <div className="w-full rounded-t-md bg-ink" style={{ height: `${Math.max(3, (v / max) * 160)}px` }} />
                <span className="text-[10px] text-stone">{Number(days[i].slice(8))}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <h3 className="font-semibold">Best sellers</h3>
          {top.length === 0 ? <p className="mt-3 text-sm text-stone">No sales yet. Load sample data in Settings.</p> : (
            <ol className="mt-4 space-y-3">
              {top.map(([id, n], i) => {
                const p = products.find((x) => x.id === id);
                return <li key={id} className="flex items-center gap-3"><span className="w-4 font-bold">{i + 1}</span>{p.colors[0].images[0] ? <img src={p.colors[0].images[0]} alt="" className="h-10 w-8 rounded object-cover" /> : <span className="h-10 w-8 rounded bg-sun" />}<span className="flex-1 truncate text-sm">{p.name}</span><b>{n}</b></li>;
              })}
            </ol>
          )}
        </div>
      </div>
      {low.length > 0 && (
        <div className="rounded-3xl bg-white p-6 shadow-card">
          <div className="flex items-center justify-between"><h3 className="font-semibold">Restock soon</h3><Link to="/admin/products" className="flex items-center gap-1 text-sm font-semibold">Manage stock <ArrowRight size={14} /></Link></div>
          <div className="mt-4 flex flex-wrap gap-2">
            {low.slice(0, 18).map(({ p, c, s, n }) => <span key={p.id + c.id + s} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${n === 0 ? "bg-sale/10 text-sale" : "bg-sun/30"}`}>{p.name} · {c.name} · {s}: {n}</span>)}
          </div>
        </div>
      )}
    </div>
  );
}

function Orders() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(null);
  const list = state.orders.filter((o) => (status === "all" || o.status === status) && (!q || `${o.id} ${o.email} ${o.customer.name}`.toLowerCase().includes(q.toLowerCase())));
  const advance = (o) => {
    const next = ORDER_FLOW[ORDER_FLOW.indexOf(o.status) + 1];
    let tracking;
    if (next === "shipped") {
      tracking = window.prompt("Tracking number", `MX${Math.floor(100000000 + Math.random() * 899999999)}`);
      if (tracking === null) return;
    }
    dispatch({ type: "order/status", id: o.id, status: next, tracking });
    toast(`${o.id}: ${ORDER_LABEL[next]}`);
  };
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order, name or email" className="h-11 w-64 rounded-full border border-line bg-white pl-9 pr-4 text-sm" /></label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-11 rounded-full border border-line bg-white px-4 text-sm font-semibold">
          <option value="all">All statuses</option>
          {Object.entries(ORDER_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <span className="text-sm text-stone">{list.length} {list.length === 1 ? "order" : "orders"}</span>
      </div>
      {list.length === 0 ? <div className="mt-6"><Empty icon={Package} title="No orders" text="Orders from the shop appear here in real time." /></div> : (
        <div className="mt-6 overflow-x-auto rounded-3xl bg-white shadow-card">
          <table className="w-full min-w-[880px] text-sm">
            <thead className="border-b border-line text-left text-xs uppercase tracking-wider text-stone"><tr><th className="p-4">Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th className="p-4 text-right">Fulfil</th></tr></thead>
            <tbody className="divide-y divide-line">
              {list.map((o) => {
                const next = ORDER_FLOW[ORDER_FLOW.indexOf(o.status) + 1];
                return (
                  <Fragment key={o.id}>
                    <tr className={`cursor-pointer hover:bg-cloud/60 ${valid(o) ? "" : "opacity-50"}`} onClick={() => setOpen(open === o.id ? null : o.id)}>
                      <td className="p-4"><p className="font-semibold">{o.id}</p><p className="text-xs text-stone">{fmtDateTime(o.placedAt)}</p></td>
                      <td>{o.customer.name}<p className="text-xs text-stone">{o.email}</p></td>
                      <td>{o.lines.reduce((s, l) => s + l.qty, 0)} · {o.shipping ? countries.find((c) => c.code === o.shipping.country)?.name : "Digital"}</td>
                      <td className="font-semibold">{money2(o.totals.total)}<p className="text-xs font-normal text-stone">{o.payment.method}</p></td>
                      <td><Badge tone={o.status === "cancelled" ? "red" : o.status === "delivered" ? "green" : o.status === "refunded" ? "neutral" : "gold"}>{ORDER_LABEL[o.status]}</Badge></td>
                      <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-1">
                          {valid(o) && next && <button type="button" onClick={() => advance(o)} className="rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-paper">Mark {ORDER_LABEL[next].toLowerCase()}</button>}
                          {["placed", "packed"].includes(o.status) && <button type="button" onClick={() => window.confirm(`Cancel ${o.id} and restock items?`) && dispatch({ type: "order/status", id: o.id, status: "cancelled" })} className="rounded-full px-3 py-1.5 text-xs font-semibold text-sale hover:bg-sale/10">Cancel</button>}
                        </div>
                      </td>
                    </tr>
                    {open === o.id && (
                      <tr className="bg-cloud/50"><td colSpan={6} className="p-5">
                        <div className="grid gap-6 md:grid-cols-3">
                          <ul className="space-y-1">{o.lines.map((l, i) => <li key={i}>{l.qty}× {l.name} <span className="text-stone">({l.gift ? l.size : `${l.colorName}, ${l.size}`})</span></li>)}</ul>
                          <p>{o.shipping ? <>{o.shipping.address}, {o.shipping.postcode} {o.shipping.city}<br />{o.shipping.methodLabel}{o.tracking && <><br />Tracking <b>{o.tracking}</b></>}</> : "Gift card only"}</p>
                          <div>{o.history.map((h, i) => <p key={i} className="text-stone">{fmtDateTime(h.at)} · {ORDER_LABEL[h.status]}</p>)}</div>
                        </div>
                      </td></tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Returns() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  if (!state.returns.length) return <Empty icon={RotateCcw} title="No returns" text="Return requests from customers appear here." />;
  const next = { requested: [["approved", "Approve"], ["rejected", "Reject"]], approved: [["received", "Mark received (restock)"]], received: [["refunded", "Refund"]] };
  return (
    <div className="space-y-4">
      {state.returns.map((r) => {
        const order = state.orders.find((o) => o.id === r.orderId);
        const [label, tone] = RETURN_LABEL[r.status];
        return (
          <div key={r.id} className="rounded-3xl bg-white p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="font-semibold">{r.id} · {r.orderId}</p><p className="text-sm text-stone">{r.email} · {fmtDate(r.createdAt)} · {r.reason}{r.note && ` · “${r.note}”`}</p></div>
              <div className="flex items-center gap-3"><b>{money2(r.refund === "credit" ? r.value * 1.1 : r.value)}</b><span className="text-xs text-stone">{r.refund === "credit" ? "store credit" : "original payment"}</span><Badge tone={tone}>{label}</Badge></div>
            </div>
            <ul className="mt-3 text-sm">{r.items.map((it) => <li key={it.line}>{it.qty}× {order?.lines[it.line]?.name} ({order?.lines[it.line]?.colorName}, {order?.lines[it.line]?.size})</li>)}</ul>
            {next[r.status] && (
              <div className="mt-4 flex gap-2">
                {next[r.status].map(([s, l]) => <Button key={s} size="sm" variant={s === "rejected" ? "outline" : "primary"} onClick={() => { dispatch({ type: "return/status", id: r.id, status: s }); toast(`${r.id}: ${RETURN_LABEL[s][0]}`); }}>{l}</Button>)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ProductsAdmin() {
  const { state, dispatch, catalog } = useStore();
  const toast = useToast();
  const [open, setOpen] = useState(null);
  return (
    <div className="space-y-3">
      {catalog.map((p) => {
        const total = totalStock(p, state.stock);
        return (
          <div key={p.id} className="rounded-3xl bg-white shadow-card">
            <div className="flex flex-wrap items-center gap-4 p-4">
              {p.colors[0].images[0] ? <img src={p.colors[0].images[0]} alt="" className="h-16 w-12 rounded-lg object-cover" /> : <span className="h-16 w-12 rounded-lg bg-sun" />}
              <div className="min-w-[160px] flex-1"><p className={`font-semibold ${p.hidden ? "text-stone line-through" : ""}`}>{p.name}</p><p className="text-xs text-stone">{p.gift ? "Digital" : `${total} in stock`} · {p.colors.length} colour{p.colors.length > 1 ? "s" : ""}</p></div>
              <label className="flex items-center gap-1 text-sm">Price €
                <input type="number" min="1" defaultValue={p.price} disabled={p.gift} aria-label={`Price ${p.name}`} className="h-9 w-20 rounded-lg border border-line px-2"
                  onBlur={(e) => { const v = Number(e.target.value); if (v > 0 && v !== p.price) { dispatch({ type: "product/override", id: p.id, patch: { price: v } }); toast(`${p.name}: ${money(v)}`); } }} />
              </label>
              <label className="flex items-center gap-1 text-sm">Was €
                <input type="number" min="0" defaultValue={p.compareAt || ""} placeholder="—" disabled={p.gift} aria-label={`Compare-at price ${p.name}`} className="h-9 w-20 rounded-lg border border-line px-2"
                  onBlur={(e) => { const v = e.target.value ? Number(e.target.value) : null; dispatch({ type: "product/override", id: p.id, patch: { compareAt: v } }); }} />
              </label>
              <button type="button" role="switch" aria-checked={!p.hidden} onClick={() => dispatch({ type: "product/override", id: p.id, patch: { hidden: !p.hidden } })} className={`rounded-full px-3 py-1.5 text-xs font-bold ${p.hidden ? "bg-cloud text-stone" : "bg-moss/15 text-moss"}`}>{p.hidden ? "Hidden" : "Live"}</button>
              {!p.gift && <button type="button" onClick={() => setOpen(open === p.id ? null : p.id)} className="text-sm font-semibold underline underline-offset-4">{open === p.id ? "Close" : "Stock"}</button>}
            </div>
            {open === p.id && (
              <div className="overflow-x-auto border-t border-line p-4">
                <table className="text-sm">
                  <thead><tr><th className="pr-4 text-left text-xs text-stone">Colour</th>{p.sizes.map((s) => <th key={s} className="px-1 text-xs text-stone">{s}</th>)}</tr></thead>
                  <tbody>
                    {p.colors.map((c) => (
                      <tr key={c.id}>
                        <td className="pr-4 font-semibold">{c.name}</td>
                        {p.sizes.map((s) => {
                          const k = stockKey(p.id, c.id, s);
                          const n = state.stock[k] ?? 0;
                          return (
                            <td key={s} className="p-1">
                              <input type="number" min="0" value={n} onChange={(e) => dispatch({ type: "stock/set", key: k, qty: Number(e.target.value) })} aria-label={`Stock ${c.name} ${s}`} className={`h-9 w-14 rounded-lg border px-2 text-center ${n === 0 ? "border-sale/50 bg-sale/5" : n <= LOW ? "border-sun bg-sun/10" : "border-line"}`} />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Customers() {
  const { state } = useStore();
  const map = {};
  state.users.forEach((u) => (map[u.email] = { email: u.email, name: u.name, account: true, orders: 0, spend: 0, last: u.createdAt }));
  state.orders.filter(valid).forEach((o) => {
    const c = (map[o.email] ||= { email: o.email, name: o.customer.name, account: false, orders: 0, spend: 0, last: 0 });
    c.orders++;
    c.spend += o.totals.total;
    c.last = Math.max(c.last, o.placedAt);
  });
  const list = Object.values(map).sort((a, b) => b.spend - a.spend);
  if (!list.length) return <Empty icon={Users} title="No customers yet" />;
  return (
    <div className="overflow-x-auto rounded-3xl bg-white shadow-card">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="border-b border-line text-left text-xs uppercase tracking-wider text-stone"><tr><th className="p-4">Customer</th><th>Type</th><th>Orders</th><th>Spent</th><th className="p-4">Last activity</th></tr></thead>
        <tbody className="divide-y divide-line">
          {list.map((c) => <tr key={c.email}><td className="p-4"><p className="font-semibold">{c.name}</p><p className="text-xs text-stone">{c.email}</p></td><td>{c.account ? <Badge tone="green">Account</Badge> : <Badge>Guest</Badge>}</td><td>{c.orders}</td><td className="font-semibold">{money2(c.spend)}</td><td className="p-4 text-stone">{c.last ? fmtDate(c.last) : "—"}</td></tr>)}
        </tbody>
      </table>
    </div>
  );
}

function Reviews() {
  const { state, dispatch } = useStore();
  if (!state.reviews.length) return <Empty icon={Star} title="No customer reviews yet" text="Reviews written on product pages appear here for moderation." />;
  return (
    <ul className="space-y-3">
      {state.reviews.map((r) => (
        <li key={r.id} className="flex items-start justify-between gap-4 rounded-3xl bg-white p-5 shadow-card">
          <div><p className="font-semibold">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)} {r.title}</p><p className="text-sm text-stone">{products.find((p) => p.id === r.productId)?.name} · {r.name} · {fmtDate(r.at)}</p><p className="mt-2 text-sm">{r.text}</p></div>
          <button type="button" onClick={() => dispatch({ type: "review/remove", id: r.id })} className="rounded-full p-2 text-stone hover:bg-sale/10 hover:text-sale" aria-label="Delete review"><Trash2 size={16} /></button>
        </li>
      ))}
    </ul>
  );
}

function InboxAdmin() {
  const { state, dispatch } = useStore();
  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div className="rounded-3xl bg-white shadow-card">
        <h3 className="border-b border-line p-5 font-semibold">Messages</h3>
        {state.messages.length === 0 ? <p className="p-5 text-sm text-stone">No messages yet.</p> : (
          <ul className="divide-y divide-line">
            {state.messages.map((m) => (
              <li key={m.id} className="p-5" onMouseEnter={() => !m.read && dispatch({ type: "message/read", id: m.id })}>
                <p className="flex justify-between"><span className={m.read ? "" : "font-bold"}>{m.name} · {m.topic}</span><span className="text-xs text-stone">{fmtDateTime(m.at)}</span></p>
                <p className="mt-1 text-sm text-stone">{m.message}</p>
                <a href={`mailto:${m.email}`} className="mt-2 inline-block text-sm font-semibold underline">Reply to {m.email}</a>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="self-start rounded-3xl bg-white p-5 shadow-card">
        <h3 className="font-semibold">Subscribers ({state.subscribers.length})</h3>
        <ul className="mt-3 divide-y divide-line text-sm">{state.subscribers.map((s) => <li key={s.email} className="py-2">{s.email}</li>)}</ul>
      </div>
    </div>
  );
}

function Settings() {
  const { dispatch, catalog } = useStore();
  const toast = useToast();
  const seed = () => {
    const people = [["Arta Berisha", "arta@example.com", "XK"], ["Marco Ricci", "marco@example.com", "IT"], ["Leonie Braun", "leonie@example.com", "DE"], ["Driton Gashi", "driton@example.com", "XK"], ["Ana Popović", "ana@example.com", "ME"], ["Sam Carter", "sam@example.com", "GB"]];
    const statuses = ["placed", "placed", "packed", "shipped", "delivered", "delivered", "delivered", "delivered", "cancelled", "delivered"];
    const apparel = catalog.filter((p) => !p.gift);
    statuses.forEach((status, i) => {
      const [name, email, country] = people[i % people.length];
      const lines = [0, 1].slice(0, 1 + (i % 2)).map((k) => {
        const p = apparel[(i * 3 + k * 5) % apparel.length];
        const c = p.colors[0];
        return { productId: p.id, colorId: c.id, size: p.sizes[2], qty: 1, name: p.name, colorName: c.name, image: c.images[0], price: p.price, type: p.type, gift: false };
      });
      const totals = cartTotals({ lines, country });
      const placedAt = Date.now() - i * 86400000 * 1.3 - 3600000;
      dispatch({ type: "order/import", order: {
        id: newOrderId(), placedAt, email, status, auto: false, physical: true, lines, totals,
        history: [{ status: "placed", at: placedAt }, ...(status !== "placed" ? [{ status, at: placedAt + 86400000 }] : [])],
        customer: { name, phone: "+383 44 000 " + (100 + i) }, tracking: ["shipped", "delivered"].includes(status) ? `MX${400000000 + i}` : undefined,
        shipping: { address: `${12 + i} Example Street`, city: country === "XK" ? "Prishtinë" : "City", postcode: "10000", country, method: "standard", methodLabel: "Standard", eta: "Soon" },
        payment: { method: "card", last4: "4242" }, promo: null, giftCard: null,
      } });
    });
    dispatch({ type: "message/send", message: { id: newRef(), name: "Blerta Hoxha", email: "blerta@example.com", topic: "Sizing question", message: "Is the Vintage Denim Jacket roomy enough to wear over a hoodie in size S?", at: Date.now() - 1800000, read: false } });
    toast("Sample data loaded");
  };
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-3xl bg-white p-6 shadow-card">
        <Database />
        <h3 className="mt-4 font-display text-2xl font-bold">Load sample data</h3>
        <p className="mt-1 text-sm text-stone">Adds 10 orders over the last two weeks (new, packed, shipped, delivered, cancelled) and a message. Stock is not changed.</p>
        <Button className="mt-5" onClick={seed}>Load sample data</Button>
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-card">
        <Trash2 className="text-sale" />
        <h3 className="mt-4 font-display text-2xl font-bold">Reset store</h3>
        <p className="mt-1 text-sm text-stone">Clears orders, accounts, returns, reviews and restores launch stock and prices.</p>
        <Button variant="outline" className="mt-5" onClick={() => { if (window.confirm("Reset all demo data?")) { dispatch({ type: "demo/reset" }); toast("Store reset"); } }}>Reset</Button>
      </div>
    </div>
  );
}

const nav = [
  { to: "", label: "Overview", icon: LayoutDashboard, el: <Overview /> },
  { to: "orders", label: "Orders", icon: Package, el: <Orders /> },
  { to: "returns", label: "Returns", icon: RotateCcw, el: <Returns /> },
  { to: "products", label: "Products & stock", icon: Shirt, el: <ProductsAdmin /> },
  { to: "customers", label: "Customers", icon: Users, el: <Customers /> },
  { to: "reviews", label: "Reviews", icon: Star, el: <Reviews /> },
  { to: "inbox", label: "Inbox", icon: Inbox, el: <InboxAdmin /> },
  { to: "settings", label: "Settings", icon: Database, el: <Settings /> },
];

export default function Admin() {
  const { state } = useStore();
  const [signedIn, setSignedIn] = useState(() => sessionStorage.getItem(SESSION) === "1");
  const badges = useMemo(() => ({
    orders: state.orders.filter((o) => o.status === "placed").length,
    returns: state.returns.filter((r) => r.status === "requested").length,
    inbox: state.messages.filter((m) => !m.read).length,
  }), [state.orders, state.returns, state.messages]);
  if (!signedIn) return <Login onIn={() => setSignedIn(true)} />;
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="bg-ink text-paper lg:sticky lg:top-0 lg:h-screen">
        <div className="p-5"><Logo light /><p className="mt-1 hidden text-xs text-paper/50 lg:block">Store admin</p></div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {nav.map((n) => (
            <NavLink key={n.to} to={`/admin/${n.to}`} end={n.to === ""} className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${isActive ? "bg-sun text-ink" : "text-paper/70 hover:bg-paper/10 hover:text-paper"}`}>
              <n.icon size={18} /> {n.label}
              {badges[n.to] > 0 && <span className="ml-auto rounded-full bg-paper px-2 text-xs font-bold text-ink">{badges[n.to]}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="hidden space-y-1 px-3 lg:absolute lg:bottom-4 lg:block lg:w-[250px]">
          <Link to="/" target="_blank" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-paper/70 hover:bg-paper/10"><ExternalLink size={16} /> View shop</Link>
          <button type="button" onClick={() => { sessionStorage.removeItem(SESSION); setSignedIn(false); }} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-paper/70 hover:bg-paper/10"><LogOut size={16} /> Sign out</button>
        </div>
      </aside>
      <div className="min-w-0 p-5 sm:p-8">
        <Routes>
          {nav.map((n) => (
            <Route key={n.to} {...(n.to ? { path: n.to } : { index: true })} element={<><header className="mb-8"><p className="text-sm text-stone">{fmtDate(Date.now(), { weekday: "long", day: "numeric", month: "long" })}</p><h1 className="font-display text-5xl font-extrabold tracking-tight">{n.label}</h1></header>{n.el}</>} />
          ))}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  );
}
