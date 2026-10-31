"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/store/useToastStore";
import { cn, formatPrice } from "@/lib/utils";

const STATUSES = ["PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

const STATUS_VARIANT = {
  PENDING: "secondary",
  PAID: "surge",
  PROCESSING: "warning",
  SHIPPED: "default",
  DELIVERED: "success",
  CANCELLED: "destructive",
  REFUNDED: "destructive",
};

export function OrdersTable({ initialOrders }) {
  const [orders, setOrders] = useState(initialOrders);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = useMemo(
    () => (statusFilter === "ALL" ? orders : orders.filter((o) => o.status === statusFilter)),
    [orders, statusFilter]
  );

  async function updateStatus(order, status) {
    const previous = orders;
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));

    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      toast({ title: "Order updated", description: `${order.orderNumber} → ${status}` });
    } catch {
      setOrders(previous);
      toast({ title: "Failed to update order", variant: "destructive" });
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="scrollbar-none flex gap-2 overflow-x-auto border-b border-border p-4">
        {["ALL", ...STATUSES].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
              statusFilter === s
                ? "bg-surge/10 text-surge-2 dark:text-surge"
                : "text-muted-foreground hover:bg-accent"
            )}
          >
            {s === "ALL" ? "All" : s.charAt(0) + s.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Delivery</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order.id} className="border-b border-border last:border-0 hover:bg-accent/40">
                <td className="px-4 py-3">
                  <p className="font-medium">{order.orderNumber}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString()} · {order.items.length} item
                    {order.items.length === 1 ? "" : "s"}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium">{order.user?.name}</p>
                  <p className="text-xs text-muted-foreground">{order.user?.email}</p>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {order.shippingCity}, {order.shippingCountry}
                </td>
                <td className="px-4 py-3 font-semibold">{formatPrice(order.grandTotal)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Badge variant={STATUS_VARIANT[order.status] ?? "secondary"}>{order.status}</Badge>
                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order, e.target.value)}
                      className="h-8 rounded-md border border-input bg-background px-2 text-xs outline-none focus:border-surge"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>
              </tr>
            ))}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                  No orders with this status.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
