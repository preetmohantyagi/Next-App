"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";
import { CartCountLink } from "@/components/cart/CartCountLink";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { useAuth } from "@/hooks/useAuth";

const links = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#about", label: "About" },
  { href: "/products", label: "Discover products" },
];

export function Navbar() {
  const { user, isLoading, authError, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    setLogoutError("");
    try {
      await logout();
    } catch {
      setLogoutError("We couldn't log you out. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-surface/95 backdrop-blur">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
          <Link
            href="/"
            aria-label="ShopPilot home"
            className="order-1 inline-flex items-center gap-2.5 rounded-lg text-lg font-semibold tracking-tight text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-white">
              <ShoppingBag size={18} aria-hidden="true" />
            </span>
            ShopPilot
          </Link>

          <nav
            aria-label="Main navigation"
            className="order-3 flex basis-full flex-wrap items-center gap-x-4 gap-y-2 md:order-2 md:basis-auto md:flex-nowrap md:gap-x-6"
          >
            {links.map(({ href, label }) =>
              href.startsWith("/") ? (
                <Link
                  key={href}
                  href={href}
                  className="rounded-md py-1 text-sm font-medium text-text-secondary transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Search className="mr-1 inline" size={14} aria-hidden="true" />
                  {label}
                </Link>
              ) : (
                <a
                  key={href}
                  href={href}
                  className="rounded-md py-1 text-sm font-medium text-text-secondary transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {label}
                </a>
              ),
            )}
            <CartCountLink />
          </nav>

          <div className="order-2 ml-auto flex items-center gap-2 md:order-3">
            {isLoading ? (
              <span
                role="status"
                aria-live="polite"
                className="text-sm text-text-secondary"
              >
                Checking account…
              </span>
            ) : user ? (
              <>
                <span
                  title={user.fullName || user.email}
                  className="max-w-40 truncate text-sm font-medium text-text-primary"
                >
                  {user.fullName || user.email || "Account"}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  loading={isLoggingOut}
                  onClick={handleLogout}
                  className="px-3 sm:px-4"
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  href="/login"
                  variant="ghost"
                  className="px-2 sm:px-3"
                >
                  Login
                </Button>
                <Button href="/register" className="px-3 sm:px-4">
                  Get Started
                </Button>
              </>
            )}
          </div>

          {logoutError && (
            <p
              role="alert"
              aria-live="assertive"
              className="order-4 basis-full text-right text-sm text-error"
            >
              {logoutError}
            </p>
          )}
          {authError && !isLoading && !user && (
            <p
              role="alert"
              className="order-5 basis-full text-right text-sm text-error"
            >
              {authError}
            </p>
          )}
        </div>
      </Container>
    </header>
  );
}
