import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { generateOrderNumber } from "@/lib/utils";

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string(),
        variantId: z.string().nullable().optional(),
        quantity: z.number().int().positive(),
        unitPrice: z.number().nonnegative(),
        titleSnapshot: z.string(),
        flavorSnapshot: z.string().nullable().optional(),
        sizeSnapshot: z.string().nullable().optional(),
      })
    )
    .min(1),
  shipping: z.object({
    fullName: z.string().min(1),
    phone: z.string().min(1),
    line1: z.string().min(1),
    line2: z.string().optional(),
    city: z.string().min(1),
    region: z.string().optional(),
    postalCode: z.string().min(1),
    country: z.string().default("GE"),
  }),
  shippingTotal: z.number().nonnegative().default(0),
});

/** GET /api/orders — the current user's own orders. */
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}

/**
 * POST /api/orders — create an order from the client cart at checkout.
 * Validates current stock for every line, decrements it atomically, and
 * snapshots product/variant details onto each OrderItem so historical
 * orders stay accurate even if the catalog changes later.
 */
export async function POST(request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { items, shipping, shippingTotal } = parsed.data;

  try {
    const order = await prisma.$transaction(async (tx) => {
      for (const item of items) {
        if (item.variantId) {
          const variant = await tx.productVariant.findUniqueOrThrow({ where: { id: item.variantId } });
          if (variant.stockCount < item.quantity) {
            throw new Error(`INSUFFICIENT_STOCK:${item.titleSnapshot}`);
          }
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stockCount: { decrement: item.quantity } },
          });
        } else {
          const product = await tx.product.findUniqueOrThrow({ where: { id: item.productId } });
          if (product.stockCount < item.quantity) {
            throw new Error(`INSUFFICIENT_STOCK:${item.titleSnapshot}`);
          }
          await tx.product.update({
            where: { id: item.productId },
            data: { stockCount: { decrement: item.quantity } },
          });
        }
      }

      const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
      const grandTotal = subtotal + shippingTotal;

      return tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId: session.user.id,
          status: "PENDING",
          paymentStatus: "UNPAID",
          subtotal,
          shippingTotal,
          grandTotal,
          shippingName: shipping.fullName,
          shippingPhone: shipping.phone,
          shippingLine1: shipping.line1,
          shippingLine2: shipping.line2,
          shippingCity: shipping.city,
          shippingRegion: shipping.region,
          shippingPostal: shipping.postalCode,
          shippingCountry: shipping.country,
          items: {
            create: items.map((i) => ({
              productId: i.productId,
              variantId: i.variantId ?? null,
              titleSnapshot: i.titleSnapshot,
              flavorSnapshot: i.flavorSnapshot ?? null,
              sizeSnapshot: i.sizeSnapshot ?? null,
              unitPrice: i.unitPrice,
              quantity: i.quantity,
              lineTotal: i.unitPrice * i.quantity,
            })),
          },
        },
        include: { items: true },
      });
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (e) {
    if (e.message?.startsWith("INSUFFICIENT_STOCK:")) {
      return NextResponse.json(
        { error: `Not enough stock for ${e.message.split(":")[1]}` },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
