import { OrdersTable } from "@/components/admin/orders-table";
import { getAdminOrders } from "@/lib/data/admin";

export const metadata = { title: "Manage Orders" };

export default async function AdminOrdersPage() {
  const orders = await getAdminOrders();
  // Serialize Decimal fields for the client component.
  const serialized = JSON.parse(JSON.stringify(orders));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Orders</h1>
        <p className="text-sm text-muted-foreground">
          {orders.length} order{orders.length === 1 ? "" : "s"} total.
        </p>
      </div>

      <OrdersTable initialOrders={serialized} />
    </div>
  );
}
