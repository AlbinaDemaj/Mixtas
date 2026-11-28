import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChevronDown, Send, CheckCircle2, Mail, Phone, MapPin } from "lucide-react";
import { Button, Field } from "../components/ui";
import { useStore, useToast, newRef } from "../store/store";
import { faqs, shippingMethods, store as shop, FREE_SHIPPING_OVER } from "../data/catalog";
import { money2, validate, validators } from "../lib/utils";

const zones = [["home", "Kosovo"], ["region", "Albania, North Macedonia, Montenegro"], ["eu", "EU & Switzerland"], ["world", "UK, US & rest of world"]];

export default function Help() {
  const { state, dispatch, user } = useStore();
  const toast = useToast();
  const { hash } = useLocation();
  const [open, setOpen] = useState(0);
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", order: "", message: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 100);
  }, [hash]);

  const submit = (e) => {
    e.preventDefault();
    const errs = validate(form, { name: validators.name, email: validators.email, message: (v) => (String(v).trim().length >= 10 ? "" : "Tell us a little more (10+ characters).") });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    dispatch({ type: "message/send", message: { id: newRef(), name: form.name.trim(), email: form.email.trim(), topic: form.order ? `Order ${form.order.trim().toUpperCase()}` : "General question", message: form.message.trim(), at: Date.now(), read: false } });
    setSent(true);
    toast("Message sent");
  };

  return (
    <div className="container-x py-10">
      <h1 className="font-display text-5xl font-extrabold tracking-tight sm:text-6xl">Help & shipping</h1>

      <section className="mt-10">
        <h2 className="font-display text-3xl font-bold">Shipping rates</h2>
        <p className="mt-1 text-stone">Standard shipping is free on orders over {money2(FREE_SHIPPING_OVER)}.</p>
        <div className="mt-6 overflow-x-auto rounded-3xl bg-white shadow-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-line text-left text-xs uppercase tracking-wider text-stone"><tr><th className="p-4">Destination</th><th>Method</th><th>Delivery</th><th className="p-4 text-right">Price</th></tr></thead>
            <tbody className="divide-y divide-line">
              {zones.flatMap(([z, label]) => shippingMethods[z].map((m, i) => (
                <tr key={z + m.id}>
                  <td className="p-4 font-semibold">{i === 0 ? label : ""}</td>
                  <td>{m.label}</td>
                  <td className="text-stone">{m.days[1] === 0 ? "Same day" : `${m.days[0]}–${m.days[1]} working days`}</td>
                  <td className="p-4 text-right">{m.price ? money2(m.price) : "Free"}</td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <h2 className="font-display text-3xl font-bold">FAQ</h2>
          <p className="mt-1 text-stone">Can't find your answer? Write to us below.</p>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f, n) => (
            <div key={f.q}>
              <button type="button" onClick={() => setOpen(open === n ? -1 : n)} aria-expanded={open === n} className="flex w-full items-center justify-between gap-4 py-5 text-left text-lg font-semibold">
                {f.q} <ChevronDown className={`shrink-0 transition ${open === n ? "rotate-180" : ""}`} />
              </button>
              {open === n && <p className="pb-5 text-stone">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.5fr]">
        <div className="space-y-4">
          <h2 className="font-display text-3xl font-bold">Contact us</h2>
          <p className="text-stone">We reply within a working day, usually much faster.</p>
          <p className="flex items-center gap-3"><Mail size={18} /> <a className="link-u" href={`mailto:${shop.email}`}>{shop.email}</a></p>
          <p className="flex items-center gap-3"><Phone size={18} /> <a className="link-u" href={shop.phoneHref}>{shop.phone}</a></p>
          <p className="flex items-start gap-3"><MapPin size={18} className="mt-0.5 shrink-0" /> {shop.address}<br />Studio pick-up Mon–Sat 10:00–19:00</p>
        </div>
        <div className="card p-6 sm:p-8">
          {sent ? (
            <div className="py-8 text-center">
              <CheckCircle2 size={48} className="mx-auto text-moss" />
              <p className="mt-4 font-display text-3xl font-bold">Thanks, {form.name.split(" ")[0]}</p>
              <p className="mt-1 text-stone">We'll reply to {form.email}.</p>
              <Button variant="outline" className="mt-6" onClick={() => { setSent(false); setForm({ ...form, message: "" }); }}>Send another</Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
              <Field label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
              <Field as="select" label="Order (optional)" className="sm:col-span-2" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })}>
                <option value="">Not about an order</option>
                {state.orders.map((o) => <option key={o.id} value={o.id}>{o.id}</option>)}
              </Field>
              <Field as="textarea" label="Message" className="sm:col-span-2" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} error={errors.message} maxLength={1000} />
              <div className="sm:col-span-2"><Button type="submit"><Send size={16} /> Send</Button></div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
