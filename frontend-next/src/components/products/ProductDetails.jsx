"use client";

import { useEffect, useId, useRef } from "react";
import { ImageOff, X } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ProductPrice } from "@/components/products/ProductPrice";
import { productImageUrl } from "@/components/products/product-image";

export function ProductDetails({ product, onClose }) {
  const closeButtonRef = useRef(null);
  const titleId = useId();
  const imageUrl = productImageUrl(product?.image);

  useEffect(() => {
    closeButtonRef.current?.focus();
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!product) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-surface shadow-xl"
      >
        <header className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-7">
          <h2
            id={titleId}
            className="text-lg font-semibold text-text-primary"
          >
            Product details
          </h2>
          <Button
            ref={closeButtonRef}
            type="button"
            variant="ghost"
            aria-label="Close product details"
            onClick={onClose}
            className="size-9 min-h-9 px-0 py-0"
          >
            <X size={19} aria-hidden="true" />
          </Button>
        </header>
        <div className="grid gap-6 p-5 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:p-7">
          <div className="relative grid min-h-56 place-items-center overflow-hidden rounded-xl bg-slate-50">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 100vw, 40vw"
                unoptimized
                className="object-contain p-5"
              />
            ) : (
              <ImageOff
                size={30}
                aria-label="No product image available"
                role="img"
                className="text-text-secondary"
              />
            )}
          </div>
          <div>
            <h3 className="text-xl font-semibold text-text-primary">
              {product.name}
            </h3>
            <ProductPrice product={product} className="mt-2 text-lg" />
            <dl className="mt-5 space-y-3 text-sm">
              {typeof product.category === "string" && product.category && (
                <div>
                  <dt className="font-medium text-text-secondary">Category</dt>
                  <dd className="mt-0.5 text-text-primary">{product.category}</dd>
                </div>
              )}
              {typeof product.retailer === "string" && product.retailer && (
                <div>
                  <dt className="font-medium text-text-secondary">Retailer</dt>
                  <dd className="mt-0.5 text-text-primary">{product.retailer}</dd>
                </div>
              )}
            </dl>
            {typeof product.description === "string" && product.description && (
              <p className="mt-5 whitespace-pre-wrap text-sm leading-6 text-text-secondary">
                {product.description}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
