import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "New Product" };

export default function NewProductPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold">New Product</h1>
        <p className="text-sm text-muted-foreground">Add a new supplement to your catalog.</p>
      </div>
      <ProductForm />
    </div>
  );
}
