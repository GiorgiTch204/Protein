"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { label: "All Products", value: null },
  { label: "Protein", value: "PROTEIN" },
  { label: "Creatine", value: "CREATINE" },
  { label: "Pre-Workout", value: "PRE_WORKOUT" },
  { label: "BCAA / EAA", value: "BCAA_EAA" },
  { label: "Mass Gainers", value: "MASS_GAINER" },
  { label: "Vitamins", value: "VITAMIN" },
  { label: "Accessories", value: "ACCESSORY" },
  { label: "Apparel", value: "APPAREL" },
];

export function CategoryFilters() {
  const searchParams = useSearchParams();
  const active = searchParams.get("category");

  return (
    <aside className="lg:sticky lg:top-20 lg:self-start">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Category
      </h3>
      <nav className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
        {CATEGORIES.map((c) => {
          const href = c.value ? `/products?category=${c.value}` : "/products";
          const isActive = active === c.value;
          return (
            <Link
              key={c.label}
              href={href}
              className={cn(
                "shrink-0 rounded-lg px-3 py-2 text-sm font-medium transition-colors lg:shrink",
                isActive
                  ? "bg-surge/10 text-surge-2 dark:text-surge"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {c.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
