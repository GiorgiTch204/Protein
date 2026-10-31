"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/store/useToastStore";

const CATEGORIES = [
  "PROTEIN",
  "CREATINE",
  "PRE_WORKOUT",
  "BCAA_EAA",
  "MASS_GAINER",
  "VITAMIN",
  "ACCESSORY",
  "APPAREL",
];

function Field({ label, hint, children }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

const inputClass =
  "h-11 rounded-lg border border-input bg-background px-3.5 text-sm outline-none focus:border-surge focus:ring-2 focus:ring-ring/30";
const textareaClass =
  "rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-surge focus:ring-2 focus:ring-ring/30";

/**
 * Shared form for creating and editing a product's own fields.
 * `product` is undefined for create mode, or an existing product for edit
 * mode. Variant (flavor/size/stock) management is a separate component,
 * `VariantsManager`, shown alongside this one on the edit page — variants
 * belong to an existing product, so they can't be created until the base
 * product itself exists.
 */
export function ProductForm({ product }) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const [form, setForm] = useState({
    title: product?.title ?? "",
    description: product?.description ?? "",
    category: product?.category ?? "PROTEIN",
    basePrice: product?.basePrice ?? "",
    discountPrice: product?.discountPrice ?? "",
    stockCount: product?.stockCount ?? 0,
    lowStockAt: product?.lowStockAt ?? 10,
    imageUrl: product?.images?.[0] ?? "",
    isFeatured: product?.isFeatured ?? false,
    isAvailable: product?.isAvailable ?? true,
    servingSize: product?.servingSize ?? "",
    servingsPerContainer: product?.servingsPerContainer ?? "",
    usageInstructions: product?.usageInstructions ?? "",
    safetyNotes: product?.safetyNotes ?? "",
  });
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      title: form.title,
      description: form.description,
      category: form.category,
      basePrice: parseFloat(form.basePrice),
      discountPrice: form.discountPrice !== "" ? parseFloat(form.discountPrice) : null,
      stockCount: parseInt(form.stockCount, 10) || 0,
      lowStockAt: parseInt(form.lowStockAt, 10) || 0,
      images: form.imageUrl ? [form.imageUrl] : [],
      isFeatured: form.isFeatured,
      isAvailable: form.isAvailable,
      servingSize: form.servingSize || null,
      servingsPerContainer: form.servingsPerContainer !== "" ? parseInt(form.servingsPerContainer, 10) : null,
      usageInstructions: form.usageInstructions || null,
      safetyNotes: form.safetyNotes || null,
    };

    try {
      const res = await fetch(
        isEdit ? `/api/admin/products/${product.id}` : "/api/products",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ? JSON.stringify(data.error) : "Failed to save product");

      toast({ title: isEdit ? "Product updated" : "Product created" });

      if (isEdit) {
        router.refresh();
      } else {
        // New products get variants added on the edit page, not here.
        router.push(`/admin/products/${data.product.id}`);
      }
    } catch (err) {
      toast({ title: "Something went wrong", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field label="Title">
            <input
              required
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              className={inputClass}
              placeholder="Isolate Whey Protein"
            />
          </Field>

          <Field label="Description">
            <textarea
              required
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              rows={4}
              className={textareaClass}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <select
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
                className={inputClass}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c.replace("_", " ")}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Image URL">
              <input
                value={form.imageUrl}
                onChange={(e) => update("imageUrl", e.target.value)}
                className={inputClass}
                placeholder="https://..."
              />
            </Field>

            <Field label="Base Price ($)">
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={form.basePrice}
                onChange={(e) => update("basePrice", e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Discount Price ($, optional)">
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.discountPrice}
                onChange={(e) => update("discountPrice", e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Stock Count" hint="Used directly for products with no variants.">
              <input
                required
                type="number"
                min="0"
                value={form.stockCount}
                onChange={(e) => update("stockCount", e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Low Stock Alert Threshold" hint="Flags on the dashboard at or below this count.">
              <input
                required
                type="number"
                min="0"
                value={form.lowStockAt}
                onChange={(e) => update("lowStockAt", e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Serving Size (optional)">
              <input
                value={form.servingSize}
                onChange={(e) => update("servingSize", e.target.value)}
                className={inputClass}
                placeholder="1 scoop (30g)"
              />
            </Field>

            <Field label="Servings Per Container (optional)">
              <input
                type="number"
                min="0"
                value={form.servingsPerContainer}
                onChange={(e) => update("servingsPerContainer", e.target.value)}
                className={inputClass}
              />
            </Field>
          </div>

          <Field label="Usage Instructions (optional)">
            <textarea
              value={form.usageInstructions}
              onChange={(e) => update("usageInstructions", e.target.value)}
              rows={3}
              className={textareaClass}
            />
          </Field>

          <Field label="Safety Notes (optional)">
            <textarea
              value={form.safetyNotes}
              onChange={(e) => update("safetyNotes", e.target.value)}
              rows={3}
              className={textareaClass}
            />
          </Field>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => update("isFeatured", e.target.checked)}
                className="h-4 w-4 rounded border-input accent-current"
              />
              Featured on home page
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => update("isAvailable", e.target.checked)}
                className="h-4 w-4 rounded border-input accent-current"
              />
              Available for purchase
            </label>
          </div>

          <div className="mt-2 flex gap-3">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push("/admin/products")}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
