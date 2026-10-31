import Link from "next/link";
import { Package } from "lucide-react";
import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { DbSetupNotice } from "@/components/db-setup-notice";
import { getOwnOrders } from "@/lib/data/orders";
import { formatPrice } from "@/lib/utils";

export const metadata = { title: "My Orders" };

const STATUS_VARIANT = {
  PENDING: "secondary",
  PAID: "surge",
  PROCESSING: "warning",
  SHIPPED: "default",
  DELIVERED: "success",
  CANCELLED: "destructive",
  REFUNDED: "destructive",
};

export default async function AccountOrdersPage() {
  const session = await auth();

  let orders;
  try {
    orders = await getOwnOrders(session.user.id);
  } catch (e) {
    console.error("[AccountOrdersPage] database unreachable:", e.message);
    return (
      <div className="container max-w-2xl py-10">
        <DbSetupNotice title="Can't load your orders" />
      </div>
    );
  }

  return (
    <div className="container max-w-2xl py-10">
      <h1 className="mb-6 font-display text-3xl font-bold">My Orders</h1>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
          <Package className="h-10 w-10 text-muted-foreground opacity-40" />
          <p className="text-sm text-muted-foreground">You haven't placed any orders yet.</p>
          <Link href="/products" className="text-sm font-medium text-surge-2 hover:underline dark:text-surge">
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {orders.map((order) => (
            <li key={order.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{order.orderNumber}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString()} · {order.items.length} item
                    {order.items.length === 1 ? "" : "s"}
                  </p>
                </div>
                <Badge variant={STATUS_VARIANT[order.status] ?? "secondary"}>{order.status}</Badge>
              </div>

              <ul className="mt-3 flex flex-col gap-1.5 border-t border-border pt-3">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between text-sm text-muted-foreground">
                    <span>
                      {item.quantity} × {item.titleSnapshot}
                      {item.flavorSnapshot ? ` (${item.flavorSnapshot})` : ""}
                    </span>
                    <span>{formatPrice(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex justify-between border-t border-border pt-3 text-sm font-semibold">
                <span>Total</span>
                <span>{formatPrice(order.grandTotal)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
