"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  addCartItem,
  approveCart,
  clearCart,
  getCart,
  getCartSummary,
  optimizeCart,
  removeCartItem,
  updateCartItem,
} from "@/services/cart-api";
import { useAuth } from "@/hooks/useAuth";

export function useCart() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [cart, setCart] = useState(null);
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState("");
  const mutationInProgress = useRef(false);

  const handleUnauthorized = useCallback(
    (requestError) => {
      if (requestError?.status === 401) {
        refreshUser({ force: true }).catch(() => {});
        router.replace("/login");
      }
    },
    [refreshUser, router],
  );

  const refresh = useCallback(
    async ({ quiet = false } = {}) => {
      if (!quiet) {
        setIsLoading(true);
        setError("");
      }

      try {
        const [nextCart, nextSummary] = await Promise.all([
          getCart(),
          getCartSummary(),
        ]);
        setCart(nextCart);
        setSummary(nextSummary);
        setHasLoaded(true);
        return true;
      } catch (requestError) {
        setError(requestError.message);
        handleUnauthorized(requestError);
        return false;
      } finally {
        if (!quiet) {
          setIsLoading(false);
        }
      }
    },
    [handleUnauthorized],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      refresh();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  const mutate = useCallback(
    async (operation) => {
      if (mutationInProgress.current) {
        return null;
      }

      mutationInProgress.current = true;
      setIsMutating(true);
      setError("");
      try {
        const updatedCart = await operation();
        setCart(updatedCart);
        if (updatedCart.status !== "APPROVED") {
          await refresh({ quiet: true });
        }
        return updatedCart;
      } catch (requestError) {
        setError(requestError.message);
        handleUnauthorized(requestError);
        return null;
      } finally {
        mutationInProgress.current = false;
        setIsMutating(false);
      }
    },
    [handleUnauthorized, refresh],
  );

  return {
    cart,
    summary,
    isLoading,
    hasLoaded,
    isMutating,
    error,
    refresh,
    addItem: (productId) => mutate(() => addCartItem({ productId, quantity: 1 })),
    updateItem: (productId, quantity) =>
      mutate(() => updateCartItem(productId, quantity)),
    removeItem: (productId) => mutate(() => removeCartItem(productId)),
    clear: () => mutate(clearCart),
    optimize: (request) => mutate(() => optimizeCart(request)),
    approve: () => mutate(approveCart),
  };
}
