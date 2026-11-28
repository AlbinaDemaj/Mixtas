import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Tag, Check, Loader2, CreditCard, Banknote, Gift, ShoppingBag } from "lucide-react";
import { Button, Choice, Empty, Field } from "../components/ui";
import { GiftArt } from "../components/Shop";
import { useStore, useToast, newOrderId } from "../store/store";
import { countries, shippingMethods } from "../data/catalog";
import { applyPromo, cartTotals, deliveryWindow, money, money2, stockKey, validate, validators, zoneOf } from "../lib/utils";

export default function Checkout() {
  const { state, dispatch, user } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const saved = user?.address || {};
  const [form, setForm] = useState({
    email: user?.email || "", name: user?.name || saved.name || "", phone: saved.phone || "", address: saved.address || "", city: saved.city || "", postcode: saved.postcode || "", country: saved.country || "XK",
    card: "", expiry: "", cvc: "", marketing: false,
  });
  const [method, setMethod] = useState("standard");
  const [payment, setPayment] = useState("card");
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState(null);
  const [promoError, setPromoError] = useState("");
  const [giftInput, setGiftInput] = useState("");
  const [gift, setGift] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const lines = state.cart;
  const totals = useMemo(() => cartTotals({ lines, promo, country: form.country, method, giftCardBalance: gift?.balance || 0 }), [lines, promo, form.country, method, gift]);
  const methods = shippingMethods[zoneOf(form.country)];
  const stockIssues = lines.filter((l) => !l.gift && l.qty > (state.stock[stockKey(l.productId, l.colorId, l.size)] ?? 0));
  const cashAllowed = zoneOf(form.country) === "home" && totals.physical;
  const needsCard = totals.total > 0 && payment === "card";

  const set = (k) => (e) => {
    let v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    if (k === "card") v = v.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
    if (k === "expiry") v = v.replace(/\D/g, "").slice(0, 4).replace(/^(\d{2})(\d)/, "$1/$2");
    if (k === "cvc") v = v.replace(/\D/g, "").slice(0, 4);
    setForm((f) => ({ ...f, [k]: v }));
    if (k === "country") {
      setMethod("standard");
      if (zoneOf(v) !== "home" && payment === "cash") setPayment("card");
    }
    if (errors[k]) setErrors((x) => ({ ...x, [k]: "" }));
  };

  const usePromo = () => {
    const r = applyPromo(promoInput);
    if (!r.ok) return setPromo(null), setPromoError(r.error);
    setPromo(r);
    setPromoError("");
    toast(r.label);
  };
  const useGift = () => {
    const g = state.giftCards.find((x) => x.code === giftInput.trim().toUpperCase());
    if (!g || g.balance <= 0) return toast("Gift card not found or empty", "error");
    setGift(g);
    toast(`Gift card applied: ${money2(g.balance)} available`);
  };

  const place = async (e) => {
    e.preventDefault();
    const rules = { email: validators.email, name: validators.name };
    if (totals.physical) Object.assign(rules, { phone: validators.phone, address: validators.required, city: validators.required, postcode: validators.postcode });
    if (needsCard) Object.assign(rules, { card: validators.card, expiry: validators.expiry, cvc: validators.cvc });
    const errs = validate(form, rules);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please check the highlighted fields", "error");
      document.querySelector("[aria-invalid='true']")?.focus();
      return;
    }
    if (stockIssues.length) return toast("Some items are no longer available in that quantity", "error");
    setBusy(true);
    await new Promise((r) => setTimeout(r, 1300));
    const id = newOrderId();
    const placedAt = Date.now();
    const order = {
      id, placedAt, email: form.email.trim().toLowerCase(), status: "placed", auto: true, physical: totals.physical,
      history: [{ status: "placed", at: placedAt }],
      lines: lines.map(({ key, ...l }) => l),
      customer: { name: form.name.trim(), phone: form.phone.trim() },
      shipping: totals.physical ? { address: form.address.trim(), city: form.city.trim(), postcode: form.postcode.trim(), country: form.country, method: totals.method.id, methodLabel: totals.method.label, eta: deliveryWindow(totals.method, placedAt) } : null,
      payment: totals.total === 0 ? { method: "gift card" } : payment === "card" ? { method: "card", last4: form.card.replace(/\s/g, "").slice(-4) } : { method: "cash on delivery" },
      promo: promo ? { code: promo.code, label: promo.label } : null,
      giftCard: gift && totals.giftApplied > 0 ? { code: gift.code, used: totals.giftApplied } : null,
      totals,
    };
    dispatch({ type: "order/place", order });
    if (user) dispatch({ type: "user/update", patch: { address: { name: form.name, phone: form.phone, address: form.address, city: form.city, postcode: form.postcode, country: form.country } } });
    if (form.marketing) dispatch({ type: "subscribe", email: order.email });
    setBusy(false);
    navigate(`/order/${id}`);
  };

  if (!lines.length) return <div className="container-x py-20"><Empty icon={ShoppingBag} title="Your bag is empty" text="Add something you love first." action={<Button to="/shop">Go shopping</Button>} /></div>;

  return (
    <form onSubmit={place} noValidate className="container-x grid gap-10 py-10 lg:grid-cols-[1.3fr_1fr]">
      <div className="min-w-0 space-y-8">
        <h1 className="font-display text-5xl font-extrabold tracking-tight">Checkout</h1>
        {!user && <p className="rounded-2xl bg-cloud px-5 py-4 text-sm">Have an account? <Link to="/account?next=/checkout" className="font-semibold underline">Sign in</Link> for faster checkout and order history, or continue as a guest.</p>}

        <section className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">1. Contact</h2>
          <Field className="mt-5" label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} hint="For your receipt and tracking updates" />
          <label className="mt-4 flex items-center gap-3 text-sm"><input type="checkbox" checked={form.marketing} onChange={set("marketing")} className="h-4 w-4 accent-[#111111]" /> Email me about new drops and offers</label>
        </section>

        <section className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">2. {totals.physical ? "Delivery" : "Your details"}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label="Full name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} className={totals.physical ? "" : "sm:col-span-2"} />
            {totals.physical && (
              <>
                <Field label="Phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} error={errors.phone} hint="The courier may call" />
                <Field as="select" label="Country" value={form.country} onChange={set("country")} className="sm:col-span-2">
                  {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                </Field>
                <Field label="Address" autoComplete="street-address" value={form.address} onChange={set("address")} error={errors.address} className="sm:col-span-2" />
                <Field label="City" autoComplete="address-level2" value={form.city} onChange={set("city")} error={errors.city} />
                <Field label="Postcode" autoComplete="postal-code" value={form.postcode} onChange={set("postcode")} error={errors.postcode} />
              </>
            )}
          </div>
          {totals.physical && (
            <>
              <p className="mb-3 mt-6 text-sm font-bold">Shipping method</p>
              <div className="grid gap-2">
                {methods.map((m) => {
                  const free = m.id === "standard" && (totals.subtotal - totals.discount >= 80 || promo?.freeShipping);
                  return (
                    <Choice key={m.id} name="ship" checked={method === m.id} onChange={() => setMethod(m.id)}>
                      <span className="flex-1"><span className="block font-semibold">{m.label}</span><span className="block text-sm text-stone">{m.id === "pickup" ? "Ready " : "Arrives "}{deliveryWindow(m)}</span></span>
                      <span className="ml-auto pl-3 font-semibold">{free || m.price === 0 ? "Free" : money2(m.price)}</span>
                    </Choice>
                  );
                })}
              </div>
            </>
          )}
        </section>

        <section className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">3. Payment</h2>
          {totals.total === 0 ? (
            <p className="mt-4 rounded-xl bg-moss/10 p-4 text-sm font-semibold text-moss">Fully covered by your gift card. Nothing more to pay.</p>
          ) : (
            <>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <Choice name="pay" checked={payment === "card"} onChange={() => setPayment("card")}><CreditCard size={18} /> Card</Choice>
                <Choice name="pay" checked={payment === "cash"} onChange={() => setPayment("cash")} disabled={!cashAllowed}><Banknote size={18} /> Cash on delivery {!cashAllowed && <span className="text-xs text-stone">(Kosovo only)</span>}</Choice>
              </div>
              {payment === "card" && (
                <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_120px_100px]">
                  <Field label="Card number" inputMode="numeric" autoComplete="off" placeholder="4242 4242 4242 4242" value={form.card} onChange={set("card")} error={errors.card} />
                  <Field label="Expiry" inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={form.expiry} onChange={set("expiry")} error={errors.expiry} />
                  <Field label="CVC" inputMode="numeric" autoComplete="off" placeholder="123" value={form.cvc} onChange={set("cvc")} error={errors.cvc} />
                </div>
              )}
              <p className="mt-4 flex items-center gap-2 rounded-xl bg-sun/25 px-4 py-3 text-sm"><Lock size={15} /> Demo store: no payment is taken and card details never leave your browser. Try 4242 4242 4242 4242.</p>
            </>
          )}
        </section>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">Order summary</h2>
          <ul className="mt-5 divide-y divide-line">
            {lines.map((l) => (
              <li key={l.key} className="flex gap-4 py-3">
                <div className="relative shrink-0">
                  {l.image ? <img src={l.image} alt="" className="h-20 w-16 rounded-lg object-cover" /> : <GiftArt amount={l.size} className="h-20 w-16 rounded-lg !p-1.5 [&_p]:!text-[10px]" />}
                  <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-ink px-1 text-xs font-bold text-paper">{l.qty}</span>
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-semibold">{l.name}</p>
                  <p className="text-stone">{l.gift ? `Gift card ${l.size}` : `${l.colorName} · ${l.size}`}</p>
                  {stockIssues.includes(l) && <p className="font-semibold text-sale">Only {state.stock[stockKey(l.productId, l.colorId, l.size)] ?? 0} left</p>}
                </div>
                <p className="text-sm font-semibold tabular-nums">{money2(l.price * l.qty)}</p>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2">
            <div className="flex gap-2">
              <label className="relative flex-1">
                <Tag size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone" />
                <input value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder="Discount code" aria-label="Discount code" className="h-11 w-full rounded-xl border border-line bg-white pl-9 pr-3 uppercase outline-none focus:border-ink" />
              </label>
              <Button type="button" variant="outline" size="sm" className="h-11" onClick={usePromo}>Apply</Button>
            </div>
            {promoError && <p className="text-sm text-sale">{promoError}</p>}
            {promo && <p className="flex items-center gap-1 text-sm font-semibold text-moss"><Check size={15} /> {promo.label}</p>}
            <div className="flex gap-2">
              <label className="relative flex-1">
                <Gift size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone" />
                <input value={giftInput} onChange={(e) => setGiftInput(e.target.value)} placeholder="Gift card code" aria-label="Gift card code" className="h-11 w-full rounded-xl border border-line bg-white pl-9 pr-3 uppercase outline-none focus:border-ink" />
              </label>
              <Button type="button" variant="outline" size="sm" className="h-11" onClick={useGift}>Apply</Button>
            </div>
            <p className="text-xs text-stone">Try WELCOME15, SUMMER20 (dresses) or FREESHIP.</p>
          </div>

          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-[15px]">
            <div className="flex justify-between"><dt className="text-stone">Subtotal</dt><dd>{money2(totals.subtotal)}</dd></div>
            {totals.discount > 0 && <div className="flex justify-between text-moss"><dt>Discount ({promo.code})</dt><dd>−{money2(totals.discount)}</dd></div>}
            {totals.physical && <div className="flex justify-between"><dt className="text-stone">Shipping · {totals.method.label}</dt><dd>{totals.shipping ? money2(totals.shipping) : "Free"}</dd></div>}
            {totals.giftApplied > 0 && <div className="flex justify-between text-moss"><dt>Gift card</dt><dd>−{money2(totals.giftApplied)}</dd></div>}
            <div className="flex items-baseline justify-between border-t border-line pt-3"><dt className="font-bold">Total</dt><dd className="font-display text-3xl font-bold">{money2(totals.total)}</dd></div>
            <p className="text-right text-xs text-stone">Includes {money2(totals.vat)} VAT</p>
          </dl>
          <Button type="submit" size="lg" className="mt-5 w-full" disabled={busy || stockIssues.length > 0}>
            {busy ? <><Loader2 size={18} className="animate-spin" /> Placing order…</> : <><Lock size={16} /> {payment === "cash" && totals.total > 0 ? "Place order" : `Pay ${money2(totals.total)}`}</>}
          </Button>
        </div>
      </aside>
    </form>
  );
}
