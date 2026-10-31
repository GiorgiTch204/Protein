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

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "h-11 rounded-lg border border-input bg-background px-3.5 text-sm outline-none focus:border-surge focus:ring-2 focus:ring-ring/30";

/**
 * Shared form for creating and editing products.
 * `product` is undefined for create mode, or an existing product for edit mode.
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
    imageUrl: product?.images?.[0] ?? "",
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
      discountPrice: form.discountPrice ? parseFloat(form.discountPrice) : null,
      stockCount: parseInt(form.stockCount, 10) || 0,
      images: form.imageUrl ? [form.imageUrl] : [],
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
      if (!res.ok) throw new Error();

      toast({ title: isEdit ? "Product updated" : "Product created" });
      router.push("/admin/products");
      router.refresh();
    } catch {
      toast({ title: "Something went wrong", variant: "destructive" });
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
              className="rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-surge focus:ring-2 focus:ring-ring/30"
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
                placeholder="https://…"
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

            <Field label="Stock Count">
              <input
                required
                type="number"
                min="0"
                value={form.stockCount}
                onChange={(e) => update("stockCount", e.target.value)}
                className={inputClass}
              />
            </Field>
          </div>

          <div className="mt-2 flex gap-3">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : isEdit ? "Save Changes" : "Create Product"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
