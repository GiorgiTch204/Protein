"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, ShoppingBag, Users, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/customers", label: "Customers", icon: Users },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-background lg:block">
      <div className="flex h-16 items-center gap-2 border-b border-border px-6 font-display text-lg font-extrabold">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surge-gradient shadow-glow">
          <Zap className="h-[18px] w-[18px] text-surge-foreground" strokeWidth={2.5} />
        </span>
        ForgeFuel <span className="text-sm font-medium text-muted-foreground">Admin</span>
      </div>

      <nav className="flex flex-col gap-1 p-4">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-surge/10 text-surge-2 dark:text-surge"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <Icon className="h-4.5 w-4.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto p-4">
        <Link href="/" className="text-xs text-muted-foreground hover:text-foreground">
          ← Back to storefront
        </Link>
      </div>
    </aside>
  );
}
