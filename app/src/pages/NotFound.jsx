import { Button } from "../components/ui";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-start justify-center py-20">
      <p className="font-display text-[10rem] font-extrabold leading-none text-sun">404</p>
      <h1 className="font-display text-5xl font-extrabold tracking-tight">This page is out of stock</h1>
      <p className="mt-3 text-lg text-stone">It might have moved, or it never existed.</p>
      <div className="mt-8 flex gap-3">
        <Button to="/">Home</Button>
        <Button to="/shop" variant="outline">Shop all</Button>
      </div>
    </div>
  );
}
