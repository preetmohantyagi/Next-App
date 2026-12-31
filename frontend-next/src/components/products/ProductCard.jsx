import Image from "next/image";
import { ImageOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProductPrice } from "@/components/products/ProductPrice";
import { productImageUrl } from "@/components/products/product-image";
import { AddToCartButton } from "@/components/cart/AddToCartButton";

export function ProductCard({ product, onViewDetails }) {
  const imageUrl = productImageUrl(product.image);

  return (
    <Card
      shadow
      className="flex h-full flex-col overflow-hidden p-0"
      aria-label={product.name}
    >
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-slate-50">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized
            className="object-contain p-5"
          />
        ) : (
          <span
            aria-label="No product image available"
            role="img"
            className="grid size-14 place-items-center rounded-2xl bg-white text-text-secondary shadow-sm"
          >
            <ImageOff size={23} aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-2">
          {typeof product.category === "string" && product.category && (
            <Badge>{product.category}</Badge>
          )}
          {typeof product.retailer === "string" && product.retailer && (
            <Badge variant="neutral">{product.retailer}</Badge>
          )}
        </div>
        <h3 className="mt-3 line-clamp-2 text-base font-semibold text-text-primary">
          {product.name}
        </h3>
        {typeof product.description === "string" && product.description && (
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-text-secondary">
            {product.description}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <ProductPrice product={product} />
          <Button
            type="button"
            variant="outline"
            onClick={() => onViewDetails(product)}
            aria-label={`View details for ${product.name}`}
          >
            Details
          </Button>
        </div>
        <AddToCartButton product={product} />
      </div>
    </Card>
  );
}
