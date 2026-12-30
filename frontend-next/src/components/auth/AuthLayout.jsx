import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

export function AuthLayout({ children }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10 sm:px-6">
      <div
        aria-hidden="true"
        className="absolute -left-32 -top-32 size-80 rounded-full bg-indigo-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-40 -right-32 size-96 rounded-full bg-violet-100/60 blur-3xl"
      />

      <Container className="relative flex justify-center">
        <div className="w-full max-w-md">
          <div className="mb-7 flex justify-center">
            <Link
              href="/"
              aria-label="ShopPilot home"
              className="inline-flex items-center gap-2.5 rounded-lg text-xl font-semibold tracking-tight text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-primary text-white">
                <ShoppingBag size={19} aria-hidden="true" />
              </span>
              ShopPilot
            </Link>
          </div>

          <Card shadow className="border-slate-200/80 px-6 py-7 sm:px-8 sm:py-8">
            {children}
          </Card>

          <p className="mt-6 text-center text-xs text-text-secondary">
            Thoughtful shopping starts with what matters to you.
          </p>
        </div>
      </Container>
    </main>
  );
}
