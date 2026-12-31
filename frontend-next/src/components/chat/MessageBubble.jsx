import { useState } from "react";
import { Bot, UserRound } from "lucide-react";
import { ProductDetails } from "@/components/products/ProductDetails";
import { ProductEmptyState } from "@/components/products/ProductEmptyState";
import { ProductGrid } from "@/components/products/ProductGrid";

function formatTime(value) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function formatIntent(intent) {
  return intent
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function MessageBubble({ message }) {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const isUser = message.role === "user";
  const trace = Array.isArray(message.trace) ? message.trace : [];
  const products = Array.isArray(message.products) ? message.products : [];

  return (
    <article
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
      aria-label={isUser ? "Your message" : "ShopPilot response"}
    >
      <span
        aria-hidden="true"
        className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full ${
          isUser
            ? "bg-primary text-white"
            : "border border-border bg-surface text-primary"
        }`}
      >
        {isUser ? <UserRound size={16} /> : <Bot size={16} />}
      </span>
      <div
        className={`min-w-0 max-w-[min(85%,42rem)] ${
          isUser ? "text-right" : "text-left"
        }`}
      >
        <div
          className={`inline-block rounded-2xl px-4 py-3 text-left text-sm leading-6 ${
            isUser
              ? "rounded-tr-md bg-primary text-white"
              : "rounded-tl-md border border-border bg-surface text-text-primary shadow-sm"
          }`}
        >
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        <div
          className={`mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 px-1 text-xs text-text-secondary ${
            isUser ? "justify-end" : "justify-start"
          }`}
        >
          <time dateTime={message.createdAt || undefined}>
            {formatTime(message.createdAt)}
          </time>
          {!isUser && message.intent && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">
              {formatIntent(message.intent)}
            </span>
          )}
          {!isUser && message.requiresClarification && (
            <span className="rounded-full bg-warning/10 px-2 py-0.5 text-warning">
              Needs clarification
            </span>
          )}
        </div>
        {!isUser && trace.length > 0 && (
          <details className="mt-2 px-1 text-xs text-text-secondary">
            <summary className="w-fit cursor-pointer rounded-sm hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              Assistant steps
            </summary>
            <ul className="mt-2 list-inside list-disc space-y-1">
              {trace.map((step, index) => (
                <li key={`${step}-${index}`}>{step}</li>
              ))}
            </ul>
          </details>
        )}
        {!isUser && products.length > 0 && (
          <section aria-label="Product recommendations" className="mt-4">
            <h2 className="mb-3 px-1 text-sm font-semibold text-text-primary">
              Product recommendations
            </h2>
            <ProductGrid
              products={products}
              onViewDetails={setSelectedProduct}
              className="sm:grid-cols-1 lg:grid-cols-1"
            />
          </section>
        )}
        {!isUser && message.showProductEmptyState && (
          <div className="mt-4">
            <ProductEmptyState
              compact
              kind="results"
              title="No product matches yet"
              description="I couldn’t find matching products for this request. Try adjusting your preferences."
            />
          </div>
        )}
        {!isUser && products.length > 0 && (
          <p className="mt-2 px-1 text-xs leading-5 text-text-secondary">
            Recommendations use the current sample product catalog and may not
            be available after reloading this conversation.
          </p>
        )}
        {!isUser && message.intent === "room_visualization" && (
          <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
            Room visualization is not available in this frontend yet.
          </p>
        )}
      </div>
      {selectedProduct && (
        <ProductDetails
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </article>
  );
}
