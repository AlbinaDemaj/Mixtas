import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Truck } from "lucide-react";
import { Button, Field } from "../components/ui";
import { useStore } from "../store/store";

export default function Track() {
  const { state } = useStore();
  const navigate = useNavigate();
  const [id, setId] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const find = (e) => {
    e.preventDefault();
    const clean = id.trim().toUpperCase().replace(/^(?!MX-)/, "MX-");
    const o = state.orders.find((x) => x.id === clean && x.email === email.trim().toLowerCase());
    if (!o) return setError("We couldn't find an order with that number and email on this device.");
    navigate(`/order/${o.id}`);
  };

  return (
    <div className="container-x grid min-h-[70vh] items-center gap-12 py-16 lg:grid-cols-2">
      <div>
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sun"><Truck /></span>
        <h1 className="mt-6 font-display text-5xl font-extrabold tracking-tight sm:text-6xl">Where's my order?</h1>
        <p className="mt-4 max-w-md text-lg text-stone">Enter your order number and email to see live tracking, cancel before it's packed, or start a free return.</p>
      </div>
      <form onSubmit={find} noValidate className="card p-8">
        <div className="space-y-4">
          <Field label="Order number" value={id} onChange={(e) => setId(e.target.value)} placeholder="MX-12345" />
          <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {error && <p className="mt-4 text-sm text-sale">{error}</p>}
        <Button type="submit" className="mt-6 w-full" size="lg"><Search size={16} /> Track order</Button>
      </form>
    </div>
  );
}
