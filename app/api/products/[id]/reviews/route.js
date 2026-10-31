import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().max(2000).optional(),
});

/**
 * POST /api/products/:id/reviews - create or update the current user's
 * review for a product. Gated on having actually purchased the product
 * (a non-cancelled/refunded order containing an OrderItem for it), not on
 * paymentStatus - this app has no real payment integration yet, so every
 * order is created as "UNPAID" and gating on that would make reviews
 * impossible to leave at all.
 */
export async function POST(request, { params }) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "You need to sign in to leave a review." }, { status: 401 });
  }

  const { id: productId } = await params;

  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const purchasedItem = await prisma.orderItem.findFirst({
    where: {
      productId,
      order: {
        userId: session.user.id,
        status: { notIn: ["CANCELLED", "REFUNDED"] },
      },
    },
    select: { id: true },
  });

  if (!purchasedItem) {
    return NextResponse.json(
      { error: "Only customers who purchased this product can leave a review." },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const review = await prisma.review.upsert({
    where: { productId_userId: { productId, userId: session.user.id } },
    create: {
      productId,
      userId: session.user.id,
      rating: parsed.data.rating,
      title: parsed.data.title || null,
      body: parsed.data.body || null,
      verifiedPurchase: true,
    },
    update: {
      rating: parsed.data.rating,
      title: parsed.data.title || null,
      body: parsed.data.body || null,
      verifiedPurchase: true,
    },
    include: { user: { select: { name: true, image: true } } },
  });

  return NextResponse.json({ review }, { status: 201 });
}
