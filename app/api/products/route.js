import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

/** GET /api/products?category=&q=&sort= — public catalog listing. */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const q = searchParams.get("q") || undefined;
  const sort = searchParams.get("sort") || undefined;

  const where = {
    isAvailable: true,
    ...(category ? { category } : {}),
    ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
  };

  const orderBy =
    sort === "price-asc"
      ? { basePrice: "asc" }
      : sort === "price-desc"
      ? { basePrice: "desc" }
      : { createdAt: "desc" };

  const products = await prisma.product.findMany({
    where,
    include: { variants: true },
    orderBy,
  });

  return NextResponse.json({ products });
}

const createProductSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(1),
  category: z.enum([
    "PROTEIN",
    "CREATINE",
    "PRE_WORKOUT",
    "BCAA_EAA",
    "MASS_GAINER",
    "VITAMIN",
    "ACCESSORY",
    "APPAREL",
  ]),
  images: z.array(z.string().url()).default([]),
  basePrice: z.number().positive(),
  discountPrice: z.number().positive().nullable().optional(),
  stockCount: z.number().int().min(0).default(0),
  lowStockAt: z.number().int().min(0).default(10),
  isFeatured: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  servingSize: z.string().nullable().optional(),
  servingsPerContainer: z.number().int().min(0).nullable().optional(),
  usageInstructions: z.string().nullable().optional(),
  safetyNotes: z.string().nullable().optional(),
});

/** POST /api/products — admin-only product creation. */
export async function POST(request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const baseSlug = slugify(data.title);

  try {
    // Guard against two products slugifying to the same value (e.g. two
    // products both titled "Whey Protein") by appending a short suffix on
    // collision rather than letting the unique constraint 500 the request.
    let slug = baseSlug;
    let attempt = 0;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const existing = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
      if (!existing) break;
      attempt += 1;
      slug = `${baseSlug}-${attempt + 1}`;
    }

    const product = await prisma.product.create({
      data: { ...data, slug },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (e) {
    console.error("[POST /api/products] failed to create product:", e.message);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
