import { Card } from "@/components/ui/card";
import { formatMinorAmount } from "@/components/cart/cart-format";

export function CartSummary({ summary }) {
  if (!summary) {
    return null;
  }

  return (
    <Card shadow className="p-5">
      <h2 className="text-lg font-semibold text-text-primary">Cart summary</h2>
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-text-secondary">Items (quantity)</dt>
          <dd className="font-medium text-text-primary">{summary.itemCount}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-text-secondary">Subtotal</dt>
          <dd className="font-medium text-text-primary">
            {formatMinorAmount(summary.totalMinor)}
          </dd>
        </div>
        {summary.budgetMinor > 0 && (
          <>
            <div className="flex justify-between gap-4">
              <dt className="text-text-secondary">Budget</dt>
              <dd className="font-medium text-text-primary">
                {formatMinorAmount(summary.budgetMinor)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-border pt-3">
              <dt className="text-text-secondary">
                {summary.remainingMinor >= 0 ? "Remaining" : "Over budget"}
              </dt>
              <dd
                className={`font-semibold ${
                  summary.remainingMinor >= 0
                    ? "text-text-primary"
                    : "text-error"
                }`}
              >
                {formatMinorAmount(Math.abs(summary.remainingMinor))}
              </dd>
            </div>
          </>
        )}
      </dl>
      <p className="mt-4 text-xs leading-5 text-text-secondary">
        Amounts are in INR. This subtotal is based on listed item prices; no
        taxes, delivery fees, or purchase totals are provided by the API.
      </p>
    </Card>
  );
}
