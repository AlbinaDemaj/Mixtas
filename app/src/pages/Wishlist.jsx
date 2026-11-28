import { Heart } from "lucide-react";
import { Button, Empty } from "../components/ui";
import { ProductCard } from "../components/Shop";
import { useStore } from "../store/store";

export default function Wishlist() {
  const { state, catalog } = useStore();
  const items = state.wishlist.map((id) => catalog.find((p) => p.id === id)).filter((p) => p && !p.hidden);
  return (
    <div className="container-x py-10">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-stone">{items.length} saved</p>
      <h1 className="mt-1 font-display text-5xl font-extrabold tracking-tight">Wishlist</h1>
      <div className="mt-10">
        {items.length === 0 ? (
          <Empty icon={Heart} title="Nothing saved yet" text="Tap the heart on any piece to keep it here." action={<Button to="/shop">Browse the shop</Button>} />
        ) : (
          <>
            <p className="mb-6 text-stone">Hover a piece and pick a size to add it straight to your bag.</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          </>
        )}
      </div>
    </div>
  );
}
