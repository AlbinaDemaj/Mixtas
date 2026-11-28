import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Ruler, Truck, RotateCcw, Bell, Check, ShoppingBag, ChevronRight } from "lucide-react";
import { Button, Empty, Field, Modal, QtyStepper } from "../components/ui";
import { GiftArt, Price, ProductCard, Stars, WishButton } from "../components/Shop";
import { useStore, useToast, newRef } from "../store/store";
import { useUI } from "../App";
import { categories, countries, seedReviews, shippingMethods, sizeGuide, types } from "../data/catalog";
import { deliveryWindow, discountPct, fmtDate, lineKey, onSale, stockKey, unitPrice, validate, validators, zoneOf } from "../lib/utils";

function Zoom({ src, alt }) {
  const [origin, setOrigin] = useState("50% 50%");
  const [on, setOn] = useState(false);
  return (
    <div
      className="relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-3xl bg-cloud"
      onMouseEnter={() => setOn(true)}
      onMouseLeave={() => setOn(false)}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
      }}
    >
      <img src={src} alt={alt} className="h-full w-full object-cover transition-transform duration-300" style={{ transform: on ? "scale(1.8)" : "scale(1)", transformOrigin: origin }} />
    </div>
  );
}

function Accordion({ title, children, defaultOpen }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  return (
    <div className="border-b border-line">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between py-4 text-left font-semibold">
        {title} <ChevronDown size={18} className={`transition ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="pb-5 text-[15px] text-stone">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Reviews({ p }) {
  const { state, dispatch, user } = useStore();
  const toast = useToast();
  const [writing, setWriting] = useState(false);
  const [sort, setSort] = useState("recent");
  const [form, setForm] = useState({ name: user?.name || "", rating: 5, title: "", text: "", fit: "True to size" });
  const [errors, setErrors] = useState({});

  const mine = state.reviews.filter((r) => r.productId === p.id).map((r) => ({ ...r, verified: state.orders.some((o) => o.email === r.email && o.lines.some((l) => l.productId === p.id)) }));
  const seeded = (seedReviews[p.id] || []).map((r, i) => ({ ...r, id: `seed-${i}`, at: Date.now() - r.days * 86400000, verified: true }));
  const all = [...mine, ...seeded].sort((a, b) => (sort === "recent" ? b.at - a.at : sort === "high" ? b.rating - a.rating : a.rating - b.rating));
  const count = p.reviewCount + mine.length;
  const avg = (p.rating * p.reviewCount + mine.reduce((s, r) => s + r.rating, 0)) / count;
  const fitVotes = all.reduce((acc, r) => ((acc[r.fit] = (acc[r.fit] || 0) + 1), acc), {});

  const submit = (e) => {
    e.preventDefault();
    const errs = validate(form, { name: validators.name, title: validators.required, text: (v) => (String(v).trim().length >= 15 ? "" : "Tell us a bit more (15+ characters).") });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    dispatch({ type: "review/add", review: { id: newRef(), productId: p.id, ...form, email: user?.email || "", at: Date.now() } });
    setWriting(false);
    setForm((f) => ({ ...f, title: "", text: "" }));
    toast("Thanks! Your review is live.");
  };

  return (
    <section id="reviews" className="border-t border-line py-16">
      <div className="grid gap-10 lg:grid-cols-[320px_1fr]">
        <div>
          <h2 className="font-display text-4xl font-extrabold tracking-tight">Reviews</h2>
          <p className="mt-4 flex items-center gap-3"><span className="font-display text-5xl font-bold">{avg.toFixed(1)}</span><span><Stars value={avg} size={16} /><span className="block text-sm text-stone">{count} reviews</span></span></p>
          {Object.keys(fitVotes).length > 0 && (
            <div className="mt-6 space-y-2">
              <p className="text-sm font-semibold">How it fits</p>
              {["Runs small", "True to size", "Runs large"].map((f) => {
                const n = fitVotes[f] || 0;
                const total = Object.values(fitVotes).reduce((a, b) => a + b, 0);
                return (
                  <div key={f} className="flex items-center gap-3 text-sm">
                    <span className="w-24 text-stone">{f}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-cloud"><div className="h-full bg-ink" style={{ width: `${(n / total) * 100}%` }} /></div>
                  </div>
                );
              })}
            </div>
          )}
          <Button variant="outline" className="mt-6" onClick={() => setWriting((v) => !v)}>{writing ? "Close" : "Write a review"}</Button>
        </div>
        <div>
          {writing && (
            <form onSubmit={submit} noValidate className="card mb-8 grid gap-4 p-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <p className="mb-2 text-sm font-semibold">Your rating</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setForm({ ...form, rating: n })} aria-label={`${n} stars`} aria-pressed={form.rating === n} className="text-2xl">
                      <span className={n <= form.rating ? "text-ink" : "text-line"}>★</span>
                    </button>
                  ))}
                </div>
              </div>
              <Field label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
              <Field as="select" label="Fit" value={form.fit} onChange={(e) => setForm({ ...form, fit: e.target.value })}>
                {["Runs small", "True to size", "Runs large"].map((f) => <option key={f}>{f}</option>)}
              </Field>
              <Field label="Title" className="sm:col-span-2" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={errors.title} />
              <Field as="textarea" label="Review" className="sm:col-span-2" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} error={errors.text} maxLength={800} />
              <div className="sm:col-span-2"><Button type="submit">Post review</Button></div>
            </form>
          )}
          <div className="mb-4 flex justify-end">
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort reviews" className="h-10 rounded-full border border-line bg-white px-4 text-sm font-semibold">
              <option value="recent">Most recent</option>
              <option value="high">Highest rated</option>
              <option value="low">Lowest rated</option>
            </select>
          </div>
          {all.length === 0 ? (
            <p className="text-stone">No written reviews yet. Be the first.</p>
          ) : (
            <ul className="divide-y divide-line">
              {all.map((r) => (
                <li key={r.id} className="py-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Stars value={r.rating} />
                    <span className="text-sm text-stone">{fmtDate(r.at)}</span>
                  </div>
                  <p className="mt-2 font-semibold">{r.title}</p>
                  <p className="mt-1 text-stone">{r.text}</p>
                  <p className="mt-2 text-sm"><b>{r.name}</b> · Fit: {r.fit} {r.verified && <span className="ml-2 inline-flex items-center gap-1 text-moss"><Check size={13} /> Verified buyer</span>}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Product() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { state, dispatch, catalog } = useStore();
  const { openBag } = useUI();
  const toast = useToast();
  const p = catalog.find((x) => x.id === id && !x.hidden);

  const [colorId, setColorId] = useState(params.get("color") || p?.colors[0].id);
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [image, setImage] = useState(0);
  const [guide, setGuide] = useState(false);
  const [notify, setNotify] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [country, setCountry] = useState("XK");
  const [recipient, setRecipient] = useState({ email: "", message: "" });

  useEffect(() => {
    if (p) dispatch({ type: "recent/add", id: p.id });
    setColorId(params.get("color") || p?.colors[0].id);
    setSize("");
    setImage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const related = useMemo(() => (p ? catalog.filter((x) => x.id !== p.id && !x.hidden && (x.category === p.category || x.type === p.type)).slice(0, 4) : []), [catalog, p]);

  if (!p) return <div className="container-x py-20"><Empty title="Product not found" text="It may be sold out for good." action={<Button to="/shop">Back to the shop</Button>} /></div>;

  const color = p.colors.find((c) => c.id === colorId) || p.colors[0];
  const left = (s) => state.stock[stockKey(p.id, color.id, s)] ?? 0;
  const inBag = size ? state.cart.find((l) => l.key === lineKey(p.id, color.id, size))?.qty || 0 : 0;
  const maxQty = size ? Math.max(0, (p.gift ? 10 : left(size)) - inBag) : 10;
  const methods = shippingMethods[zoneOf(country)];

  const add = () => {
    if (!size) {
      setSizeError(true);
      return toast(p.gift ? "Choose an amount" : "Choose a size", "error");
    }
    if (p.gift && recipient.email && validators.email(recipient.email)) return toast("Enter a valid recipient email", "error");
    if (maxQty < qty) return toast("Not enough stock in that size", "error");
    dispatch({
      type: "cart/add",
      max: p.gift ? 10 : left(size),
      line: { key: lineKey(p.id, color.id, size), productId: p.id, colorId: color.id, size, qty, name: p.name, colorName: color.name, image: color.images[0] || null, price: unitPrice(p, size), type: p.type, gift: Boolean(p.gift), recipient: p.gift ? recipient : undefined },
    });
    toast(`${p.name} added to your bag`);
    setQty(1);
    openBag();
  };

  return (
    <div className="container-x py-8">
      <nav className="mb-6 flex items-center gap-1 text-sm text-stone" aria-label="Breadcrumb">
        <Link to="/shop" className="hover:text-ink">Shop</Link><ChevronRight size={14} />
        <Link to={`/shop?cat=${p.category}`} className="hover:text-ink">{categories.find((c) => c.id === p.category)?.label}</Link><ChevronRight size={14} />
        <Link to={`/shop?type=${p.type}`} className="hover:text-ink">{types.find((t) => t.id === p.type)?.label}</Link>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          {p.gift ? (
            <GiftArt amount={size || "€50"} className="rounded-3xl" />
          ) : (
            <div className="grid gap-3 sm:grid-cols-[80px_1fr]">
              <div className="order-2 flex gap-3 sm:order-1 sm:flex-col">
                {color.images.map((src, n) => (
                  <button key={src + n} type="button" onClick={() => setImage(n)} aria-label={`Photo ${n + 1}`} className={`overflow-hidden rounded-xl ring-2 transition ${image === n ? "ring-ink" : "ring-transparent opacity-60 hover:opacity-100"}`}>
                    <img src={src} alt="" className="aspect-[4/5] w-20 object-cover" />
                  </button>
                ))}
              </div>
              <div className="order-1 sm:order-2"><Zoom src={color.images[image] || color.images[0]} alt={`${p.name} in ${color.name}`} /></div>
            </div>
          )}
        </div>

        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              {p.isNew && <span className="mb-2 inline-block rounded-full bg-sun px-2.5 py-1 text-xs font-bold">New</span>}
              <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{p.name}</h1>
              <a href="#reviews" className="mt-2 flex items-center gap-2 text-sm text-stone hover:text-ink"><Stars value={p.rating} /> {p.rating} · {p.reviewCount} reviews</a>
            </div>
            <WishButton id={p.id} className="shrink-0" />
          </div>
          <div className="mt-5 flex items-center gap-3 text-2xl">
            <Price p={p} size={size || undefined} />
            {onSale(p) && <span className="rounded-full bg-sale px-2.5 py-1 text-xs font-bold text-white">Save {discountPct(p)}%</span>}
          </div>
          <p className="mt-1 text-sm text-stone">VAT included. {p.gift ? "Delivered by email." : "Free shipping over €80."}</p>

          {!p.gift && (
            <div className="mt-8">
              <p className="mb-3 text-sm font-semibold">Colour: <span className="font-normal text-stone">{color.name}</span></p>
              <div className="flex gap-3">
                {p.colors.map((c) => (
                  <button key={c.id} type="button" onClick={() => { setColorId(c.id); setImage(0); setSize(""); }} aria-label={c.name} aria-pressed={c.id === color.id} className={`overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-paper transition ${c.id === color.id ? "ring-ink" : "ring-transparent"}`}>
                    <img src={c.images[0]} alt="" className="aspect-[4/5] w-14 object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <p className={`text-sm font-semibold ${sizeError && !size ? "text-sale" : ""}`}>{p.gift ? "Amount" : "Size"}{sizeError && !size && " — please choose one"}</p>
              {!p.gift && p.sizes[0] === "XS" && <button type="button" onClick={() => setGuide(true)} className="flex items-center gap-1 text-sm underline underline-offset-4"><Ruler size={14} /> Size guide</button>}
            </div>
            <div className="grid grid-cols-5 gap-2">
              {p.sizes.map((s) => {
                const n = p.gift ? 99 : left(s);
                return (
                  <button key={s} type="button" disabled={n === 0} onClick={() => { setSize(s); setSizeError(false); }} aria-pressed={size === s}
                    className={`relative h-12 rounded-xl border text-sm font-semibold transition ${size === s ? "border-ink bg-ink text-paper" : n === 0 ? "cursor-not-allowed border-line text-stone/40 line-through" : "border-line bg-white hover:border-ink"}`}>
                    {s}
                    {n > 0 && n <= 3 && size !== s && <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-sale px-1.5 text-[10px] font-bold text-white">{n} left</span>}
                  </button>
                );
              })}
            </div>
            {!p.gift && p.sizes.some((s) => left(s) === 0) && (
              <button type="button" onClick={() => setNotify(true)} className="mt-3 flex items-center gap-1.5 text-sm underline underline-offset-4"><Bell size={14} /> Size sold out? Get notified</button>
            )}
          </div>

          {p.gift && (
            <div className="mt-6 grid gap-3">
              <Field label="Recipient email (optional)" type="email" value={recipient.email} onChange={(e) => setRecipient({ ...recipient, email: e.target.value })} hint="Leave empty to receive it yourself." />
              <Field as="textarea" label="Message" value={recipient.message} onChange={(e) => setRecipient({ ...recipient, message: e.target.value })} maxLength={200} />
            </div>
          )}

          <div className="mt-8 flex gap-3">
            <QtyStepper value={qty} onChange={setQty} max={Math.max(1, Math.min(10, maxQty))} />
            <Button size="lg" className="flex-1" onClick={add} disabled={size && maxQty === 0}>
              <ShoppingBag size={18} /> {size && maxQty === 0 ? "All available in your bag" : "Add to bag"}
            </Button>
          </div>

          {!p.gift && (
            <div className="mt-6 rounded-2xl bg-cloud p-5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 font-semibold"><Truck size={16} /> Delivery to</p>
                <select value={country} onChange={(e) => setCountry(e.target.value)} aria-label="Delivery country" className="rounded-lg border border-line bg-white px-2 py-1 text-sm font-semibold">
                  {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
              </div>
              <ul className="mt-3 space-y-1.5">
                {methods.map((m) => <li key={m.id} className="flex justify-between"><span>{m.label}</span><span className="text-stone">{m.id === "pickup" ? "Ready " : ""}{deliveryWindow(m)}</span></li>)}
              </ul>
              <p className="mt-3 flex items-center gap-2 text-stone"><RotateCcw size={14} /> Free returns within 30 days.</p>
            </div>
          )}

          <div className="mt-8 border-t border-line">
            <Accordion title="Description" defaultOpen><p>{p.description}</p></Accordion>
            <Accordion title="Details & materials"><ul className="list-disc space-y-1 pl-5">{p.details.map((d) => <li key={d}>{d}</li>)}</ul></Accordion>
            {p.care && <Accordion title="Care"><p>{p.care}</p></Accordion>}
          </div>
        </div>
      </div>

      <Reviews p={p} />

      {related.length > 0 && (
        <section className="border-t border-line py-16">
          <h2 className="mb-8 font-display text-4xl font-extrabold tracking-tight">You may also like</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}

      <Modal open={guide} onClose={() => setGuide(false)} label="Size guide">
        <div className="p-8">
          <h2 className="font-display text-3xl font-bold">Size guide</h2>
          <p className="mt-1 text-stone">Body measurements in centimetres. Between sizes? Size up for a relaxed fit.</p>
          <table className="mt-6 w-full text-sm">
            <thead><tr className="border-b border-line text-left">{sizeGuide.apparel.headers.map((h) => <th key={h} className="py-2">{h}</th>)}</tr></thead>
            <tbody>{sizeGuide.apparel.rows.map((r) => <tr key={r[0]} className="border-b border-line">{r.map((c, i) => <td key={i} className={`py-2.5 ${i === 0 ? "font-bold" : ""}`}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </Modal>

      <NotifyModal open={notify} onClose={() => setNotify(false)} p={p} color={color} soldOut={p.sizes.filter((s) => left(s) === 0)} />
    </div>
  );
}

function NotifyModal({ open, onClose, p, color, soldOut }) {
  const { dispatch, user } = useStore();
  const toast = useToast();
  const [email, setEmail] = useState(user?.email || "");
  const [size, setSize] = useState("");
  const [error, setError] = useState("");
  return (
    <Modal open={open} onClose={onClose} label="Back in stock alert">
      <form
        noValidate
        className="p-8"
        onSubmit={(e) => {
          e.preventDefault();
          const m = validators.email(email) || (!size && "Choose a size.");
          if (m) return setError(m);
          dispatch({ type: "message/send", message: { id: newRef(), name: "Back-in-stock alert", email, topic: `Restock: ${p.name} (${color.name}, ${size})`, message: `Please email me when ${p.name} in ${color.name}, size ${size}, is back.`, at: Date.now(), read: false } });
          toast("We'll email you when it's back");
          onClose();
        }}
      >
        <h2 className="font-display text-3xl font-bold">Back in stock alert</h2>
        <p className="mt-1 text-stone">{p.name} · {color.name}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {soldOut.map((s) => <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)} className={`h-11 min-w-12 rounded-xl border px-3 font-semibold ${size === s ? "border-ink bg-ink text-paper" : "border-line"}`}>{s}</button>)}
        </div>
        <Field className="mt-5" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        {error && <p className="mt-2 text-sm text-sale">{error}</p>}
        <Button type="submit" className="mt-6 w-full"><Bell size={16} /> Notify me</Button>
      </form>
    </Modal>
  );
}
