"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Trash2 } from "lucide-react";
import { BudgetOptimizer } from "@/components/cart/BudgetOptimizer";
import { CartApprovalDialog } from "@/components/cart/CartApprovalDialog";
import { CartCountLink } from "@/components/cart/CartCountLink";
import { CartEmptyState } from "@/components/cart/CartEmptyState";
import { CartItemList } from "@/components/cart/CartItemList";
import { CartSummary } from "@/components/cart/CartSummary";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { useCart } from "@/hooks/useCart";

export function CartWorkspace() {
  const {
    cart,
    summary,
    isLoading,
    hasLoaded,
    isMutating,
    error,
    refresh,
    updateItem,
    removeItem,
    clear,
    optimize,
    approve,
  } = useCart();
  const [isApprovalOpen, setIsApprovalOpen] = useState(false);
  const [optimizationMessage, setOptimizationMessage] = useState("");

  const items = Array.isArray(cart?.items) ? cart.items : [];
  const isApproved = cart?.status === "APPROVED";

  async function handleOptimize(budgetMinor) {
    setOptimizationMessage("");
    const optimizedCart = await optimize({ budgetMinor });
    if (!optimizedCart) {
      return false;
    }

    const itemCount = optimizedCart.items.reduce(
      (total, item) => total + item.quantity,
      0,
    );
    setOptimizationMessage(
      `Optimization applied to your draft. Review ${itemCount} item${itemCount === 1 ? "" : "s"} before approving.`,
    );
    return true;
  }

  async function handleApprove() {
    const approvedCart = await approve();
    if (approvedCart?.status === "APPROVED") {
      setIsApprovalOpen(false);
    }
  }

  async function handleClear() {
    if (!window.confirm("Remove every item from this draft cart?")) {
      return;
    }
    setOptimizationMessage("");
    await clear();
  }

  return (
    <>
      <main className="min-h-screen bg-background py-8 sm:py-12">
        <Container>
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="text-lg font-semibold tracking-tight text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              ShopPilot
            </Link>
            <nav aria-label="ShopPilot navigation" className="flex items-center gap-2">
              <Button href="/products" variant="ghost" className="px-3">
                Products
              </Button>
              <Button href="/chat" variant="ghost" className="px-3">
                Chat
              </Button>
              <CartCountLink />
            </nav>
          </header>

          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-primary">Cart management</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-text-primary sm:text-4xl">
                Your cart
              </h1>
              <p className="mt-3 text-sm leading-6 text-text-secondary">
                Manage a draft cart. Approval only changes its status; it does
                not place an order.
              </p>
            </div>
            <Button href="/products" variant="outline">
              <ArrowLeft size={16} aria-hidden="true" />
              Continue discovering
            </Button>
          </div>

          {error && (
            <div
              role="alert"
              aria-live="assertive"
              className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-error/20 bg-error/5 px-4 py-3"
            >
              <p className="text-sm text-error">{error}</p>
              <Button
                type="button"
                variant="outline"
                onClick={() => refresh()}
                disabled={isLoading || isMutating}
              >
                Retry
              </Button>
            </div>
          )}

          {isLoading ? (
            <p
              role="status"
              aria-live="polite"
              className="py-16 text-center text-sm text-text-secondary"
            >
              Loading your cart…
            </p>
          ) : !hasLoaded ? null : isApproved ? (
            <div className="space-y-5">
              <section
                role="status"
                className="flex items-start gap-3 rounded-xl border border-success/20 bg-success/5 p-4"
              >
                <CheckCircle2
                  size={20}
                  className="mt-0.5 shrink-0 text-success"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-semibold text-text-primary">
                    Cart approved
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-text-secondary">
                    The backend marked this cart APPROVED. This is not a
                    purchase or checkout.
                  </p>
                </div>
              </section>
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(17rem,0.8fr)]">
                <CartItemList
                  items={items}
                  disabled
                  onUpdate={() => {}}
                  onRemove={() => {}}
                />
                <CartSummary summary={summary} />
              </div>
            </div>
          ) : (
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(17rem,0.8fr)]">
              <div className="space-y-5">
                {items.length > 0 ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-lg font-semibold text-text-primary">
                        Draft items
                      </h2>
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={isMutating}
                        onClick={handleClear}
                        className="min-h-9 px-2 text-error hover:bg-error/5 hover:text-error"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                        Clear cart
                      </Button>
                    </div>
                    <CartItemList
                      items={items}
                      disabled={isMutating}
                      onUpdate={updateItem}
                      onRemove={removeItem}
                    />
                  </>
                ) : (
                  <CartEmptyState />
                )}
                <BudgetOptimizer
                  disabled={isMutating}
                  onOptimize={handleOptimize}
                  statusMessage={optimizationMessage}
                />
                {items.length > 0 && (
                  <Button
                    type="button"
                    onClick={() => {
                      setIsApprovalOpen(true);
                    }}
                    disabled={isMutating}
                    className="w-full sm:w-auto"
                  >
                    <CheckCircle2 size={17} aria-hidden="true" />
                    Review and approve
                  </Button>
                )}
              </div>
              <aside className="space-y-4">
                <CartSummary summary={summary} />
              </aside>
            </div>
          )}
        </Container>
      </main>
      <CartApprovalDialog
        open={isApprovalOpen}
        isLoading={isMutating}
        error={error}
        onCancel={() => setIsApprovalOpen(false)}
        onConfirm={handleApprove}
      />
    </>
  );
}
