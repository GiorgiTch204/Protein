/**
 * Prisma returns `Decimal` fields (any `@db.Decimal` column — prices,
 * offsets, order totals) as class instances, not plain numbers. React's
 * Server Component boundary rejects those when a Server Component passes
 * data to a `'use client'` component: "Only plain objects can be passed to
 * Client Components from Server Components. Decimal objects are not
 * supported."
 *
 * Every data-access function that returns a Product, ProductVariant, or
 * Order to something that might render in a Client Component should run
 * its result through the matching helper below before returning it.
 */

function toNumber(value) {
  return value == null ? value : Number(value);
}

export function serializeProduct(product) {
  return {
    ...product,
    basePrice: toNumber(product.basePrice),
    discountPrice: toNumber(product.discountPrice),
    variants: (product.variants ?? []).map((v) => ({
      ...v,
      priceOffset: toNumber(v.priceOffset),
    })),
  };
}

export function serializeOrder(order) {
  return {
    ...order,
    subtotal: toNumber(order.subtotal),
    shippingTotal: toNumber(order.shippingTotal),
    discountTotal: toNumber(order.discountTotal),
    taxTotal: toNumber(order.taxTotal),
    grandTotal: toNumber(order.grandTotal),
    items: (order.items ?? []).map((item) => ({
      ...item,
      unitPrice: toNumber(item.unitPrice),
      lineTotal: toNumber(item.lineTotal),
    })),
  };
}
