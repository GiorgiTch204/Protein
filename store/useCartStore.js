import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { getEffectivePrice } from "@/lib/utils";

/**
 * useCartStore — client-side shopping cart.
 *
 * Line items are keyed by `productId + variantId` so the same product in
 * two different flavors/sizes is tracked as two distinct lines.
 *
 * Persisted to localStorage so the cart survives refreshes; swap the
 * `persist` storage for a server-synced adapter if you want cross-device
 * carts for logged-in users (the `CartItem` Prisma model is ready for that).
 */

export const FREE_SHIPPING_THRESHOLD = Number(
  process.env.NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD ?? 150
);

function lineKey(productId, variantId) {
  return `${productId}::${variantId ?? "default"}`;
}

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [], // { key, productId, variantId, title, slug, image, flavor, size, unitPrice, quantity, stockCount }
      isDrawerOpen: false,

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      toggleDrawer: () => set((s) => ({ isDrawerOpen: !s.isDrawerOpen })),

      /**
       * Add a product (optionally with a selected variant) to the cart.
       * If the exact product+variant combo already exists, bumps quantity
       * instead of creating a duplicate line, clamped to available stock.
       */
      addItem: (product, variant, quantity = 1) => {
        const key = lineKey(product.id, variant?.id);
        const unitPrice = getEffectivePrice(product, variant);
        const stockCount = variant ? variant.stockCount : product.stockCount;

        set((state) => {
          const existing = state.items.find((i) => i.key === key);
          if (existing) {
            const nextQty = Math.min(existing.quantity + quantity, stockCount || existing.quantity + quantity);
            return {
              items: state.items.map((i) =>
                i.key === key ? { ...i, quantity: nextQty } : i
              ),
              isDrawerOpen: true,
            };
          }

          return {
            items: [
              ...state.items,
              {
                key,
                productId: product.id,
                variantId: variant?.id ?? null,
                title: product.title,
                slug: product.slug,
                image: product.images?.[0] ?? "/images/placeholder.svg",
                flavor: variant?.flavor ?? null,
                size: variant?.size ?? null,
                unitPrice,
                quantity: Math.max(1, Math.min(quantity, stockCount || quantity)),
                stockCount,
              },
            ],
            isDrawerOpen: true,
          };
        });
      },

      removeItem: (key) =>
        set((state) => ({ items: state.items.filter((i) => i.key !== key) })),

      setQuantity: (key, quantity) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.key === key
                ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stockCount || quantity)) }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),

      incrementItem: (key) => {
        const item = get().items.find((i) => i.key === key);
        if (!item) return;
        get().setQuantity(key, item.quantity + 1);
      },

      decrementItem: (key) => {
        const item = get().items.find((i) => i.key === key);
        if (!item) return;
        if (item.quantity <= 1) {
          get().removeItem(key);
        } else {
          get().setQuantity(key, item.quantity - 1);
        }
      },

      clearCart: () => set({ items: [] }),

      // ---- Derived values (call as functions, not selectors, to stay fresh) ----

      getSubtotal: () =>
        get().items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),

      getItemCount: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),

      // NOTE: there's intentionally no `getFreeShippingProgress()` selector
      // here. A selector that returns a new object/array on every call
      // breaks React's `useSyncExternalStore` equality check (the "result
      // of getServerSnapshot should be cached" warning/infinite-loop), so
      // any derived value that isn't a primitive is computed with
      // `useMemo` in the component instead, from the primitive `subtotal`
      // selector below. See components/storefront/cart-drawer.jsx.
    }),
    {
      name: "forgefuel-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);
