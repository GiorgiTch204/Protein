"use client";

import { useMemo, useState } from "react";
import { Minus, Plus, ShieldCheck, Star, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StockBadge } from "@/components/storefront/stock-badge";
import { useCartStore } from "@/store/useCartStore";
import { toast } from "@/store/useToastStore";
import { cn, formatPrice, getDiscountPercent, getEffectivePrice, getStockStatus } from "@/lib/utils";

export function ProductBuyBox({ product }) {
  const variants = product.variants ?? [];

  const flavors = useMemo(() => {
    const seen = new Map();
    for (const v of variants) {
      const key = v.flavor ?? "default";
      if (!seen.has(key)) seen.set(key, v.flavor);
    }
    return [...seen.values()];
  }, [variants]);

  const [selectedFlavor, setSelectedFlavor] = useState(flavors[0] ?? null);

  const sizesForFlavor = useMemo(
    () => variants.filter((v) => (v.flavor ?? null) === (selectedFlavor ?? null)),
    [variants, selectedFlavor]
  );

  const [selectedVariantId, setSelectedVariantId] = useState(sizesForFlavor[0]?.id ?? variants[0]?.id ?? null);

  const selectedVariant = useMemo(
    () => variants.find((v) => v.id === selectedVariantId) ?? null,
    [variants, selectedVariantId]
  );

  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((s) => s.addItem);

  const effectiveStock = selectedVariant ? selectedVariant.stockCount : product.stockCount;
  const stockStatus = getStockStatus(effectiveStock, product.lowStockAt ?? 10);
  const isOutOfStock = stockStatus === "out" || !product.isAvailable;

  const price = getEffectivePrice(product, selectedVariant);
  const discountPercent = getDiscountPercent(product);

  function selectFlavor(flavor) {
    setSelectedFlavor(flavor);
    const match = variants.find((v) => (v.flavor ?? null) === (flavor ?? null));
    if (match) setSelectedVariantId(match.id);
    setQuantity(1);
  }

  function handleAddToCart() {
    if (isOutOfStock) return;
    addItem(product, selectedVariant, quantity);
    toast({
      title: "Added to cart",
      description: `${quantity} × ${product.title}${selectedVariant?.flavor ? ` — ${selectedVariant.flavor}` : ""}`,
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {product.category.replace("_", " ")} · {product.brand}
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold">{product.title}</h1>

        {typeof product.rating === "number" && (
          <div className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <div className="flex items-center text-amber-500">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={cn("h-4 w-4", i < Math.round(product.rating) ? "fill-current" : "fill-none")} />
              ))}
            </div>
            <span>
              {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <span className="font-display text-3xl font-extrabold">{formatPrice(price)}</span>
        {product.discountPrice != null && (
          <>
            <span className="text-lg text-muted-foreground line-through">{formatPrice(product.basePrice)}</span>
            {discountPercent && <Badge variant="surge">Save {discountPercent}%</Badge>}
          </>
        )}
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p>

      {flavors.length > 1 && (
        <div>
          <p className="mb-2 text-sm font-semibold">Flavor</p>
          <div className="flex flex-wrap gap-2">
            {flavors.map((flavor) => (
              <button
                key={flavor ?? "default"}
                onClick={() => selectFlavor(flavor)}
                className={cn(
                  "rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors",
                  selectedFlavor === flavor
                    ? "border-surge bg-surge/10 text-surge-2 dark:text-surge"
                    : "border-border hover:border-foreground/30"
                )}
              >
                {flavor}
              </button>
            ))}
          </div>
        </div>
      )}

      {sizesForFlavor.length > 1 && (
        <div>
          <p className="mb-2 text-sm font-semibold">Size</p>
          <div className="flex flex-wrap gap-2">
            {sizesForFlavor.map((v) => (
              <button
                key={v.id}
                onClick={() => {
                  setSelectedVariantId(v.id);
                  setQuantity(1);
                }}
                className={cn(
                  "rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors",
                  selectedVariantId === v.id
                    ? "border-surge bg-surge/10 text-surge-2 dark:text-surge"
                    : "border-border hover:border-foreground/30"
                )}
              >
                {v.size}
              </button>
            ))}
          </div>
        </div>
      )}

      <StockBadge stockCount={effectiveStock} lowStockAt={product.lowStockAt} className="w-fit" />

      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-lg border border-border">
          <button
            className="flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-foreground"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-10 text-center font-semibold">{quantity}</span>
          <button
            className="flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30"
            onClick={() => setQuantity((q) => Math.min(q + 1, effectiveStock || q + 1))}
            disabled={quantity >= effectiveStock}
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <Button size="lg" className="flex-1" disabled={isOutOfStock} onClick={handleAddToCart}>
          {isOutOfStock ? "Out of Stock" : "Add to Cart"}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-border pt-5 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-surge-2 dark:text-surge" /> Third-party tested
        </div>
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4 text-surge-2 dark:text-surge" /> Free shipping over $150
        </div>
      </div>
    </div>
  );
}
