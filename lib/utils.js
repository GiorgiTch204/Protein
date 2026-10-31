import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind class names safely, resolving conflicts. */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/** Format a Decimal/number/string price as a localized currency string. */
export function formatPrice(value, currency = "USD", locale = "en-US") {
  const num = typeof value === "string" ? parseFloat(value) : Number(value);
  if (Number.isNaN(num)) return "";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(num);
}

/** Resolve a product's effective selling price (discount if present, else base). */
export function getEffectivePrice(product, variant) {
  const base =
    product.discountPrice != null
      ? Number(product.discountPrice)
      : Number(product.basePrice);
  const offset = variant ? Number(variant.priceOffset ?? 0) : 0;
  return Math.max(0, base + offset);
}

/** Percent discount off base price, rounded, or null if no discount. */
export function getDiscountPercent(product) {
  if (product.discountPrice == null) return null;
  const base = Number(product.basePrice);
  const discounted = Number(product.discountPrice);
  if (!base || discounted >= base) return null;
  return Math.round(((base - discounted) / base) * 100);
}

/** Stock status bucket used for badges across the storefront & admin. */
export function getStockStatus(stockCount, lowStockAt = 10) {
  if (stockCount <= 0) return "out";
  if (stockCount <= lowStockAt) return "low";
  return "in";
}

/** Generate a human-friendly order number, e.g. FF-83K2Q1. */
export function generateOrderNumber() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `FF-${suffix}`;
}

/** Slugify a product title into a URL-safe slug. */
export function slugify(input) {
  return input
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
