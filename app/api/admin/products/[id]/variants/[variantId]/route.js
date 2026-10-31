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

const patchVariantSchema = z.object({
  flavor: z.string().trim().nullable().optional(),
  size: z.string().trim().min(1).optional(),
  sku: z.string().trim().min(1).optional(),
  priceOffset: z.number().optional(),
  stockCount: z.number().int().min(0).optional(),
  isAvailable: z.boolean().optional(),
});

/** PATCH /api/admin/products/:id/variants/:variantId — edit one variant. */
export async function PATCH(request, { params }) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const { variantId } = await params;
  const body = await request.json();
  const parsed = patchVariantSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  try {
    const variant = await prisma.productVariant.update({
      where: { id: variantId },
      data: parsed.data,
    });
    return NextResponse.json({ variant });
  } catch (e) {
    if (e.code === "P2002") {
      return NextResponse.json(
        { error: "A variant with that SKU (or flavor+size combination) already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Variant not found" }, { status: 404 });
  }
}

/** DELETE /api/admin/products/:id/variants/:variantId */
export async function DELETE(_request, { params }) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const { variantId } = await params;

  try {
    await prisma.productVariant.delete({ where: { id: variantId } });
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Variant not found" }, { status: 404 });
  }
}
