import { Button, Reveal } from "../components/ui";

const steps = [
  ["Design", "Everything starts on paper in our Prishtinë studio, with fabric swatches pinned to the wall for weeks."],
  ["Sample", "We sew two or three samples, wear them for a month and fix what bothers us."],
  ["Make", "Small runs with partners we visit: knitwear in Tetovo, denim and tees in Gjakova, outerwear in Portugal."],
  ["Ship", "Packed by hand in recycled paper. No plastic, no glossy inserts, no waste."],
];

export default function About() {
  return (
    <>
      <section className="container-x grid items-center gap-10 py-12 lg:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-stone">Our story</p>
          <h1 className="mt-3 font-display text-6xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl">Clothes made to be worn, not replaced</h1>
          <p className="mt-6 max-w-lg text-lg text-stone">Mixtas started in 2019 with one denim jacket and a sewing machine in a Prishtinë apartment. Today we're a team of eleven, still making things in small runs, still answering every email ourselves.</p>
          <Button to="/shop" className="mt-8" size="lg">Shop the collection</Button>
        </div>
        <Reveal><img src="./images/stylists.webp" alt="Stylists fitting a dress in the studio" className="aspect-[4/3] w-full rounded-[2rem] object-cover" /></Reveal>
      </section>

      <section id="studio" className="bg-ink py-20 text-paper">
        <div className="container-x">
          <h2 className="font-display text-5xl font-extrabold tracking-tight">How a Mixtas piece is made</h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-4">
            {steps.map(([t, d], n) => (
              <Reveal key={t} delay={n * 0.06}>
                <li className="h-full rounded-3xl border border-paper/10 p-7">
                  <span className="font-display text-5xl font-extrabold text-sun">0{n + 1}</span>
                  <h3 className="mt-4 text-xl font-semibold">{t}</h3>
                  <p className="mt-2 text-paper/65">{d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x grid gap-4 py-16 md:grid-cols-3">
        {["studio-sewing", "studio-team", "packing"].map((img) => (
          <Reveal key={img}><img src={`./images/${img}.webp`} alt="" loading="lazy" className="aspect-[4/5] w-full rounded-3xl object-cover" /></Reveal>
        ))}
      </section>

      <section className="container-x grid gap-6 pb-20 sm:grid-cols-3">
        {[["2019", "Founded in Prishtinë"], ["11", "People in the team"], ["38k", "Pieces worn worldwide"]].map(([n, l]) => (
          <div key={l} className="rounded-3xl bg-sun p-8">
            <p className="font-display text-6xl font-extrabold">{n}</p>
            <p className="mt-2 font-semibold">{l}</p>
          </div>
        ))}
      </section>
    </>
  );
}
