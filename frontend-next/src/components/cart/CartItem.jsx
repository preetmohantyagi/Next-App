import Image from "next/image";
import { ImageOff, Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { productImageUrl } from "@/components/products/product-image";
import { formatMinorAmount } from "@/components/cart/cart-format";

export function CartItem({ item, disabled, onUpdate, onRemove }) {
  const imageUrl = productImageUrl(item.image);
  const lineTotal = item.priceMinor * item.quantity;

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative grid aspect-square w-full max-w-28 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-50">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={item.name}
              fill
              sizes="112px"
              unoptimized
              className="object-contain p-3"
            />
          ) : (
            <ImageOff
              size={22}
              role="img"
              aria-label="No product image available"
              className="text-text-secondary"
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-text-primary">{item.name}</h3>
              {typeof item.retailer === "string" && item.retailer && (
                <p className="mt-1 text-sm text-text-secondary">{item.retailer}</p>
              )}
            </div>
            <p className="font-semibold text-text-primary">
              {formatMinorAmount(item.priceMinor)}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="mr-1 text-sm text-text-secondary">Quantity</span>
              <Button
                type="button"
                variant="outline"
                aria-label={`Decrease ${item.name} quantity`}
                disabled={disabled || item.quantity <= 1}
                onClick={() => onUpdate(item.productId, item.quantity - 1)}
                className="size-9 min-h-9 px-0 py-0"
              >
                <Minus size={15} aria-hidden="true" />
              </Button>
              <span
                aria-label={`Quantity ${item.quantity}`}
                className="min-w-7 text-center text-sm font-medium text-text-primary"
              >
                {item.quantity}
              </span>
              <Button
                type="button"
                variant="outline"
                aria-label={`Increase ${item.name} quantity`}
                disabled={disabled || item.quantity >= 10}
                onClick={() => onUpdate(item.productId, item.quantity + 1)}
                className="size-9 min-h-9 px-0 py-0"
              >
                <Plus size={15} aria-hidden="true" />
              </Button>
              <span className="ml-1 text-xs text-text-secondary">
                Line total: {formatMinorAmount(lineTotal)}
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              aria-label={`Remove ${item.name}`}
              disabled={disabled}
              onClick={() => onRemove(item.productId)}
              className="min-h-9 px-2 text-error hover:bg-error/5 hover:text-error"
            >
              <Trash2 size={16} aria-hidden="true" />
              Remove
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
