import { ShoppingBag } from "lucide-react";
import { Container } from "@/components/ui/container";

const links = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#about", label: "About" },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-white">
      <Container className="flex flex-col gap-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <a
          href="#top"
          aria-label="ShopPilot home"
          className="inline-flex w-fit items-center gap-2 rounded-md font-semibold tracking-tight text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <ShoppingBag size={18} className="text-primary" aria-hidden="true" />
          ShopPilot
        </a>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2">
          {links.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className="rounded-md text-sm text-text-secondary transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {label}
            </a>
          ))}
        </nav>

        <p className="text-xs text-text-secondary">
          © 2026 ShopPilot. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
