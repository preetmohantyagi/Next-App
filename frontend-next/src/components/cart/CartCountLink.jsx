"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import {
  CART_UPDATED_EVENT,
  CartApiError,
  getCartSummary,
} from "@/services/cart-api";

export function CartCountLink({ className = "" }) {
  const router = useRouter();
  const { user, isLoading, refreshUser } = useAuth();
  const [itemCount, setItemCount] = useState(0);
  const [error, setError] = useState("");

  const refreshCount = useCallback(async () => {
    if (!user) {
      setItemCount(0);
      setError("");
      return;
    }

    try {
      const summary = await getCartSummary();
      setItemCount(summary.itemCount);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
      if (requestError instanceof CartApiError && requestError.status === 401) {
        refreshUser({ force: true }).catch(() => {});
        router.replace("/login");
      }
    }
  }, [refreshUser, router, user]);

  useEffect(() => {
    if (isLoading) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      refreshCount();
    }, 0);
    window.addEventListener(CART_UPDATED_EVENT, refreshCount);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(CART_UPDATED_EVENT, refreshCount);
    };
  }, [isLoading, refreshCount]);

  return (
    <Link
      href="/cart"
      aria-label={
        error
          ? "Cart count unavailable; open cart to retry"
          : `Cart${itemCount > 0 ? `, ${itemCount} items` : ""}`
      }
      title={error || undefined}
      className={`relative inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-text-secondary transition-colors hover:bg-slate-100 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${className}`}
    >
      <ShoppingCart size={17} aria-hidden="true" />
      <span>Cart</span>
      {itemCount > 0 && !error && (
        <span
          aria-hidden="true"
          className="grid min-w-5 place-items-center rounded-full bg-primary px-1.5 py-0.5 text-xs font-semibold text-white"
        >
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
      {error && (
        <span
          aria-hidden="true"
          className="grid size-5 place-items-center rounded-full bg-error text-xs font-semibold text-white"
        >
          !
        </span>
      )}
    </Link>
  );
}
