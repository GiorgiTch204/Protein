"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, Pencil, Search, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/store/useToastStore";
import { cn, formatPrice, getStockStatus } from "@/lib/utils";

/**
 * Admin product management table.
 * - Quick inline toggle for `isAvailable` (In Stock / Out of Stock).
 * - Low-stock visual alert when stockCount <= lowStockAt.
 * - Client-side search/filter over the server-fetched initial list.
 * - Delete with confirmation, optimistic row removal.
 */
export function ProductsTable({ initialProducts }) {
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState(null);

  const filtered = useMemo(() => {
    if (!query.trim()) return products;
    const q = query.toLowerCase();
    return products.filter(
      (p) => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }, [products, query]);

  async function toggleAvailability(product) {
    setPendingId(product.id);
    const nextValue = !product.isAvailable;

    // Optimistic update
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, isAvailable: nextValue } : p))
    );

    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: nextValue }),
      });
      if (!res.ok) throw new Error();
      toast({
        title: nextValue ? "Marked in stock" : "Marked out of stock",
        description: product.title,
      });
    } catch {
      // Revert on failure
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, isAvailable: product.isAvailable } : p))
      );
      toast({ title: "Failed to update", variant: "destructive" });
    } finally {
      setPendingId(null);
    }
  }

  function handleDelete(product) {
    if (!confirm(`Delete "${product.title}"? This cannot be undone.`)) return;

    const previous = products;
    setProducts((prev) => prev.filter((p) => p.id !== product.id));

    startTransition(async () => {
      try {
        const res = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
        if (!res.ok) throw new Error();
        toast({ title: "Product deleted", description: product.title });
      } catch {
        setProducts(previous);
        toast({ title: "Failed to delete product", variant: "destructive" });
      }
    });
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex items-center gap-2 border-b border-border p-4">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products…"
          className="h-9 w-full max-w-xs bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => {
              const stockStatus = getStockStatus(product.stockCount, product.lowStockAt);
              return (
                <tr key={product.id} className="border-b border-border last:border-0 hover:bg-accent/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {product.images?.[0] && (
                          <Image src={product.images[0]} alt="" fill sizes="44px" className="object-cover" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{product.title}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {product.variants?.length ?? 0} variant{product.variants?.length === 1 ? "" : "s"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{product.category.replace("_", " ")}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {formatPrice(product.discountPrice ?? product.basePrice)}
                      </span>
                      {product.discountPrice != null && (
                        <span className="text-xs text-muted-foreground line-through">
                          {formatPrice(product.basePrice)}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {stockStatus === "low" && <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />}
                      <span
                        className={cn(
                          "font-medium",
                          stockStatus === "out" && "text-destructive",
                          stockStatus === "low" && "text-amber-600 dark:text-amber-400"
                        )}
                      >
                        {product.stockCount}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleAvailability(product)}
                      disabled={pendingId === product.id}
                      className={cn(
                        "inline-flex items-center rounded-full px-0.5 py-0.5 transition-colors disabled:opacity-50",
                        product.isAvailable ? "bg-success/20" : "bg-destructive/20"
                      )}
                      aria-label="Toggle availability"
                    >
                      <span
                        className={cn(
                          "flex h-6 w-12 items-center rounded-full px-1 transition-colors",
                          product.isAvailable ? "bg-success justify-end" : "bg-destructive justify-start"
                        )}
                      >
                        <span className="h-4.5 w-4.5 h-[18px] w-[18px] rounded-full bg-white shadow" />
                      </span>
                    </button>
                    <div className="mt-1">
                      <Badge variant={product.isAvailable ? "success" : "destructive"}>
                        {product.isAvailable ? "In Stock" : "Out of Stock"}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                        aria-label="Edit product"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(product)}
                        disabled={isPending}
                        className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        aria-label="Delete product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                  No products match "{query}".
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
