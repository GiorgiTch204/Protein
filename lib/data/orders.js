import { prisma } from "@/lib/prisma";
import { serializeOrder } from "@/lib/serialize";

/** A single user's own order history, newest first. */
export async function getOwnOrders(userId) {
  const orders = await prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  return orders.map(serializeOrder);
}
