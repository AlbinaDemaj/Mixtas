import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Leaf, Scissors, Recycle } from "lucide-react";
import { Button, Reveal } from "../components/ui";
import { ProductCard } from "../components/Shop";
import { useStore } from "../store/store";
import { categories } from "../data/catalog";

const slides = [
  { image: "./images/hero-outerwear.webp", kicker: "Winter 26", title: "Built for the cold", text: "Down puffers and technical parkas, made to last more than one season.", to: "/shop?type=outerwear", cta: "Shop outerwear", pos: "object-[70%_30%]" },
  { image: "./images/hero-summer.webp", kicker: "Linen & florals", title: "Dresses that move", text: "Breathable fabrics and easy shapes for long, warm days.", to: "/shop?type=dresses", cta: "Shop dresses", pos: "object-[50%_40%]" },
  { image: "./images/hero-denim.webp", kicker: "Forever pieces", title: "Denim, worn in", text: "Organic cotton, hand-finished washes and fits you'll keep for years.", to: "/shop?type=denim", cta: "Shop denim", pos: "object-[50%_30%]" },
];

/* Live countdown to the end of the day for the sale banner. */
function useCountdown() {
  const end = () => {
    const d = new Date();
    d.setHours(23, 59, 59, 999);
    return d;
  };
  const calc = () => Math.max(0, end() - Date.now());
  const [ms, setMs] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setMs(calc()), 1000);
    return () => clearInterval(id);
  }, []);
  const s = Math.floor(ms / 1000);
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0"));
}

function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % slides.length), 6000);
    return () => clearInterval(id);
  }, []);
  const s = slides[i];
  return (
    <section className="container-x pt-4">
      <div className="relative h-[78svh] min-h-[520px] overflow-hidden rounded-[2rem] bg-ink text-paper">
        <AnimatePresence mode="sync">
          <motion.img key={s.image} src={s.image} alt="" className={`absolute inset-0 h-full w-full object-cover ${s.pos}`} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ opacity: { duration: 1 }, scale: { duration: 6.5 } }} />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-r from-ink/75 via-ink/30 to-transparent" />
        <div className="relative flex h-full flex-col justify-end p-6 sm:p-12">
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.6 }} className="max-w-2xl">
              <span className="rounded-full bg-sun px-3 py-1 text-xs font-bold uppercase tracking-widest text-ink">{s.kicker}</span>
              <h1 className="mt-5 font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">{s.title}</h1>
              <p className="mt-4 max-w-md text-lg text-paper/85">{s.text}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button to={s.to} variant="accent" size="lg">{s.cta} <ArrowRight size={18} /></Button>
                <Button to="/shop" variant="ghostLight" size="lg">Shop all</Button>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="mt-10 flex gap-2">
            {slides.map((_, n) => (
              <button key={n} type="button" onClick={() => setI(n)} aria-label={`Slide ${n + 1}`} className="h-1 w-12 overflow-hidden rounded-full bg-paper/25">
                {n === i && <motion.span key={i} className="block h-full bg-sun" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 6, ease: "linear" }} />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Categories() {
  return (
    <section className="container-x grid gap-4 py-16 sm:grid-cols-3">
      {categories.map((c, n) => (
        <Reveal key={c.id} delay={n * 0.06}>
          <Link to={`/shop?cat=${c.id}`} className="group relative block aspect-[4/5] overflow-hidden rounded-3xl sm:aspect-[3/4]">
            <img src={c.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
            <div className="absolute inset-x-6 bottom-6 flex items-end justify-between text-paper">
              <h2 className="font-display text-4xl font-extrabold">{c.label}</h2>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-paper text-ink transition group-hover:rotate-45 group-hover:bg-sun"><ArrowUpRight /></span>
            </div>
          </Link>
        </Reveal>
      ))}
    </section>
  );
}

function Row({ title, kicker, list, to }) {
  return (
    <section className="container-x py-12">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-stone">{kicker}</p>
          <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h2>
        </div>
        <Link to={to} className="flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline">View all <ArrowRight size={16} /></Link>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
        {list.map((p, n) => <Reveal key={p.id} delay={(n % 4) * 0.05}><ProductCard p={p} /></Reveal>)}
      </div>
    </section>
  );
}

function SaleBanner() {
  const [h, m, s] = useCountdown();
  return (
    <section className="container-x py-12">
      <div className="grid overflow-hidden rounded-[2rem] bg-sun md:grid-cols-2">
        <div className="flex flex-col justify-center p-8 sm:p-14">
          <p className="text-xs font-bold uppercase tracking-[0.25em]">Today only</p>
          <h2 className="mt-3 font-display text-5xl font-extrabold leading-none tracking-tight sm:text-7xl">Up to 30% off selected styles</h2>
          <div className="mt-8 flex gap-3" aria-label={`Ends in ${h} hours ${m} minutes`}>
            {[[h, "hrs"], [m, "min"], [s, "sec"]].map(([v, l]) => (
              <div key={l} className="w-20 rounded-2xl bg-ink py-3 text-center text-paper">
                <p className="font-display text-3xl font-bold tabular-nums">{v}</p>
                <p className="text-[11px] uppercase tracking-wider text-paper/60">{l}</p>
              </div>
            ))}
          </div>
          <Button to="/shop?sale=1" className="mt-8 w-fit" size="lg">Shop the sale <ArrowRight size={18} /></Button>
        </div>
        <img src="./images/sale.webp" alt="" loading="lazy" className="h-full min-h-[320px] w-full object-cover" />
      </div>
    </section>
  );
}

function Values() {
  const items = [
    { icon: Scissors, title: "Small runs", text: "We make 200 to 500 of each piece, so nothing ends up in landfill." },
    { icon: Leaf, title: "Better fibres", text: "Organic cotton, linen, RDS down and recycled nylon wherever we can." },
    { icon: Recycle, title: "Repairs for life", text: "Broken zip or a hole in a seam? Send it back and we'll fix it free." },
  ];
  return (
    <section className="container-x py-16">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <img src="./images/studio-team.webp" alt="The Mixtas studio team at work" loading="lazy" className="aspect-[4/3] w-full rounded-[2rem] object-cover" />
        </Reveal>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-stone">Why Mixtas</p>
          <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Fewer, better pieces</h2>
          <div className="mt-8 space-y-6">
            {items.map((it) => (
              <div key={it.title} className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-sun"><it.icon size={20} /></span>
                <div><h3 className="font-semibold">{it.title}</h3><p className="text-stone">{it.text}</p></div>
              </div>
            ))}
          </div>
          <Button to="/about" variant="outline" className="mt-8">Our story</Button>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { catalog, state } = useStore();
  const visible = catalog.filter((p) => !p.hidden && !p.gift);
  const newIn = [...visible].sort((a, b) => a.added - b.added).slice(0, 4);
  const best = visible.filter((p) => p.bestseller).slice(0, 4);
  const recent = state.recent.map((id) => catalog.find((p) => p.id === id)).filter((p) => p && !p.hidden).slice(0, 4);
  return (
    <>
      <Hero />
      <Categories />
      <Row kicker="Just landed" title="New in" list={newIn} to="/shop?sort=new" />
      <SaleBanner />
      <Row kicker="Customer favourites" title="Best sellers" list={best} to="/shop?sort=popular" />
      <Values />
      {recent.length > 0 && <Row kicker="Pick up where you left off" title="Recently viewed" list={recent} to="/shop" />}
    </>
  );
}
