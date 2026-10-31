import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return null;
}

const createVariantSchema = z.object({
  flavor: z.string().trim().nullable().optional(),
  size: z.string().trim().min(1, "Size is required"),
  sku: z.string().trim().min(1, "SKU is required"),
  priceOffset: z.number().default(0),
  stockCount: z.number().int().min(0).default(0),
  isAvailable: z.boolean().default(true),
});

/** POST /api/admin/products/:id/variants — add a new flavor/size variant to a product. */
export async function POST(request, { params }) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const { id: productId } = await params;
  const body = await request.json();
  const parsed = createVariantSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  try {
    const variant = await prisma.productVariant.create({
      data: { ...parsed.data, flavor: parsed.data.flavor || null, productId },
    });
    return NextResponse.json({ variant }, { status: 201 });
  } catch (e) {
    if (e.code === "P2002") {
      return NextResponse.json(
        { error: "A variant with that SKU (or flavor+size combination) already exists." },
        { status: 409 }
      );
    }
    console.error("[POST variants] failed:", e.message);
    return NextResponse.json({ error: "Failed to create variant" }, { status: 500 });
  }
}
