import { notFound } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/auth";
import { getProductBySlug, getRelatedProducts, getReviewEligibility } from "@/lib/data/products";
import { ProductGallery } from "@/components/storefront/product-gallery";
import { ProductBuyBox } from "@/components/storefront/product-buy-box";
import { ProductTabs } from "@/components/storefront/product-tabs";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductGridSkeleton } from "@/components/storefront/product-card-skeleton";
import { DbSetupNotice } from "@/components/db-setup-notice";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const product = await getProductBySlug(slug);
    if (!product) return {};
    return {
      title: product.title,
      description: product.description,
    };
  } catch {
    // DB unreachable — fall back to the default metadata from the root
    // layout rather than crashing metadata generation.
    return {};
  }
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;

  let product;
  try {
    product = await getProductBySlug(slug);
  } catch (e) {
    console.error("[ProductDetailPage] database unreachable:", e.message);
    return (
      <div className="container py-10">
        <DbSetupNotice />
      </div>
    );
  }
  if (!product) notFound();

  let reviewEligibility = { hasPurchased: false, existingReview: null };
  try {
    const session = await auth();
    reviewEligibility = await getReviewEligibility(product.id, session?.user?.id);
  } catch (e) {
    console.error("[ProductDetailPage] review eligibility check failed:", e.message);
  }

  return (
    <div className="container py-10">
      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={product.images} title={product.title} />
        <ProductBuyBox product={product} />
      </div>

      <ProductTabs product={product} reviewEligibility={reviewEligibility} />

      <section className="mt-16">
        <h2 className="mb-6 font-display text-2xl font-bold">You Might Also Like</h2>
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <RelatedGrid product={product} />
        </Suspense>
      </section>
    </div>
  );
}

async function RelatedGrid({ product }) {
  let related;
  try {
    related = await getRelatedProducts(product, 4);
  } catch {
    return null; // non-critical section — fail silently rather than block the PDP
  }
  if (related.length === 0) return null;
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {related.map((p) => (
        <ProductCard key={p.id} product={p} rating={p.rating} reviewCount={p.reviewCount} />
      ))}
    </div>
  );
}
