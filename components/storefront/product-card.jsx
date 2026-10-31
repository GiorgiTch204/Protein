"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Star, Plus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductImage } from "@/components/storefront/product-image";
import { StockBadge } from "@/components/storefront/stock-badge";
import { useCartStore } from "@/store/useCartStore";
import { toast } from "@/store/useToastStore";
import {
  cn,
  formatPrice,
  getDiscountPercent,
  getEffectivePrice,
  getStockStatus,
} from "@/lib/utils";

/**
 * ProductCard — the primary catalog grid unit.
 *
 * Handles: locked aspect-ratio image w/ blur-up, dynamic stock badge,
 * price formatting with strike-through discount, unit size + flavor
 * picker, rating summary, and a one-click add-to-cart button that
 * disables itself (and the whole card's CTA) when out of stock.
 */
export function ProductCard({ product, rating, reviewCount }) {
  const variants = product.variants ?? [];
  const [selectedVariantId, setSelectedVariantId] = useState(
    variants[0]?.id ?? null
  );

  const selectedVariant = useMemo(
    () => variants.find((v) => v.id === selectedVariantId) ?? null,
    [variants, selectedVariantId]
  );

  const addItem = useCartStore((s) => s.addItem);

  const effectiveStock = selectedVariant ? selectedVariant.stockCount : product.stockCount;
  const stockStatus = getStockStatus(effectiveStock, product.lowStockAt ?? 10);
  const isOutOfStock = stockStatus === "out" || !product.isAvailable;

  const price = getEffectivePrice(product, selectedVariant);
  const discountPercent = getDiscountPercent(product);

  // Distinct flavor options across variants (unit size shown alongside).
  const flavors = useMemo(() => {
    const seen = new Map();
    for (const v of variants) {
      if (v.flavor && !seen.has(v.flavor)) seen.set(v.flavor, v);
    }
    return [...seen.values()];
  }, [variants]);

  const [justAdded, setJustAdded] = useState(false);

  function handleAddToCart(e) {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;

    addItem(product, selectedVariant, 1);
    setJustAdded(true);
    toast({
      title: "Added to cart",
      description: `${product.title}${selectedVariant?.flavor ? ` - ${selectedVariant.flavor}` : ""}`,
    });
    setTimeout(() => setJustAdded(false), 1400);
  }

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-glow">
      <Link href={`/products/${product.slug}`} className="relative block">
        <ProductImage
          src={product.images?.[0]}
          alt={product.title}
          className="rounded-t-xl"
        />

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discountPercent && (
            <Badge variant="surge">-{discountPercent}%</Badge>
          )}
          {product.isFeatured && <Badge variant="secondary">Featured</Badge>}
        </div>

        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-[2px]">
            <Badge variant="destructive" className="text-sm">
              Out of Stock
            </Badge>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/products/${product.slug}`} className="min-w-0">
            <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {product.category.replace("_", " ")}
            </p>
            <h3 className="truncate font-display text-[15px] font-semibold leading-snug">
              {product.title}
            </h3>
          </Link>
        </div>

        {typeof rating === "number" && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <div className="flex items-center text-amber-500">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn("h-3.5 w-3.5", i < Math.round(rating) ? "fill-current" : "fill-none")}
                />
              ))}
            </div>
            <span>
              {rating.toFixed(1)} ({reviewCount ?? 0})
            </span>
          </div>
        )}

        {flavors.length > 1 && (
          <div className="flex flex-wrap gap-1.5" onClick={(e) => e.preventDefault()}>
            {flavors.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedVariantId(v.id);
                }}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  selectedVariantId === v.id
                    ? "border-surge bg-surge/10 text-surge-2 dark:text-surge"
                    : "border-border text-muted-foreground hover:border-foreground/30"
                )}
              >
                {v.flavor}
              </button>
            ))}
          </div>
        )}

        {selectedVariant?.size && (
          <p className="text-xs text-muted-foreground">{selectedVariant.size}</p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-lg font-bold">{formatPrice(price)}</span>
            {product.discountPrice != null && (
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(product.basePrice)}
              </span>
            )}
          </div>

          <StockBadge stockCount={effectiveStock} lowStockAt={product.lowStockAt} className="hidden sm:inline-flex" />
        </div>

        <Button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="w-full"
          size="sm"
        >
          {justAdded ? (
            <>
              <Check className="h-4 w-4" /> Added
            </>
          ) : isOutOfStock ? (
            "Out of Stock"
          ) : (
            <>
              <Plus className="h-4 w-4" /> Add to Cart
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
