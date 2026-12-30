import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

const links = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#about", label: "About" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-surface/95 backdrop-blur">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
          <a
            href="#top"
            aria-label="ShopPilot home"
            className="order-1 inline-flex items-center gap-2.5 rounded-lg text-lg font-semibold tracking-tight text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-white">
              <ShoppingBag size={18} aria-hidden="true" />
            </span>
            ShopPilot
          </a>

          <nav
            aria-label="Main navigation"
            className="order-3 flex basis-full items-center gap-x-6 gap-y-2 md:order-2 md:basis-auto"
          >
            {links.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="rounded-md py-1 text-sm font-medium text-text-secondary transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="order-2 ml-auto flex items-center gap-2 md:order-3">
            <Button
              variant="ghost"
              disabled
              className="px-2 sm:px-3"
              aria-label="Login is not available in this preview"
            >
              Login
            </Button>
            <Button href="#assistant-preview" className="px-3 sm:px-4">
              Get Started
            </Button>
          </div>
        </div>
      </Container>
    </header>
  );
}
