import { ArrowRight, MessageCircle, ShoppingBag, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

function ShoppingPreview() {
  return (
    <Card
      shadow
      className="relative overflow-hidden border-slate-200/80 bg-white p-5 sm:p-7"
    >
      <div
        aria-hidden="true"
        className="absolute -right-20 -top-24 size-64 rounded-full bg-indigo-100/70 blur-3xl"
      />
      <div className="relative">
        <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-white">
              <Sparkles size={19} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-text-primary">
                ShopPilot assistant
              </p>
              <p className="mt-0.5 text-xs text-text-secondary">
                Illustrative preview
              </p>
            </div>
          </div>
          <Badge variant="neutral">Sample</Badge>
        </div>

        <div className="mt-5 space-y-4">
          <div className="ml-auto max-w-[88%] rounded-2xl rounded-br-md bg-slate-100 px-4 py-3 text-sm leading-6 text-text-primary">
            I need a lightweight bag for weekend trips.
          </div>

          <div className="flex items-start gap-3">
            <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-lg bg-indigo-50 text-primary">
              <MessageCircle size={16} aria-hidden="true" />
            </span>
            <p className="rounded-2xl rounded-tl-md bg-indigo-50/80 px-4 py-3 text-sm leading-6 text-text-primary">
              I can help narrow down the options by size, style, and budget.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-white p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
                Example recommendation
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                <Sparkles size={13} aria-hidden="true" />
                A thoughtful match
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-50 to-violet-100 text-primary">
                <ShoppingBag size={27} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <div>
                <p className="font-semibold text-text-primary">
                  The Weekender Carryall
                </p>
                <p className="mt-1 text-sm text-text-secondary">
                  Lightweight · Room for the essentials
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function HeroSection() {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-background"
    >
      <Container className="grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16 lg:py-24">
        <div className="relative z-10">
          <Badge variant="neutral" className="gap-1.5 bg-indigo-50 text-primary">
            <Sparkles size={14} aria-hidden="true" />
            AI-powered shopping assistant
          </Badge>
          <h1
            id="hero-heading"
            className="mt-6 max-w-xl text-4xl font-semibold leading-[1.08] tracking-tight text-text-primary sm:text-5xl lg:text-6xl"
          >
            Find what fits.
            <span className="mt-1 block text-primary">Skip the endless search.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-text-secondary sm:text-lg sm:leading-8">
            Tell ShopPilot what matters to you. Explore a more considered way
            to compare options, preferences, and budget in one place.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button href="/products">
              Discover products
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
            <Button href="#how-it-works" variant="outline">
              See How It Works
            </Button>
          </div>
          <p className="mt-4 text-xs text-text-secondary">
            Product listings use sample catalog data. Cart approval does not
            place an order.
          </p>
        </div>

        <div id="assistant-preview" className="relative mx-auto w-full max-w-xl">
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-indigo-100/70 via-transparent to-violet-100/70 blur-xl"
          />
          <div className="relative">
            <ShoppingPreview />
            <div className="absolute -bottom-5 -left-4 hidden items-center gap-2 rounded-xl border border-border bg-white px-4 py-3 shadow-lg sm:flex">
              <span className="grid size-8 place-items-center rounded-lg bg-emerald-50 text-success">
                <Sparkles size={16} aria-hidden="true" />
              </span>
              <span className="text-xs font-medium text-text-primary">
                A more thoughtful shortlist
              </span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
