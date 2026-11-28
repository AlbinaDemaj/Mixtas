import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Package, RotateCcw, UserRound, LogOut, ChevronRight, Heart, Loader2 } from "lucide-react";
import { Badge, Button, Empty, Field } from "../components/ui";
import { useStore, useToast } from "../store/store";
import { countries } from "../data/catalog";
import { ORDER_LABEL, RETURN_LABEL, fmtDate, hashPassword, money2, validate, validators } from "../lib/utils";

function Auth() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: "", form: "" }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const rules = { email: validators.email, password: validators.password };
    if (mode === "register") rules.name = validators.name;
    const errs = validate(form, rules);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const email = form.email.trim().toLowerCase();
    const hash = await hashPassword(email, form.password);
    const existing = state.users.find((u) => u.email === email);
    if (mode === "register") {
      if (existing) {
        setBusy(false);
        return setErrors({ email: "An account with this email already exists. Sign in instead." });
      }
      dispatch({ type: "user/register", user: { email, name: form.name.trim(), hash, createdAt: Date.now() } });
      toast(`Welcome to Mixtas, ${form.name.trim().split(" ")[0]}`);
    } else {
      if (!existing || existing.hash !== hash) {
        setBusy(false);
        return setErrors({ form: "Email or password is incorrect." });
      }
      dispatch({ type: "user/login", email });
      toast(`Welcome back, ${existing.name.split(" ")[0]}`);
    }
    setBusy(false);
    if (params.get("next")) navigate(params.get("next"));
  };

  return (
    <div className="container-x grid min-h-[70vh] items-center gap-12 py-16 lg:grid-cols-2">
      <div className="hidden overflow-hidden rounded-[2rem] lg:block"><img src="./images/hero-denim.webp" alt="" className="aspect-[4/5] w-full object-cover" /></div>
      <div className="mx-auto w-full max-w-md">
        <div className="flex rounded-full bg-cloud p-1" role="tablist">
          {[["login", "Sign in"], ["register", "Create account"]].map(([id, l]) => (
            <button key={id} type="button" role="tab" aria-selected={mode === id} onClick={() => { setMode(id); setErrors({}); }} className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition ${mode === id ? "bg-white shadow-card" : "text-stone"}`}>{l}</button>
          ))}
        </div>
        <h1 className="mt-8 font-display text-4xl font-extrabold tracking-tight">{mode === "login" ? "Welcome back" : "Join Mixtas"}</h1>
        <p className="mt-2 text-stone">{mode === "login" ? "Track orders, start returns and check out faster." : "Order history, faster checkout and 15% off your first order."}</p>
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          {mode === "register" && <Field label="Full name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} />}
          <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} />
          <Field label="Password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={form.password} onChange={set("password")} error={errors.password} hint={mode === "register" ? "At least 8 characters" : undefined} />
          {errors.form && <p className="text-sm font-semibold text-sale">{errors.form}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />}{mode === "login" ? "Sign in" : "Create account"}</Button>
          <p className="text-xs text-stone">Demo accounts live only in this browser. Passwords are hashed with SHA-256 before they are stored.</p>
        </form>
      </div>
    </div>
  );
}

// Remount per signed-in user so the details form starts from their saved values.
export default function Account() {
  const { user } = useStore();
  return user ? <Dashboard key={user.email} user={user} /> : <Auth />;
}

function Dashboard({ user }) {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState("orders");
  const [details, setDetails] = useState(() => ({ name: user.name || "", ...(user.address || {}), country: user.address?.country || "XK" }));

  const orders = state.orders.filter((o) => o.email === user.email);
  const returns = state.returns.filter((r) => r.email === user.email);
  const tabs = [
    { id: "orders", label: "Orders", icon: Package, n: orders.length },
    { id: "returns", label: "Returns", icon: RotateCcw, n: returns.length },
    { id: "details", label: "Details", icon: UserRound },
  ];

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-stone">Member since {fmtDate(user.createdAt)}</p>
          <h1 className="font-display text-5xl font-extrabold tracking-tight">Hi, {user.name.split(" ")[0]}</h1>
        </div>
        <div className="flex gap-2">
          <Button to="/wishlist" variant="outline" size="sm"><Heart size={15} /> Wishlist ({state.wishlist.length})</Button>
          <Button variant="ghost" size="sm" onClick={() => { dispatch({ type: "user/logout" }); toast("Signed out"); }}><LogOut size={15} /> Sign out</Button>
        </div>
      </div>

      <div className="mt-8 flex gap-2 overflow-x-auto" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition ${tab === t.id ? "bg-ink text-paper" : "bg-white shadow-card"}`}>
            <t.icon size={16} /> {t.label} {t.n > 0 && <span className="opacity-60">{t.n}</span>}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === "orders" && (orders.length === 0 ? (
          <Empty icon={Package} title="No orders yet" text="Orders placed with this email will appear here, including guest orders." action={<Button to="/shop">Start shopping</Button>} />
        ) : (
          <ul className="grid gap-4">
            {orders.map((o) => (
              <li key={o.id}>
                <Link to={`/order/${o.id}`} className="card flex flex-wrap items-center gap-5 p-5 transition hover:shadow-lift">
                  <div className="flex -space-x-4">
                    {o.lines.slice(0, 3).map((l, i) => l.image ? <img key={i} src={l.image} alt="" className="h-16 w-12 rounded-lg border-2 border-white object-cover" /> : <span key={i} className="h-16 w-12 rounded-lg border-2 border-white bg-sun" />)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{o.id}</p>
                    <p className="text-sm text-stone">{fmtDate(o.placedAt)} · {o.lines.reduce((s, l) => s + l.qty, 0)} items · {money2(o.totals.total)}</p>
                  </div>
                  <Badge tone={o.status === "cancelled" ? "red" : o.status === "delivered" ? "green" : "gold"}>{ORDER_LABEL[o.status]}</Badge>
                  <ChevronRight className="text-stone" />
                </Link>
              </li>
            ))}
          </ul>
        ))}

        {tab === "returns" && (returns.length === 0 ? (
          <Empty icon={RotateCcw} title="No returns" text="Start a return from any delivered order within 30 days." />
        ) : (
          <ul className="grid gap-3">
            {returns.map((r) => {
              const [label, tone] = RETURN_LABEL[r.status];
              return (
                <li key={r.id}>
                  <Link to={`/order/${r.orderId}`} className="card flex flex-wrap items-center justify-between gap-3 p-5">
                    <span><b>{r.id}</b> for {r.orderId}<span className="block text-sm text-stone">{r.reason} · {fmtDate(r.createdAt)} · refund {r.refund === "credit" ? "as store credit" : "to original payment"}</span></span>
                    <span className="flex items-center gap-3">{money2(r.refund === "credit" ? r.value * 1.1 : r.value)}<Badge tone={tone}>{label}</Badge></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ))}

        {tab === "details" && (
          <form className="card max-w-2xl p-8" onSubmit={(e) => { e.preventDefault(); dispatch({ type: "user/update", patch: { name: details.name, address: { ...details } } }); toast("Details saved"); }}>
            <h2 className="font-display text-2xl font-bold">Name & default address</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" value={details.name || ""} onChange={(e) => setDetails({ ...details, name: e.target.value })} />
              <Field label="Phone" value={details.phone || ""} onChange={(e) => setDetails({ ...details, phone: e.target.value })} />
              <Field label="Address" className="sm:col-span-2" value={details.address || ""} onChange={(e) => setDetails({ ...details, address: e.target.value })} />
              <Field label="City" value={details.city || ""} onChange={(e) => setDetails({ ...details, city: e.target.value })} />
              <Field label="Postcode" value={details.postcode || ""} onChange={(e) => setDetails({ ...details, postcode: e.target.value })} />
              <Field as="select" label="Country" className="sm:col-span-2" value={details.country} onChange={(e) => setDetails({ ...details, country: e.target.value })}>
                {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </Field>
            </div>
            <p className="mt-4 text-sm text-stone">Email: {user.email}</p>
            <Button type="submit" className="mt-6">Save</Button>
          </form>
        )}
      </div>
    </div>
  );
}
