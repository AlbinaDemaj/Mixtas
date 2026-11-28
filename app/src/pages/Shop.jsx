import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import { Button, Drawer, Empty } from "../components/ui";
import { ProductCard } from "../components/Shop";
import { useStore } from "../store/store";
import { categories, types } from "../data/catalog";
import { onSale, stockKey } from "../lib/utils";

const sorts = [
  ["featured", "Featured"],
  ["new", "Newest"],
  ["popular", "Most popular"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["rating", "Top rated"],
];
const PAGE = 8;

export default function Shop() {
  const { catalog, state } = useStore();
  const [params, setParams] = useSearchParams();
  const [mobileFilters, setMobileFilters] = useState(false);
  const [shown, setShown] = useState(PAGE);

  const cat = params.get("cat") || "";
  const type = params.get("type") || "";
  const sale = params.get("sale") === "1";
  const inStock = params.get("stock") === "1";
  const q = params.get("q") || "";
  const sort = params.get("sort") || "featured";
  const size = params.get("size") || "";
  const maxPrice = Number(params.get("max") || 300);

  const set = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v === "" || v === false || v == null ? next.delete(k) : next.set(k, v === true ? "1" : v)));
    setParams(next, { replace: true });
    setShown(PAGE);
  };

  const allSizes = useMemo(() => [...new Set(catalog.filter((p) => !p.gift).flatMap((p) => p.sizes))], [catalog]);
  const hasStock = (p, sz) => p.colors.some((c) => (sz ? [sz] : p.sizes).some((s) => (state.stock[stockKey(p.id, c.id, s)] ?? 0) > 0));

  const list = useMemo(() => {
    const term = q.toLowerCase();
    let out = catalog.filter(
      (p) =>
        !p.hidden &&
        (!cat || p.category === cat) &&
        (!type || p.type === type) &&
        (!sale || onSale(p)) &&
        p.price <= maxPrice &&
        (!size || p.sizes.includes(size)) &&
        (!inStock || hasStock(p, size)) &&
        (!term || `${p.name} ${p.type} ${p.description} ${p.colors.map((c) => c.name).join(" ")}`.toLowerCase().includes(term))
    );
    const by = {
      new: (a, b) => a.added - b.added,
      popular: (a, b) => b.reviewCount - a.reviewCount,
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      featured: (a, b) => Number(Boolean(b.bestseller)) - Number(Boolean(a.bestseller)) || a.added - b.added,
    }[sort];
    return [...out].sort(by);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalog, cat, type, sale, maxPrice, size, inStock, q, sort, state.stock]);

  const title = q ? `“${q}”` : sale ? "Sale" : type ? types.find((t) => t.id === type)?.label : cat ? categories.find((c) => c.id === cat)?.label : "Shop all";
  const active = [cat && ["cat", categories.find((c) => c.id === cat)?.label], type && ["type", types.find((t) => t.id === type)?.label], sale && ["sale", "On sale"], size && ["size", `Size ${size}`], inStock && ["stock", "In stock"], maxPrice < 300 && ["max", `Under €${maxPrice}`], q && ["q", `“${q}”`]].filter(Boolean);

  const Filters = (
    <div className="space-y-8">
      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-stone">Category</h3>
        <div className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
          {[["", "All"], ...categories.map((c) => [c.id, c.label])].map(([id, l]) => (
            <button key={id || "all"} type="button" aria-pressed={cat === id} onClick={() => set({ cat: id })} className={`rounded-full px-3 py-1.5 text-sm font-semibold transition lg:px-0 lg:py-0.5 ${cat === id ? "bg-ink text-paper lg:bg-transparent lg:text-ink lg:underline lg:underline-offset-4" : "bg-cloud lg:bg-transparent lg:text-stone hover:text-ink"}`}>{l}</button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-stone">Type</h3>
        <div className="flex flex-wrap gap-2">
          {types.map((t) => (
            <button key={t.id} type="button" aria-pressed={type === t.id} onClick={() => set({ type: type === t.id ? "" : t.id })} className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${type === t.id ? "border-ink bg-ink text-paper" : "border-line hover:border-ink"}`}>{t.label}</button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-stone">Size</h3>
        <div className="grid grid-cols-5 gap-1.5">
          {allSizes.map((s) => (
            <button key={s} type="button" aria-pressed={size === s} onClick={() => set({ size: size === s ? "" : s })} className={`h-10 rounded-lg border text-sm font-semibold transition ${size === s ? "border-ink bg-ink text-paper" : "border-line hover:border-ink"}`}>{s}</button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="mb-3 flex justify-between text-xs font-bold uppercase tracking-[0.2em] text-stone">Max price <span className="text-ink">€{maxPrice}{maxPrice >= 300 ? "+" : ""}</span></h3>
        <input type="range" min="30" max="300" step="10" value={maxPrice} onChange={(e) => set({ max: Number(e.target.value) >= 300 ? "" : e.target.value })} className="w-full accent-[#111111]" aria-label="Maximum price" />
      </div>
      <div className="space-y-3">
        {[["sale", "On sale", sale], ["stock", "In stock only", inStock]].map(([k, l, v]) => (
          <label key={k} className="flex items-center gap-3 text-sm font-semibold">
            <input type="checkbox" checked={v} onChange={(e) => set({ [k]: e.target.checked })} className="h-4 w-4 accent-[#111111]" /> {l}
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-stone">{list.length} {list.length === 1 ? "piece" : "pieces"}</p>
          <h1 className="mt-1 font-display text-5xl font-extrabold tracking-tight sm:text-6xl">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setMobileFilters(true)} className="flex h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold lg:hidden"><SlidersHorizontal size={16} /> Filters {active.length > 0 && `(${active.length})`}</button>
          <select value={sort} onChange={(e) => set({ sort: e.target.value === "featured" ? "" : e.target.value })} aria-label="Sort" className="h-11 rounded-full border border-line bg-white px-4 text-sm font-semibold">
            {sorts.map(([id, l]) => <option key={id} value={id}>{l}</option>)}
          </select>
        </div>
      </div>

      {active.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {active.map(([k, l]) => (
            <button key={k} type="button" onClick={() => set({ [k]: "" })} className="flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-sm font-semibold text-paper">{l} <X size={14} /></button>
          ))}
          <button type="button" onClick={() => setParams({}, { replace: true })} className="text-sm font-semibold underline underline-offset-4">Clear all</button>
        </div>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block lg:sticky lg:top-28 lg:self-start">{Filters}</aside>
        <div>
          {list.length === 0 ? (
            <Empty title="Nothing matches" text="Try removing a filter or searching for something else." action={<Button onClick={() => setParams({}, { replace: true })}>Clear filters</Button>} />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
                {list.slice(0, shown).map((p) => <ProductCard key={p.id} p={p} />)}
              </div>
              {shown < list.length && (
                <div className="mt-12 text-center">
                  <p className="mb-3 text-sm text-stone">Showing {shown} of {list.length}</p>
                  <Button variant="outline" onClick={() => setShown((n) => n + PAGE)}>Load more</Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Drawer open={mobileFilters} onClose={() => setMobileFilters(false)} label="Filters">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-display text-2xl font-bold">Filters</h2>
          <button type="button" onClick={() => setMobileFilters(false)} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-ink/5" aria-label="Close"><X /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{Filters}</div>
        <div className="border-t border-line p-6"><Button className="w-full" onClick={() => setMobileFilters(false)}>Show {list.length} results</Button></div>
      </Drawer>
    </div>
  );
}
