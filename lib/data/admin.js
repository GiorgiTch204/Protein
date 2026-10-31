import { prisma } from "@/lib/prisma";
import { serializeProduct, serializeOrder } from "@/lib/serialize";

/** Top-line KPIs for the admin dashboard overview. */
export async function getDashboardMetrics() {
  const [paidOrders, orderCountThisMonth, topProducts, lowStockProducts] = await Promise.all([
    prisma.order.findMany({
      where: { paymentStatus: "PAID" },
      select: { grandTotal: true },
    }),
    prisma.order.count({
      where: {
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    }),
    prisma.orderItem.groupBy({
      by: ["productId", "titleSnapshot"],
      _sum: { quantity: true, lineTotal: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
    prisma.product.findMany({
      select: { id: true, title: true, stockCount: true, lowStockAt: true },
      orderBy: { stockCount: "asc" },
      take: 50,
    }),
  ]);

  // Prisma can't compare two columns in a `where` without a raw query, so
  // filter the low-stock threshold in JS against a small candidate set.
  const lowStockCandidates = lowStockProducts
    .filter((p) => p.stockCount <= p.lowStockAt)
    .slice(0, 8);

  const totalRevenue = paidOrders.reduce((sum, o) => sum + Number(o.grandTotal), 0);
  const aov = paidOrders.length ? totalRevenue / paidOrders.length : 0;

  return {
    totalRevenue,
    monthlyOrderCount: orderCountThisMonth,
    averageOrderValue: aov,
    topProducts: topProducts.map((p) => ({
      productId: p.productId,
      title: p.titleSnapshot,
      unitsSold: p._sum.quantity ?? 0,
      revenue: Number(p._sum.lineTotal ?? 0),
    })),
    lowStockProducts: lowStockCandidates,
  };
}

export async function getAdminProducts() {
  const products = await prisma.product.findMany({
    include: { variants: true },
    orderBy: { updatedAt: "desc" },
  });
  return products.map(serializeProduct);
}

export async function getAdminOrders({ status } = {}) {
  const orders = await prisma.order.findMany({
    where: status ? { status } : undefined,
    include: {
      user: { select: { name: true, email: true } },
      items: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return orders.map(serializeOrder);
}

/** Registered users with their order count + lifetime spend, for the admin Customers page. */
export async function getAdminUsers() {
  const users = await prisma.user.findMany({
    include: {
      orders: {
        where: { paymentStatus: "PAID" },
        select: { grandTotal: true },
      },
      _count: { select: { orders: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return users.map((u) => {
    const lifetimeSpend = u.orders.reduce((sum, o) => sum + Number(o.grandTotal), 0);
    const { orders: _omit, passwordHash: _hash, ...rest } = u;
    return { ...rest, orderCount: u._count.orders, lifetimeSpend };
  });
}
