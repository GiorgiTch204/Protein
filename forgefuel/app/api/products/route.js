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
  const slug = slugify(data.title);

  const product = await prisma.product.create({
    data: { ...data, slug },
  });

  return NextResponse.json({ product }, { status: 201 });
}
