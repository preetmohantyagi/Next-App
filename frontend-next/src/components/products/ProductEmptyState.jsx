import { Search, ShoppingBag } from "lucide-react";

export function ProductEmptyState({
  title,
  description,
  kind = "empty",
  action,
  compact = false,
}) {
  const Icon = kind === "results" ? Search : ShoppingBag;

  return (
    <section
      role={kind === "error" ? "alert" : undefined}
      className={`rounded-2xl border border-dashed border-border bg-surface text-center ${
        compact ? "px-4 py-6" : "px-6 py-12"
      }`}
    >
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Icon size={22} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-text-primary">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-text-secondary">
        {description}
      </p>
      {action}
    </section>
  );
}
