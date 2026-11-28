import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Package, PackageCheck, Truck, Home, ClipboardCheck, RotateCcw, XCircle, Copy, PartyPopper } from "lucide-react";
import { Badge, Button, Empty, Field, Modal } from "../components/ui";
import { GiftArt } from "../components/Shop";
import { useStore, useToast, newRef } from "../store/store";
import { countries } from "../data/catalog";
import { ORDER_FLOW, ORDER_LABEL, RETURN_DAYS, RETURN_LABEL, RETURN_REASONS, canReturn, fmtDate, fmtDateTime, lineKey, money, money2, stockKey } from "../lib/utils";

const icons = { placed: ClipboardCheck, packed: Package, shipped: Truck, delivered: Home };

function ReturnForm({ order, open, onClose }) {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const already = (i) => state.returns.filter((r) => r.orderId === order.id && r.status !== "rejected").reduce((s, r) => s + (r.items.find((x) => x.line === i)?.qty || 0), 0);
  const [qty, setQty] = useState({});
  const [reason, setReason] = useState(RETURN_REASONS[0]);
  const [refund, setRefund] = useState("original");
  const [note, setNote] = useState("");
  const items = Object.entries(qty).filter(([, q]) => q > 0).map(([line, q]) => ({ line: Number(line), qty: q }));
  const value = items.reduce((s, it) => s + order.lines[it.line].price * it.qty, 0);

  const submit = (e) => {
    e.preventDefault();
    if (!items.length) return toast("Choose at least one item", "error");
    dispatch({ type: "return/request", ret: { id: `RT-${newRef()}`, orderId: order.id, email: order.email, items, reason, refund, note: note.trim(), value, status: "requested", createdAt: Date.now() } });
    toast("Return requested. Check your email for the label.");
    setQty({});
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} label="Return items">
      <form onSubmit={submit} className="p-6 sm:p-8">
        <h2 className="font-display text-3xl font-bold">Return items</h2>
        <p className="mt-1 text-stone">Free within {RETURN_DAYS} days. Unworn, with tags.</p>
        <ul className="mt-5 divide-y divide-line">
          {order.lines.map((l, i) => {
            if (l.gift) return null;
            const max = l.qty - already(i);
            return (
              <li key={i} className="flex items-center gap-4 py-3">
                <img src={l.image} alt="" className="h-16 w-12 rounded-lg object-cover" />
                <div className="flex-1 text-sm"><p className="font-semibold">{l.name}</p><p className="text-stone">{l.colorName} · {l.size} · {money2(l.price)}</p></div>
                {max > 0 ? (
                  <select value={qty[i] || 0} onChange={(e) => setQty({ ...qty, [i]: Number(e.target.value) })} aria-label={`Quantity to return of ${l.name}`} className="h-10 rounded-lg border border-line bg-white px-2">
                    {Array.from({ length: max + 1 }, (_, n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                ) : <span className="text-xs text-stone">Already returned</span>}
              </li>
            );
          })}
        </ul>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field as="select" label="Reason" value={reason} onChange={(e) => setReason(e.target.value)}>{RETURN_REASONS.map((r) => <option key={r}>{r}</option>)}</Field>
          <Field as="select" label="Refund to" value={refund} onChange={(e) => setRefund(e.target.value)}>
            <option value="original">Original payment</option>
            <option value="credit">Store credit (+10%)</option>
          </Field>
          <Field as="textarea" label="Anything else? (optional)" value={note} onChange={(e) => setNote(e.target.value)} className="sm:col-span-2" maxLength={300} />
        </div>
        <Button type="submit" className="mt-6 w-full" disabled={!items.length}><RotateCcw size={16} /> Request return · {money2(refund === "credit" ? value * 1.1 : value)}</Button>
      </form>
    </Modal>
  );
}

export default function Order() {
  const { id } = useParams();
  const { state, dispatch, catalog } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [returning, setReturning] = useState(false);
  const order = state.orders.find((o) => o.id === id);

  if (!order) return <div className="container-x py-20"><Empty icon={Package} title={`No order ${id}`} text="Orders are stored on the device they were placed from. Try tracking it with your email." action={<Button to="/track">Track an order</Button>} /></div>;

  const idx = ORDER_FLOW.indexOf(order.status);
  const cancelled = order.status === "cancelled";
  const fresh = Date.now() - order.placedAt < 60000;
  const returns = state.returns.filter((r) => r.orderId === order.id);
  const country = countries.find((c) => c.code === order.shipping?.country)?.name;

  const reorder = () => {
    let n = 0;
    for (const l of order.lines) {
      const p = catalog.find((x) => x.id === l.productId);
      const left = l.gift ? 99 : state.stock[stockKey(l.productId, l.colorId, l.size)] ?? 0;
      if (!p || p.hidden || left < 1) continue;
      dispatch({ type: "cart/add", max: left, line: { ...l, key: lineKey(l.productId, l.colorId, l.size), qty: Math.min(l.qty, left), price: p.sizePrices ? l.price : p.price } });
      n++;
    }
    toast(n ? "Added to your bag" : "Those items are sold out", n ? "default" : "error");
    if (n) navigate("/checkout");
  };

  return (
    <div className="container-x py-10">
      {fresh && !cancelled && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-center gap-4 rounded-3xl bg-sun p-6">
          <PartyPopper size={32} />
          <div><p className="font-display text-2xl font-bold">Thank you, {order.customer.name.split(" ")[0]}!</p><p>Your order is confirmed. A receipt is on its way to {order.email}.</p></div>
        </motion.div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-stone">Placed {fmtDateTime(order.placedAt)}</p>
          <h1 className="font-display text-5xl font-extrabold tracking-tight">Order {order.id}</h1>
        </div>
        <Badge tone={cancelled ? "red" : order.status === "delivered" ? "green" : order.status === "refunded" ? "neutral" : "gold"}>{ORDER_LABEL[order.status]}</Badge>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="min-w-0 space-y-8">
          {!cancelled && order.physical && (
            <section className="card p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold">Tracking</h2>
                {order.tracking && <p className="text-sm">Tracking no. <b className="font-mono">{order.tracking}</b></p>}
              </div>
              <ol className="mt-8 grid grid-cols-4 gap-2">
                {ORDER_FLOW.map((s, n) => {
                  const Icon = icons[s];
                  const at = [...order.history].reverse().find((h) => h.status === s)?.at;
                  const reached = n <= idx || order.status === "refunded";
                  return (
                    <li key={s} className="relative flex flex-col items-center text-center">
                      {n > 0 && <span className={`absolute right-1/2 top-5 h-0.5 w-full ${reached ? "bg-ink" : "bg-line"}`} />}
                      <span className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full ${reached ? "bg-ink text-sun" : "bg-cloud text-stone"}`}>{reached && n < idx ? <Check size={18} /> : <Icon size={18} />}</span>
                      <p className={`mt-2 text-xs font-semibold sm:text-sm ${reached ? "" : "text-stone"}`}>{ORDER_LABEL[s]}</p>
                      <p className="text-[11px] text-stone">{at ? fmtDateTime(at) : "—"}</p>
                    </li>
                  );
                })}
              </ol>
              {order.status !== "delivered" && order.status !== "refunded" && <p className="mt-6 rounded-xl bg-cloud px-4 py-3 text-sm">Estimated delivery: <b>{order.shipping.eta}</b> · {order.shipping.methodLabel}</p>}
              {order.auto && order.status !== "delivered" && <p className="mt-3 text-xs text-stone">Demo: this order moves to delivered over about eight minutes. Staff can also update it in the dashboard.</p>}
            </section>
          )}

          {order.issuedGiftCards?.length > 0 && (
            <section className="card p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold">Your gift cards</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {order.issuedGiftCards.map((c) => {
                  const g = state.giftCards.find((x) => x.code === c);
                  return (
                    <div key={c} className="overflow-hidden rounded-2xl">
                      <GiftArt amount={money(g?.balance ?? 0)} className="!aspect-[16/9]" />
                      <button type="button" onClick={() => { navigator.clipboard?.writeText(c); toast("Code copied"); }} className="flex w-full items-center justify-between bg-ink px-4 py-3 font-mono text-sm text-paper">{c} <Copy size={14} /></button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section className="card p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold">Items</h2>
            <ul className="mt-4 divide-y divide-line">
              {order.lines.map((l, i) => (
                <li key={i} className="flex gap-4 py-4">
                  {l.image ? <img src={l.image} alt="" className="h-24 w-[76px] rounded-xl object-cover" /> : <GiftArt amount={l.size} className="h-24 w-[76px] rounded-xl !p-2 [&_p]:!text-xs" />}
                  <div className="flex-1 text-sm">
                    <p className="font-semibold">{l.name}</p>
                    <p className="text-stone">{l.gift ? `Gift card ${l.size}` : `${l.colorName} · Size ${l.size}`} · Qty {l.qty}</p>
                  </div>
                  <p className="font-semibold tabular-nums">{money2(l.price * l.qty)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-3 border-t border-line pt-5">
              <Button variant="outline" onClick={reorder}>Buy again</Button>
              {order.status === "placed" && (
                <Button variant="ghost" onClick={() => { if (window.confirm("Cancel this order?")) { dispatch({ type: "order/status", id: order.id, status: "cancelled" }); toast("Order cancelled. Nothing has been charged."); } }}><XCircle size={16} /> Cancel order</Button>
              )}
              {canReturn(order) && <Button variant="ghost" onClick={() => setReturning(true)}><RotateCcw size={16} /> Return items</Button>}
            </div>
          </section>

          {returns.length > 0 && (
            <section className="card p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold">Returns</h2>
              <ul className="mt-4 divide-y divide-line">
                {returns.map((r) => {
                  const [label, tone] = RETURN_LABEL[r.status];
                  return (
                    <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                      <span><b>{r.id}</b> · {r.items.reduce((s, x) => s + x.qty, 0)} items · {r.reason} · {fmtDate(r.createdAt)}</span>
                      <span className="flex items-center gap-3"><span>{money2(r.refund === "credit" ? r.value * 1.1 : r.value)}</span><Badge tone={tone}>{label}</Badge></span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <h2 className="font-display text-xl font-bold">Summary</h2>
            <dl className="mt-4 space-y-2 text-[15px]">
              <div className="flex justify-between"><dt className="text-stone">Subtotal</dt><dd>{money2(order.totals.subtotal)}</dd></div>
              {order.totals.discount > 0 && <div className="flex justify-between text-moss"><dt>{order.promo?.code}</dt><dd>−{money2(order.totals.discount)}</dd></div>}
              {order.physical && <div className="flex justify-between"><dt className="text-stone">Shipping</dt><dd>{order.totals.shipping ? money2(order.totals.shipping) : "Free"}</dd></div>}
              {order.totals.giftApplied > 0 && <div className="flex justify-between text-moss"><dt>Gift card</dt><dd>−{money2(order.totals.giftApplied)}</dd></div>}
              <div className="flex justify-between border-t border-line pt-3 font-bold"><dt>Total</dt><dd className="font-display text-2xl">{money2(order.totals.total)}</dd></div>
            </dl>
            <p className="mt-3 text-sm text-stone">Paid with {order.payment.method}{order.payment.last4 ? ` •••• ${order.payment.last4}` : ""}</p>
          </div>
          {order.shipping && (
            <div className="card p-6 text-sm">
              <h3 className="font-semibold">Shipping to</h3>
              <p className="mt-2 text-stone">{order.customer.name}<br />{order.shipping.address}<br />{order.shipping.postcode} {order.shipping.city}<br />{country}<br />{order.customer.phone}</p>
            </div>
          )}
        </aside>
      </div>
      <ReturnForm order={order} open={returning} onClose={() => setReturning(false)} />
    </div>
  );
}
