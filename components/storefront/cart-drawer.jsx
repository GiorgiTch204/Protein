"use client";

import { useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore, FREE_SHIPPING_THRESHOLD } from "@/store/useCartStore";
import { cn, formatPrice } from "@/lib/utils";

export function CartDrawer() {
  const isOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.getSubtotal());

  // Derived from the primitive `subtotal` with useMemo, rather than a store
  // selector that returns a new object every call (which breaks
  // useSyncExternalStore's equality check and causes an infinite loop).
  const { remaining, percent } = useMemo(() => {
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
    const percent = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
    return { remaining, percent };
  }, [subtotal]);

  const incrementItem = useCartStore((s) => s.incrementItem);
  const decrementItem = useCartStore((s) => s.decrementItem);
  const removeItem = useCartStore((s) => s.removeItem);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[90] bg-black/40 backdrop-blur-sm"
            onClick={closeDrawer}
          />

          <motion.aside
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="fixed right-0 top-0 z-[95] flex h-dvh w-full max-w-md flex-col border-l border-border bg-background shadow-2xl"
            role="dialog"
            aria-label="Shopping cart"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                <ShoppingBag className="h-5 w-5" /> Your Cart
              </h2>
              <Button variant="ghost" size="icon" onClick={closeDrawer} aria-label="Close cart">
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Free shipping progress */}
            <div className="border-b border-border bg-secondary/40 px-5 py-3">
              <div className="mb-2 flex items-center gap-2 text-xs font-medium">
                <Truck className="h-3.5 w-3.5 text-surge-2 dark:text-surge" />
                {remaining > 0 ? (
                  <span>
                    Add <strong>{formatPrice(remaining)}</strong> more for free shipping
                  </span>
                ) : (
                  <span className="text-success">You've unlocked free shipping! 🎉</span>
                )}
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full rounded-full bg-surge-gradient"
                  initial={{ width: 0 }}
                  animate={{ width: `${percent}%` }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-muted-foreground">
                  <ShoppingBag className="h-10 w-10 opacity-30" />
                  <p className="text-sm">Your cart is empty.</p>
                  <Button variant="outline" size="sm" onClick={closeDrawer} asChild>
                    <Link href="/products">Browse products</Link>
                  </Button>
                </div>
              ) : (
                <ul className="flex flex-col gap-4">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={item.key}
                        layout
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        transition={{ duration: 0.22 }}
                        className="flex gap-3 overflow-hidden"
                      >
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {item.image && (
                            <Image src={item.image} alt={item.title} fill className="object-cover" sizes="80px" />
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between py-0.5">
                          <div>
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={closeDrawer}
                              className="line-clamp-1 text-sm font-semibold hover:underline"
                            >
                              {item.title}
                            </Link>
                            <p className="text-xs text-muted-foreground">
                              {[item.flavor, item.size].filter(Boolean).join(" · ")}
                            </p>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1 rounded-md border border-border">
                              <button
                                className="flex h-7 w-7 items-center justify-center text-muted-foreground hover:text-foreground"
                                onClick={() => decrementItem(item.key)}
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                              <button
                                className="flex h-7 w-7 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30"
                                onClick={() => incrementItem(item.key)}
                                disabled={item.quantity >= (item.stockCount || Infinity)}
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold">
                                {formatPrice(item.unitPrice * item.quantity)}
                              </span>
                              <button
                                onClick={() => removeItem(item.key)}
                                className="text-muted-foreground hover:text-destructive"
                                aria-label="Remove item"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-border px-5 py-4">
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-display text-lg font-bold">{formatPrice(subtotal)}</span>
                </div>
                <p className="mb-3 text-xs text-muted-foreground">
                  Shipping & taxes calculated at checkout.
                </p>
                <Button className="w-full" size="lg" asChild onClick={closeDrawer}>
                  <Link href="/checkout">Checkout</Link>
                </Button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
