import { Suspense } from "react";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductGridSkeleton } from "@/components/storefront/product-card-skeleton";
import { CategoryFilters } from "@/components/storefront/category-filters";
import { DbSetupNotice } from "@/components/db-setup-notice";
import { getProducts } from "@/lib/data/products";

export const metadata = {
  title: "Shop All Supplements",
};

export default function ProductsPage({ searchParams }) {
  return (
    <div className="container py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">Shop All</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Protein, creatine, pre-workout, and everything else your training needs.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <CategoryFilters />

        <Suspense fallback={<ProductGridSkeleton count={12} />}>
          <ProductResults searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function ProductResults({ searchParams }) {
  const sp = await searchParams;

  let products;
  try {
    products = await getProducts({
      category: sp?.category,
      search: sp?.q,
      sort: sp?.sort,
    });
  } catch (e) {
    console.error("[ProductResults] database unreachable:", e.message);
    return <DbSetupNotice />;
  }

  if (products.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
        No products match these filters.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} rating={product.rating} reviewCount={product.reviewCount} />
      ))}
    </div>
  );
}
