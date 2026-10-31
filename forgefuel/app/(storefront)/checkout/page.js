import { CheckoutWizard } from "@/components/storefront/checkout-wizard";

export const metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="container max-w-3xl py-10">
      <h1 className="mb-8 font-display text-3xl font-bold">Checkout</h1>
      <CheckoutWizard />
    </div>
  );
}
