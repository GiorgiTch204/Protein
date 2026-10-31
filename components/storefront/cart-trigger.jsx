"use client";

import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/useCartStore";

export function CartTrigger() {
  const itemCount = useCartStore((s) => s.getItemCount());
  const openDrawer = useCartStore((s) => s.openDrawer);

  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative"
      aria-label={`Open cart, ${itemCount} items`}
      onClick={openDrawer}
    >
      <ShoppingCart className="h-5 w-5" />
      {itemCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-surge-gradient px-1 text-[11px] font-bold text-surge-foreground shadow-glow">
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </Button>
  );
}
