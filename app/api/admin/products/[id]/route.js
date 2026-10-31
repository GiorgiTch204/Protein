import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (session.user.role !== "ADMIN")
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  return { session };
}

const patchSchema = z.object({
  isAvailable: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  stockCount: z.number().int().min(0).optional(),
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  basePrice: z.number().positive().optional(),
  discountPrice: z.number().positive().nullable().optional(),
  category: z
    .enum([
      "PROTEIN",
      "CREATINE",
      "PRE_WORKOUT",
      "BCAA_EAA",
      "MASS_GAINER",
      "VITAMIN",
      "ACCESSORY",
      "APPAREL",
    ])
    .optional(),
  lowStockAt: z.number().int().min(0).optional(),
  images: z.array(z.string()).optional(),
  servingSize: z.string().nullable().optional(),
  servingsPerContainer: z.number().int().min(0).nullable().optional(),
  usageInstructions: z.string().nullable().optional(),
  safetyNotes: z.string().nullable().optional(),
});

/** PATCH /api/admin/products/:id — partial update (used for the inline stock toggle, quick edits). */
export async function PATCH(request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const product = await prisma.product.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ product });
  } catch (e) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
}

/** DELETE /api/admin/products/:id */
export async function DELETE(_request, { params }) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
}
