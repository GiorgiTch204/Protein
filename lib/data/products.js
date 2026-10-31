import { prisma } from "@/lib/prisma";
import { serializeProduct } from "@/lib/serialize";

/**
 * Average rating + count for a product, computed from its reviews.
 * Keeps the `reviews` array itself intact (not just the summary) — the PDP's
 * Reviews tab reads `product.reviews` directly, so stripping it here would
 * silently leave that tab empty.
 */
function withRatingSummary(product) {
  const reviews = product.reviews ?? [];
  const reviewCount = reviews.length;
  const rating = reviewCount
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
    : null;
  return { ...serializeProduct(product), rating, reviewCount };
}

export async function getFeaturedProducts(limit = 8) {
  const products = await prisma.product.findMany({
    where: { isFeatured: true, isAvailable: true },
    include: { variants: true, reviews: { select: { rating: true } } },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return products.map(withRatingSummary);
}

export async function getProducts({ category, search, sort } = {}) {
  const where = {
    isAvailable: true,
    ...(category ? { category } : {}),
    ...(search
      ? { title: { contains: search, mode: "insensitive" } }
      : {}),
  };

  const orderBy =
    sort === "price-asc"
      ? { basePrice: "asc" }
      : sort === "price-desc"
      ? { basePrice: "desc" }
      : { createdAt: "desc" };

  const products = await prisma.product.findMany({
    where,
    include: { variants: true, reviews: { select: { rating: true } } },
    orderBy,
  });
  return products.map(withRatingSummary);
}

export async function getProductBySlug(slug) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      variants: true,
      reviews: {
        include: { user: { select: { name: true, image: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!product) return null;
  return withRatingSummary(product);
}

/**
 * Review eligibility for one user on one product. A user can review a
 * product only if they have an order (not cancelled/refunded) containing
 * an OrderItem for it - no real payment integration exists yet, so every
 * order sits at paymentStatus "UNPAID" and gating on that would make
 * reviews impossible to leave at all.
 */
export async function getReviewEligibility(productId, userId) {
  if (!userId) {
    return { hasPurchased: false, existingReview: null };
  }

  const [orderItem, existingReview] = await Promise.all([
    prisma.orderItem.findFirst({
      where: {
        productId,
        order: {
          userId,
          status: { notIn: ["CANCELLED", "REFUNDED"] },
        },
      },
      select: { id: true },
    }),
    prisma.review.findUnique({
      where: { productId_userId: { productId, userId } },
    }),
  ]);

  return {
    hasPurchased: Boolean(orderItem),
    existingReview: existingReview
      ? { rating: existingReview.rating, title: existingReview.title, body: existingReview.body }
      : null,
  };
}

export async function getRelatedProducts(product, limit = 4) {
  const products = await prisma.product.findMany({
    where: {
      category: product.category,
      id: { not: product.id },
      isAvailable: true,
    },
    include: { variants: true, reviews: { select: { rating: true } } },
    take: limit,
  });
  return products.map(withRatingSummary);
}
