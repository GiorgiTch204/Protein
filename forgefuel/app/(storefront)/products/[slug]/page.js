import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/products";
import { ProductGallery } from "@/components/storefront/product-gallery";
import { ProductBuyBox } from "@/components/storefront/product-buy-box";
import { ProductTabs } from "@/components/storefront/product-tabs";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductGridSkeleton } from "@/components/storefront/product-card-skeleton";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  return {
    title: product.title,
    description: product.description,
  };
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <div className="container py-10">
      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={product.images} title={product.title} />
        <ProductBuyBox product={product} />
      </div>

      <ProductTabs product={product} />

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
  const related = await getRelatedProducts(product, 4);
  if (related.length === 0) return null;
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {related.map((p) => (
        <ProductCard key={p.id} product={p} rating={p.rating} reviewCount={p.reviewCount} />
      ))}
    </div>
  );
}
