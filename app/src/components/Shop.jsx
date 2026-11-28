import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Star, Plus } from "lucide-react";
import { useStore, useToast } from "../store/store";
import { discountPct, lineKey, money, onSale, stockKey, unitPrice } from "../lib/utils";

export function Stars({ value, size = 14, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} size={size} className={i < Math.round(value) ? "fill-ink text-ink" : "text-line"} />
      ))}
    </span>
  );
}

export function Price({ p, size, className = "" }) {
  const price = size ? unitPrice(p, size) : p.price;
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      <span className={onSale(p) ? "font-semibold text-sale" : "font-semibold"}>{p.gift && !size ? `From ${money(price)}` : money(price)}</span>
      {onSale(p) && <span className="text-sm text-stone line-through">{money(p.compareAt)}</span>}
    </span>
  );
}

/* A designed gift card, used where a photo would be. */
export function GiftArt({ amount = "€50", className = "" }) {
  return (
    <div className={`relative flex aspect-[4/5] flex-col justify-between overflow-hidden bg-sun p-6 text-ink ${className}`}>
      <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border-[28px] border-ink/10" />
      <div className="absolute -bottom-24 -left-10 h-64 w-64 rounded-full bg-white/30" />
      <p className="relative font-display text-3xl font-extrabold tracking-tight">MIXTAS</p>
      <div className="relative">
        <p className="text-xs font-bold uppercase tracking-[0.3em]">Gift card</p>
        <p className="font-display text-5xl font-extrabold leading-none">{amount}</p>
      </div>
    </div>
  );
}

export function WishButton({ id, className = "" }) {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const on = state.wishlist.includes(id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "Remove from wishlist" : "Save to wishlist"}
      onClick={(e) => {
        e.preventDefault();
        dispatch({ type: "wish/toggle", id });
        toast(on ? "Removed from wishlist" : "Saved to wishlist");
      }}
      className={`flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-card backdrop-blur transition hover:scale-110 ${className}`}
    >
      <Heart size={18} className={on ? "fill-sale text-sale" : "text-ink"} />
    </button>
  );
}

/*
 * Product tile: second photo on hover, colour dots, sale and stock badges, and
 * a quick-add row of sizes that puts the item straight into the bag.
 */
export function ProductCard({ p }) {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [colorIdx, setColorIdx] = useState(0);
  const color = p.colors[colorIdx];
  const left = (size) => state.stock[stockKey(p.id, color.id, size)] ?? 0;
  const total = p.sizes.reduce((s, size) => s + left(size), 0);
  const soldOut = total === 0;

  const quickAdd = (size) => {
    const inBag = state.cart.find((l) => l.key === lineKey(p.id, color.id, size))?.qty || 0;
    if (inBag >= left(size)) return toast("No more stock in that size", "error");
    dispatch({
      type: "cart/add",
      max: left(size),
      line: { key: lineKey(p.id, color.id, size), productId: p.id, colorId: color.id, size, qty: 1, name: p.name, colorName: color.name, image: color.images[0] || null, price: unitPrice(p, size), type: p.type, gift: Boolean(p.gift) },
    });
    toast(`${p.name} (${size}) added to bag`);
  };

  return (
    <article className="group">
      <Link to={`/product/${p.id}${colorIdx ? `?color=${color.id}` : ""}`} className="relative block overflow-hidden rounded-2xl bg-cloud">
        {p.gift ? (
          <GiftArt className="rounded-2xl transition duration-700 group-hover:scale-[1.03]" />
        ) : (
          <>
            <img src={color.images[0]} alt={`${p.name} in ${color.name}`} loading="lazy" className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
            {color.images[1] && (
              <img src={color.images[1]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 group-hover:opacity-100" />
            )}
          </>
        )}
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {onSale(p) && <span className="rounded-full bg-sale px-2.5 py-1 text-xs font-bold text-white">−{discountPct(p)}%</span>}
          {p.isNew && <span className="rounded-full bg-sun px-2.5 py-1 text-xs font-bold text-ink">New</span>}
          {soldOut && <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-paper">Sold out</span>}
          {!soldOut && total <= 6 && !p.gift && <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-sale">Low stock</span>}
        </div>
        <WishButton id={p.id} className="absolute right-3 top-3" />
        {!soldOut && (
          <div className="absolute inset-x-3 bottom-3 translate-y-3 opacity-0 transition duration-300 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100">
            <div className="rounded-xl bg-white/95 p-2 shadow-card backdrop-blur">
              <p className="mb-1.5 flex items-center gap-1 px-1 text-[11px] font-bold uppercase tracking-wider text-stone"><Plus size={12} /> Quick add</p>
              <div className="flex flex-wrap gap-1">
                {p.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={left(s) === 0}
                    onClick={(e) => {
                      e.preventDefault();
                      quickAdd(s);
                    }}
                    className="h-8 min-w-9 flex-1 rounded-lg border border-line px-1.5 text-xs font-semibold transition hover:border-ink hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:text-stone/40 disabled:line-through disabled:hover:bg-transparent"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Link>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <Link to={`/product/${p.id}`} className="block truncate font-semibold hover:underline">{p.name}</Link>
          <Price p={p} className="mt-0.5 text-[15px]" />
        </div>
        {p.colors.length > 1 && (
          <div className="flex gap-1.5 sm:pt-1">
            {p.colors.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setColorIdx(i)}
                aria-label={c.name}
                aria-pressed={i === colorIdx}
                className={`h-4 w-4 rounded-full ring-offset-2 ring-offset-paper transition ${i === colorIdx ? "ring-2 ring-ink" : "ring-1 ring-line"}`}
                style={{ background: c.hex }}
              />
            ))}
          </div>
        )}
      </div>
      <p className="mt-1 flex items-center gap-1.5 text-xs text-stone"><Stars value={p.rating} size={11} /> {p.reviewCount}</p>
    </article>
  );
}
