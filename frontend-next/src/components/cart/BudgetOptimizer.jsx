"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { parseBudgetMinor } from "@/components/cart/cart-format";

export function BudgetOptimizer({
  disabled,
  onOptimize,
  statusMessage,
}) {
  const [budget, setBudget] = useState("");
  const [validationError, setValidationError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const budgetMinor = parseBudgetMinor(budget);
    if (budgetMinor === null) {
      setValidationError("Enter a positive INR amount with up to two decimals.");
      return;
    }

    setValidationError("");
    setIsSubmitting(true);
    try {
      await onOptimize(budgetMinor);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <Sparkles size={17} aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-semibold text-text-primary">Optimize by budget</h2>
          <p className="mt-1 text-sm leading-6 text-text-secondary">
            Enter a budget in INR. The request sends the amount in paise as
            <code className="mx-1 rounded bg-slate-100 px-1 py-0.5 text-xs">
              budgetMinor
            </code>
            (100 paise per rupee).
          </p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="mt-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Input
            label="Budget (INR)"
            type="text"
            inputMode="decimal"
            placeholder="e.g. 10000.00"
            value={budget}
            maxLength={14}
            onChange={(event) => {
              setBudget(event.target.value);
              setValidationError("");
            }}
            error={validationError}
            disabled={disabled || isSubmitting}
          />
          <Button
            type="submit"
            loading={isSubmitting}
            disabled={disabled || isSubmitting}
            className="shrink-0 sm:min-w-40"
          >
            {!isSubmitting && <Sparkles size={16} aria-hidden="true" />}
            Optimize draft
          </Button>
        </div>
      </form>
      <p className="mt-3 text-xs leading-5 text-text-secondary">
        Optimization immediately replaces the current draft&apos;s products and
        quantities with the backend result. Review the updated cart before
        approving; optimization does not purchase anything. The optimizer uses
        the current sample product catalog.
      </p>
      {statusMessage && (
        <p role="status" aria-live="polite" className="mt-3 text-sm text-success">
          {statusMessage}
        </p>
      )}
    </Card>
  );
}
