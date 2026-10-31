"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";
import { ReviewForm } from "@/components/storefront/review-form";

function initialsFor(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function ProductTabs({ product, reviewEligibility }) {
  const hasFacts = product.servingSize || product.macros || product.activeIngredients;

  return (
    <div className="mt-14">
      <TabsPrimitive.Root defaultValue={hasFacts ? "facts" : "usage"}>
        <TabsPrimitive.List className="flex gap-1 overflow-x-auto border-b border-border">
          {hasFacts && <TabTrigger value="facts">Supplement Facts</TabTrigger>}
          <TabTrigger value="usage">Usage Instructions</TabTrigger>
          <TabTrigger value="safety">Safety Guidelines</TabTrigger>
          <TabTrigger value="reviews">Reviews ({product.reviewCount ?? 0})</TabTrigger>
        </TabsPrimitive.List>

        {hasFacts && (
          <TabsPrimitive.Content value="facts" className="py-6">
            <SupplementFactsPanel product={product} />
          </TabsPrimitive.Content>
        )}

        <TabsPrimitive.Content value="usage" className="max-w-2xl py-6 text-sm leading-relaxed text-muted-foreground">
          {product.usageInstructions || "No specific usage instructions provided for this product."}
        </TabsPrimitive.Content>

        <TabsPrimitive.Content value="safety" className="max-w-2xl py-6 text-sm leading-relaxed text-muted-foreground">
          {product.safetyNotes || "Consult a healthcare professional before beginning any new supplement regimen."}
        </TabsPrimitive.Content>

        <TabsPrimitive.Content value="reviews" className="max-w-2xl py-6">
          <div className="flex flex-col gap-6">
            <ReviewForm
              productId={product.id}
              hasPurchased={reviewEligibility?.hasPurchased ?? false}
              existingReview={reviewEligibility?.existingReview ?? null}
            />
            <ReviewsList reviews={product.reviews} />
          </div>
        </TabsPrimitive.Content>
      </TabsPrimitive.Root>
    </div>
  );
}

function TabTrigger({ value, children }) {
  return (
    <TabsPrimitive.Trigger
      value={value}
      className={cn(
        "shrink-0 border-b-2 border-transparent px-4 py-3 text-sm font-semibold text-muted-foreground transition-colors",
        "data-[state=active]:border-surge data-[state=active]:text-foreground",
        "hover:text-foreground"
      )}
    >
      {children}
    </TabsPrimitive.Trigger>
  );
}

function SupplementFactsPanel({ product }) {
  const ingredients = Array.isArray(product.activeIngredients) ? product.activeIngredients : [];
  const macros = product.macros ?? {};

  return (
    <div className="max-w-md rounded-xl border-2 border-foreground/80 p-4">
      <h3 className="border-b-4 border-foreground pb-1 font-display text-xl font-extrabold">
        Supplement Facts
      </h3>
      <div className="flex justify-between border-b border-foreground/30 py-1.5 text-sm">
        <span>Serving Size</span>
        <span className="font-semibold">{product.servingSize ?? "-"}</span>
      </div>
      <div className="flex justify-between border-b-4 border-foreground py-1.5 text-sm">
        <span>Servings Per Container</span>
        <span className="font-semibold">{product.servingsPerContainer ?? "-"}</span>
      </div>

      <div className="py-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
        Amount Per Serving
      </div>

      {[
        ["Calories", macros.calories, ""],
        ["Protein", macros.proteinG, "g"],
        ["Total Carbohydrate", macros.carbsG, "g"],
        ["Total Fat", macros.fatG, "g"],
      ].map(([label, value, unit]) =>
        value != null ? (
          <div key={label} className="flex justify-between border-b border-foreground/20 py-1.5 text-sm">
            <span>{label}</span>
            <span className="font-semibold">
              {value}
              {unit}
            </span>
          </div>
        ) : null
      )}

      {ingredients.length > 0 && (
        <>
          <div className="pt-3 pb-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Active Ingredients
          </div>
          {ingredients.map((ing) => (
            <div key={ing.name} className="flex justify-between border-b border-foreground/20 py-1.5 text-sm">
              <span>{ing.name}</span>
              <span className="font-semibold">{ing.amountMg} mg</span>
            </div>
          ))}
        </>
      )}

      <p className="pt-3 text-[11px] text-muted-foreground">
        * Daily Value not established.
      </p>
    </div>
  );
}

function ReviewsList({ reviews = [] }) {
  if (reviews.length === 0) {
    return <p className="text-sm text-muted-foreground">No reviews yet. Be the first to leave one.</p>;
  }
  return (
    <ul className="flex flex-col gap-5">
      {reviews.map((r) => (
        <li key={r.id} className="flex gap-3 border-b border-border pb-4 last:border-0">
          {r.user?.image ? (
            <img
              src={r.user.image}
              alt={r.user?.name ?? "Reviewer"}
              className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surge-gradient text-xs font-bold text-surge-foreground">
              {initialsFor(r.user?.name)}
            </div>
          )}
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">{r.user?.name ?? "Verified Buyer"}</span>
              <span className="text-xs text-amber-500">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
              {r.verifiedPurchase && (
                <span className="rounded-full bg-success/15 px-2 py-0.5 font-medium text-success">
                  Verified Purchase
                </span>
              )}
              <span>{new Date(r.createdAt).toLocaleDateString()}</span>
            </div>
            {r.title && <p className="mt-1.5 text-sm font-medium">{r.title}</p>}
            {r.body && <p className="mt-1 text-sm text-muted-foreground">{r.body}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
