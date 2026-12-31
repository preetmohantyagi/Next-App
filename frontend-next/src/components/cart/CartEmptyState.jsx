import Link from "next/link";
import { Search, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CartEmptyState() {
  return (
    <section className="rounded-2xl border border-dashed border-border bg-surface px-6 py-10 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
        <ShoppingCart size={22} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-text-primary">
        Your draft cart is empty
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-secondary">
        Add products from discovery or chat, or use the budget optimizer to
        build a draft from products returned by the backend.
      </p>
      <Button href="/products" variant="outline" className="mt-5">
        <Search size={16} aria-hidden="true" />
        Discover products
      </Button>
    </section>
  );
}
