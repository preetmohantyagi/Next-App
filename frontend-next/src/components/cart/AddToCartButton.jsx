"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { addCartItem, CartApiError } from "@/services/cart-api";

export function AddToCartButton({ product }) {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const requestInProgress = useRef(false);
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleAdd() {
    if (requestInProgress.current) {
      return;
    }

    requestInProgress.current = true;
    setIsAdding(true);
    setMessage("");
    setError("");
    try {
      await addCartItem({ productId: product.id, quantity: 1 });
      setMessage(`${product.name} added to cart.`);
    } catch (requestError) {
      setError(requestError.message);
      if (requestError instanceof CartApiError && requestError.status === 401) {
        refreshUser({ force: true }).catch(() => {});
        router.replace("/login");
      }
    } finally {
      requestInProgress.current = false;
      setIsAdding(false);
    }
  }

  return (
    <div className="mt-3">
      <Button
        type="button"
        variant="secondary"
        loading={isAdding}
        onClick={handleAdd}
        className="w-full"
        aria-label={`Add ${product.name} to cart`}
      >
        {!isAdding && <ShoppingCart size={16} aria-hidden="true" />}
        Add to cart
      </Button>
      {message && (
        <p role="status" aria-live="polite" className="mt-2 text-xs text-success">
          <Check size={13} className="mr-1 inline" aria-hidden="true" />
          {message}
        </p>
      )}
      {error && (
        <p role="alert" aria-live="assertive" className="mt-2 text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
