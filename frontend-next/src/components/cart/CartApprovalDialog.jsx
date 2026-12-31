"use client";

import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/ui/button";

export function CartApprovalDialog({
  open,
  isLoading,
  error,
  onCancel,
  onConfirm,
}) {
  const titleId = useId();
  const cancelButtonRef = useRef(null);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    cancelButtonRef.current?.focus();
    function handleKeyDown(event) {
      if (event.key === "Escape" && !isLoading) {
        onCancel();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isLoading, onCancel, open]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl"
      >
        <h2 id={titleId} className="text-lg font-semibold text-text-primary">
          Approve this cart?
        </h2>
        <p className="mt-3 text-sm leading-6 text-text-secondary">
          Approval changes this draft&apos;s status to approved and prevents
          further edits. It is not checkout or a purchase, and no payment will
          be taken.
        </p>
        {error && (
          <p role="alert" className="mt-3 text-sm text-error">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-col-reverse justify-end gap-2 sm:flex-row">
          <Button
            ref={cancelButtonRef}
            type="button"
            variant="outline"
            disabled={isLoading}
            onClick={onCancel}
          >
            Keep as draft
          </Button>
          <Button
            type="button"
            loading={isLoading}
            onClick={onConfirm}
          >
            Approve cart
          </Button>
        </div>
      </section>
    </div>
  );
}
