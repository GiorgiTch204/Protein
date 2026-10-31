"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "@/store/useToastStore";
import { cn } from "@/lib/utils";

const inputClass =
  "h-9 rounded-md border border-input bg-background px-2.5 text-sm outline-none focus:border-surge focus:ring-2 focus:ring-ring/30";

const emptyDraft = { flavor: "", size: "", sku: "", priceOffset: "0", stockCount: "0" };

/**
 * Per-product variant (flavor/size) CRUD — the storefront's flavor picker
 * and per-variant stock badges read straight from these rows, so this is
 * the real "every important info" control surface for a product beyond its
 * base fields (handled by ProductForm above it on the edit page).
 */
export function VariantsManager({ productId, initialVariants }) {
  const [variants, setVariants] = useState(initialVariants);
  const [draft, setDraft] = useState(emptyDraft);
  const [adding, setAdding] = useState(false);

  function updateDraft(field, value) {
    setDraft((d) => ({ ...d, [field]: value }));
  }

  async function handleAdd(e) {
    e.preventDefault();
    setAdding(true);

    try {
      const res = await fetch(`/api/admin/products/${productId}/variants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          flavor: draft.flavor || null,
          size: draft.size,
          sku: draft.sku,
          priceOffset: parseFloat(draft.priceOffset) || 0,
          stockCount: parseInt(draft.stockCount, 10) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add variant");

      setVariants((prev) => [...prev, data.variant]);
      setDraft(emptyDraft);
      toast({ title: "Variant added", description: `${draft.size}${draft.flavor ? ` - ${draft.flavor}` : ""}` });
    } catch (err) {
      toast({ title: "Couldn't add variant", description: err.message, variant: "destructive" });
    } finally {
      setAdding(false);
    }
  }

  async function updateVariant(variant, field, rawValue) {
    const value =
      field === "stockCount"
        ? parseInt(rawValue, 10) || 0
        : field === "priceOffset"
        ? parseFloat(rawValue) || 0
        : field === "isAvailable"
        ? rawValue
        : rawValue;

    const previous = variants;
    setVariants((prev) => prev.map((v) => (v.id === variant.id ? { ...v, [field]: value } : v)));

    try {
      const res = await fetch(`/api/admin/products/${productId}/variants/${variant.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update variant");
      }
    } catch (err) {
      setVariants(previous);
      toast({ title: "Couldn't update variant", description: err.message, variant: "destructive" });
    }
  }

  async function handleDelete(variant) {
    if (!confirm(`Delete variant "${variant.size}${variant.flavor ? ` - ${variant.flavor}` : ""}"?`)) return;

    const previous = variants;
    setVariants((prev) => prev.filter((v) => v.id !== variant.id));

    try {
      const res = await fetch(`/api/admin/products/${productId}/variants/${variant.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete variant");
      toast({ title: "Variant deleted" });
    } catch (err) {
      setVariants(previous);
      toast({ title: "Couldn't delete variant", description: err.message, variant: "destructive" });
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Variants</CardTitle>
        <CardDescription>
          Flavors and sizes shoppers choose between. Each has its own stock count and SKU.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 pt-0">
        {variants.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No variants yet - this product uses its base stock count directly. Add one below if it comes in
            multiple flavors or sizes.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <th className="py-2 pr-3">Flavor</th>
                  <th className="py-2 pr-3">Size</th>
                  <th className="py-2 pr-3">SKU</th>
                  <th className="py-2 pr-3">Price Offset</th>
                  <th className="py-2 pr-3">Stock</th>
                  <th className="py-2 pr-3">Available</th>
                  <th className="py-2"></th>
                </tr>
              </thead>
              <tbody>
                {variants.map((variant) => (
                  <tr key={variant.id} className="border-b border-border last:border-0">
                    <td className="py-2 pr-3">
                      <input
                        defaultValue={variant.flavor ?? ""}
                        placeholder="(none)"
                        onBlur={(e) => {
                          if (e.target.value !== (variant.flavor ?? "")) {
                            updateVariant(variant, "flavor", e.target.value || null);
                          }
                        }}
                        className={cn(inputClass, "w-28")}
                      />
                    </td>
                    <td className="py-2 pr-3">
                      <input
                        defaultValue={variant.size}
                        onBlur={(e) => {
                          if (e.target.value !== variant.size) updateVariant(variant, "size", e.target.value);
                        }}
                        className={cn(inputClass, "w-20")}
                      />
                    </td>
                    <td className="py-2 pr-3">
                      <input
                        defaultValue={variant.sku}
                        onBlur={(e) => {
                          if (e.target.value !== variant.sku) updateVariant(variant, "sku", e.target.value);
                        }}
                        className={cn(inputClass, "w-32")}
                      />
                    </td>
                    <td className="py-2 pr-3">
                      <input
                        type="number"
                        step="0.01"
                        defaultValue={variant.priceOffset}
                        onBlur={(e) => {
                          if (parseFloat(e.target.value) !== variant.priceOffset) {
                            updateVariant(variant, "priceOffset", e.target.value);
                          }
                        }}
                        className={cn(inputClass, "w-24")}
                      />
                    </td>
                    <td className="py-2 pr-3">
                      <input
                        type="number"
                        min="0"
                        defaultValue={variant.stockCount}
                        onBlur={(e) => {
                          if (parseInt(e.target.value, 10) !== variant.stockCount) {
                            updateVariant(variant, "stockCount", e.target.value);
                          }
                        }}
                        className={cn(inputClass, "w-20")}
                      />
                    </td>
                    <td className="py-2 pr-3">
                      <input
                        type="checkbox"
                        checked={variant.isAvailable}
                        onChange={(e) => updateVariant(variant, "isAvailable", e.target.checked)}
                        className="h-4 w-4"
                      />
                    </td>
                    <td className="py-2">
                      <button
                        onClick={() => handleDelete(variant)}
                        className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        aria-label="Delete variant"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <form onSubmit={handleAdd} className="flex flex-wrap items-end gap-2 border-t border-border pt-4">
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            Flavor (optional)
            <input
              value={draft.flavor}
              onChange={(e) => updateDraft("flavor", e.target.value)}
              className={cn(inputClass, "w-28")}
              placeholder="Vanilla"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            Size
            <input
              required
              value={draft.size}
              onChange={(e) => updateDraft("size", e.target.value)}
              className={cn(inputClass, "w-20")}
              placeholder="2kg"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            SKU
            <input
              required
              value={draft.sku}
              onChange={(e) => updateDraft("sku", e.target.value)}
              className={cn(inputClass, "w-32")}
              placeholder="WPI-VAN-2KG"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            Price Offset
            <input
              type="number"
              step="0.01"
              value={draft.priceOffset}
              onChange={(e) => updateDraft("priceOffset", e.target.value)}
              className={cn(inputClass, "w-24")}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
            Stock
            <input
              type="number"
              min="0"
              value={draft.stockCount}
              onChange={(e) => updateDraft("stockCount", e.target.value)}
              className={cn(inputClass, "w-20")}
            />
          </label>
          <Button type="submit" size="sm" disabled={adding}>
            <Plus className="h-4 w-4" /> {adding ? "Adding..." : "Add Variant"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
