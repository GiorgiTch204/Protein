import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductGridSkeleton } from "@/components/storefront/product-card-skeleton";
import { DbSetupNotice } from "@/components/db-setup-notice";
import { getFeaturedProducts } from "@/lib/data/products";

export default function HomePage() {
  return (
    <div>
      <Hero />
      <TrustBar />
      <section className="container py-14">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Featured Supplements</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Best-sellers, chosen by lifters who don't compromise.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
            <Link href="/products">
              Shop all <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <Suspense fallback={<ProductGridSkeleton count={8} />}>
          <FeaturedGrid />
        </Suspense>
      </section>
      <CategoryStrip />
    </div>
  );
}

async function FeaturedGrid() {
  let products;
  try {
    products = await getFeaturedProducts(8);
  } catch (e) {
    console.error("[FeaturedGrid] database unreachable:", e.message);
    return <DbSetupNotice />;
  }

  if (products.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        No products yet — run <code className="rounded bg-muted px-1.5 py-0.5">npm run prisma:seed</code> to load
        sample data.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          rating={product.rating}
          reviewCount={product.reviewCount}
        />
      ))}
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="absolute inset-0 bg-radial-fade" />
      <div className="container relative grid gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-surge/30 bg-surge/10 px-3 py-1 text-xs font-semibold text-surge-2 dark:text-surge">
            <FlaskConical className="h-3.5 w-3.5" /> Third-party tested, every batch
          </span>
          <h1 className="mt-5 text-balance font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Fuel the <span className="text-surge-2 dark:text-surge">work</span>.
            <br />
            Earn the results.
          </h1>
          <p className="mt-5 max-w-md text-balance text-muted-foreground">
            Premium whey protein, Creapure creatine, and clinically dosed pre-workouts — built for
            lifters who demand proof, not hype.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link href="/products">
                Shop Best Sellers <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/products?category=PROTEIN">Explore Protein</Link>
            </Button>
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-md">
          <div className="absolute inset-6 rounded-full bg-surge-gradient opacity-20 blur-3xl" />
          <div className="relative flex h-full items-center justify-center rounded-3xl border border-border bg-card shadow-glow-lg">
            <span className="font-display text-7xl font-black text-surge-2 dark:text-surge">FF</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustBar() {
  const items = [
    { icon: ShieldCheck, label: "Batch-tested purity" },
    { icon: Truck, label: "Free shipping over $150" },
    { icon: FlaskConical, label: "Clinically dosed formulas" },
  ];
  return (
    <div className="border-b border-border bg-secondary/30">
      <div className="container grid grid-cols-1 gap-4 py-6 sm:grid-cols-3">
        {items.map(({ icon: Icon, label }) => (
          <div key={label} className="flex items-center justify-center gap-2.5 text-sm font-medium">
            <Icon className="h-4.5 w-4.5 text-surge-2 dark:text-surge" />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

function CategoryStrip() {
  const categories = [
    { label: "Protein", value: "PROTEIN" },
    { label: "Creatine", value: "CREATINE" },
    { label: "Pre-Workout", value: "PRE_WORKOUT" },
    { label: "BCAA / EAA", value: "BCAA_EAA" },
    { label: "Mass Gainers", value: "MASS_GAINER" },
    { label: "Accessories", value: "ACCESSORY" },
  ];
  return (
    <section className="container py-14">
      <h2 className="mb-6 font-display text-2xl font-bold">Shop by Category</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map((c) => (
          <Link
            key={c.value}
            href={`/products?category=${c.value}`}
            className="group flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border border-border bg-card p-4 text-center transition-all hover:-translate-y-0.5 hover:border-surge/40 hover:shadow-glow"
          >
            <span className="font-display text-sm font-semibold">{c.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
