import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductsTable } from "@/components/admin/products-table";
import { DbSetupNotice } from "@/components/db-setup-notice";
import { getAdminProducts } from "@/lib/data/admin";

export const metadata = { title: "Manage Products" };

export default async function AdminProductsPage() {
  let products;
  try {
    products = await getAdminProducts();
  } catch (e) {
    console.error("[AdminProductsPage] database unreachable:", e.message);
    return <DbSetupNotice title="Can't load products" />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Products</h1>
          <p className="text-sm text-muted-foreground">
            {products.length} product{products.length === 1 ? "" : "s"} in your catalog.
          </p>
        </div>
        <Button size="sm" asChild>
          <Link href="/admin/products/new">
            <Plus className="h-4 w-4" /> New Product
          </Link>
        </Button>
      </div>

      <ProductsTable initialProducts={products} />
    </div>
  );
}
