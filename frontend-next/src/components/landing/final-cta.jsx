import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function FinalCTA() {
  return (
    <section
      id="about"
      aria-labelledby="final-cta-heading"
      className="bg-white px-4 py-12 sm:px-6 sm:py-16"
    >
      <Container className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-center sm:px-12 sm:py-16">
        <div
          aria-hidden="true"
          className="absolute -right-16 -top-28 size-72 rounded-full bg-indigo-500/30 blur-3xl"
        />
        <div className="relative mx-auto max-w-2xl">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-white/15 bg-white/10 text-indigo-200">
            <Sparkles size={21} aria-hidden="true" />
          </span>
          <h2
            id="final-cta-heading"
            className="mt-5 text-3xl font-semibold tracking-tight text-white sm:text-4xl"
          >
            Make your next search a smarter one.
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-300">
            Browse the sample catalog, then use chat and a draft cart to
            explore products against your budget.
          </p>
          <Button href="/products" className="mt-7">
            Discover products
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
          <p className="mt-4 text-xs text-slate-400">
            Cart approval changes its status only; it is not a purchase.
          </p>
        </div>
      </Container>
    </section>
  );
}
