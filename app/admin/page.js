import { DollarSign, ShoppingBag, TrendingUp, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DbSetupNotice } from "@/components/db-setup-notice";
import { getDashboardMetrics } from "@/lib/data/admin";
import { formatPrice } from "@/lib/utils";

export const metadata = { title: "Admin Overview" };

export default async function AdminOverviewPage() {
  let metrics;
  try {
    metrics = await getDashboardMetrics();
  } catch (e) {
    console.error("[AdminOverviewPage] database unreachable:", e.message);
    return <DbSetupNotice title="Can't load dashboard metrics" />;
  }

  const stats = [
    {
      label: "Total Revenue",
      value: formatPrice(metrics.totalRevenue),
      icon: DollarSign,
    },
    {
      label: "Orders This Month",
      value: metrics.monthlyOrderCount.toLocaleString(),
      icon: ShoppingBag,
    },
    {
      label: "Average Order Value",
      value: formatPrice(metrics.averageOrderValue),
      icon: TrendingUp,
    },
    {
      label: "Low Stock Alerts",
      value: metrics.lowStockProducts.length.toLocaleString(),
      icon: AlertTriangle,
      warn: metrics.lowStockProducts.length > 0,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Dashboard Overview</h1>
        <p className="text-sm text-muted-foreground">Store performance at a glance.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{s.label}</p>
                <p className={`mt-1 font-display text-2xl font-bold ${s.warn ? "text-destructive" : ""}`}>
                  {s.value}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                  s.warn ? "bg-destructive/10 text-destructive" : "bg-surge/10 text-surge-2 dark:text-surge"
                }`}
              >
                <s.icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top-Selling Supplements</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {metrics.topProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No sales data yet.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {metrics.topProducts.map((p, i) => (
                  <li key={p.productId} className="flex items-center justify-between py-3 text-sm">
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-xs font-bold">
                        {i + 1}
                      </span>
                      <span className="font-medium">{p.title}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatPrice(p.revenue)}</p>
                      <p className="text-xs text-muted-foreground">{p.unitsSold} units</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Low Stock Alerts</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {metrics.lowStockProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground">All products are healthily stocked.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {metrics.lowStockProducts.map((p) => (
                  <li key={p.id} className="flex items-center justify-between py-3 text-sm">
                    <span className="font-medium">{p.title}</span>
                    <Badge variant={p.stockCount === 0 ? "destructive" : "warning"}>
                      {p.stockCount === 0 ? "Out of stock" : `${p.stockCount} left`}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
