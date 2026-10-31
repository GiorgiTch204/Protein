"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Check, CreditCard, Lock, MapPin, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCartStore } from "@/store/useCartStore";
import { toast } from "@/store/useToastStore";
import { cn, formatPrice } from "@/lib/utils";

const STEPS = [
  { id: "shipping", label: "Shipping", icon: MapPin },
  { id: "summary", label: "Review", icon: Package },
  { id: "payment", label: "Payment", icon: CreditCard },
];

const SHIPPING_FLAT_RATE = 6.99;

export function CheckoutWizard() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const subtotal = useCartStore((s) => s.getSubtotal());
  const clearCart = useCartStore((s) => s.clearCart);

  const [stepIndex, setStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [placeError, setPlaceError] = useState(null);
  const [orderNumber, setOrderNumber] = useState(null);

  const [shipping, setShipping] = useState({
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    postalCode: "",
    country: "Georgia",
  });

  const shippingTotal = subtotal >= 150 || subtotal === 0 ? 0 : SHIPPING_FLAT_RATE;
  const grandTotal = subtotal + shippingTotal;

  const isShippingValid = useMemo(
    () =>
      shipping.fullName.trim().length > 1 &&
      shipping.phone.trim().length > 4 &&
      shipping.line1.trim().length > 3 &&
      shipping.city.trim().length > 1 &&
      shipping.postalCode.trim().length > 2,
    [shipping]
  );

  function updateField(field, value) {
    setShipping((s) => ({ ...s, [field]: value }));
  }

  function goNext() {
    setStepIndex((i) => Math.min(i + 1, STEPS.length - 1));
  }
  function goBack() {
    setStepIndex((i) => Math.max(i - 1, 0));
  }

  async function handlePlaceOrder() {
    setSubmitting(true);
    setPlaceError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            titleSnapshot: item.title,
            flavorSnapshot: item.flavor,
            sizeSnapshot: item.size,
          })),
          shipping: {
            fullName: shipping.fullName,
            phone: shipping.phone,
            line1: shipping.line1,
            line2: shipping.line2 || undefined,
            city: shipping.city,
            postalCode: shipping.postalCode,
            country: shipping.country,
          },
          shippingTotal,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Most likely a stock conflict (someone else bought the last unit
        // between add-to-cart and checkout) or a validation error.
        throw new Error(data.error || "Couldn't place your order. Please try again.");
      }

      setOrderNumber(data.order.orderNumber);
      setPlaced(true);
      clearCart();
      toast({ title: "Order placed!", description: `Order ${data.order.orderNumber} confirmed.` });
    } catch (err) {
      setPlaceError(err.message);
      toast({ title: "Order failed", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0 && !placed) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border py-16 text-center">
        <p className="text-muted-foreground">Your cart is empty - add something before checking out.</p>
        <Button asChild>
          <Link href="/products">Browse products</Link>
        </Button>
      </div>
    );
  }

  if (placed) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/15">
          <Check className="h-7 w-7 text-success" />
        </div>
        <h2 className="font-display text-2xl font-bold">Order confirmed</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Thanks, {shipping.fullName.split(" ")[0] || "athlete"} - your order{" "}
          {orderNumber && <span className="font-semibold text-foreground">{orderNumber}</span>} is being prepared
          for shipment to {shipping.city}.
        </p>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => router.push("/account/orders")}>
            View my orders
          </Button>
          <Button onClick={() => router.push("/products")}>Continue Shopping</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ol className="mb-8 flex items-center gap-2">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          const state = i < stepIndex ? "done" : i === stepIndex ? "active" : "upcoming";
          return (
            <li key={step.id} className="flex flex-1 items-center gap-2">
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold transition-colors",
                  state === "done" && "border-surge bg-surge text-surge-foreground",
                  state === "active" && "border-surge text-surge-2 dark:text-surge",
                  state === "upcoming" && "border-border text-muted-foreground"
                )}
              >
                {state === "done" ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
              </div>
              <span className={cn("hidden text-sm font-medium sm:inline", state === "upcoming" && "text-muted-foreground")}>
                {step.label}
              </span>
              {i < STEPS.length - 1 && <div className="h-0.5 flex-1 bg-border" />}
            </li>
          );
        })}
      </ol>

      <AnimatePresence mode="wait">
        <motion.div
          key={STEPS[stepIndex].id}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.2 }}
        >
          {stepIndex === 0 && (
            <ShippingStep shipping={shipping} onChange={updateField} />
          )}
          {stepIndex === 1 && <SummaryStep items={items} shipping={shipping} subtotal={subtotal} shippingTotal={shippingTotal} grandTotal={grandTotal} />}
          {stepIndex === 2 && <PaymentStep submitting={submitting} />}
        </motion.div>
      </AnimatePresence>

      {placeError && (
        <p className="mt-6 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {placeError}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between border-t border-border pt-6">
        <Button variant="ghost" onClick={goBack} disabled={stepIndex === 0}>
          Back
        </Button>

        {stepIndex < STEPS.length - 1 ? (
          <Button onClick={goNext} disabled={stepIndex === 0 && !isShippingValid}>
            Continue
          </Button>
        ) : (
          <Button onClick={handlePlaceOrder} disabled={submitting}>
            {submitting ? "Placing order..." : `Place Order - ${formatPrice(grandTotal)}`}
          </Button>
        )}
      </div>
    </div>
  );
}

function Field({ label, ...props }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      <input
        className="h-11 rounded-lg border border-input bg-background px-3.5 text-sm outline-none transition-colors focus:border-surge focus:ring-2 focus:ring-ring/30"
        {...props}
      />
    </label>
  );
}

function ShippingStep({ shipping, onChange }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" value={shipping.fullName} onChange={(e) => onChange("fullName", e.target.value)} placeholder="Giorgi Tcheisvhili" />
      <Field label="Phone" value={shipping.phone} onChange={(e) => onChange("phone", e.target.value)} placeholder="+995 5xx xxx xxx" />
      <Field className="sm:col-span-2" label="Address line 1" value={shipping.line1} onChange={(e) => onChange("line1", e.target.value)} placeholder="Street and number" />
      <Field className="sm:col-span-2" label="Address line 2 (optional)" value={shipping.line2} onChange={(e) => onChange("line2", e.target.value)} placeholder="Apartment, suite, etc." />
      <Field label="City" value={shipping.city} onChange={(e) => onChange("city", e.target.value)} placeholder="Tbilisi" />
      <Field label="Postal code" value={shipping.postalCode} onChange={(e) => onChange("postalCode", e.target.value)} placeholder="0100" />
      <Field label="Country" value={shipping.country} onChange={(e) => onChange("country", e.target.value)} placeholder="Georgia" />
    </div>
  );
}

function SummaryStep({ items, shipping, subtotal, shippingTotal, grandTotal }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="mb-3 text-sm font-semibold">Shipping to</h3>
        <div className="rounded-lg border border-border bg-secondary/30 p-4 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">{shipping.fullName}</p>
          <p>
            {shipping.line1}
            {shipping.line2 ? `, ${shipping.line2}` : ""}
          </p>
          <p>
            {shipping.city}, {shipping.postalCode}, {shipping.country}
          </p>
          <p>{shipping.phone}</p>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold">Order Items</h3>
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.key} className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {item.quantity} × {item.title}
                {item.flavor ? ` (${item.flavor})` : ""}
              </span>
              <span className="font-medium">{formatPrice(item.unitPrice * item.quantity)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-border pt-4 text-sm">
        <div className="flex justify-between py-1">
          <span className="text-muted-foreground">Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between py-1">
          <span className="text-muted-foreground">Shipping</span>
          <span>{shippingTotal === 0 ? "Free" : formatPrice(shippingTotal)}</span>
        </div>
        <div className="mt-2 flex justify-between border-t border-border pt-2 font-display text-lg font-bold">
          <span>Total</span>
          <span>{formatPrice(grandTotal)}</span>
        </div>
      </div>
    </div>
  );
}

function PaymentStep({ submitting }) {
  if (submitting) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-2/3" />
        <Skeleton className="h-11 w-1/2" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-secondary/30 p-4 text-sm text-muted-foreground">
        <Lock className="h-4 w-4 shrink-0" />
        Payment integration placeholder - wire this panel up to Stripe Elements (or your PSP
        of choice) using the keys in <code className="rounded bg-muted px-1 py-0.5">.env</code>.
      </div>
      <Field label="Card number" placeholder="4242 4242 4242 4242" disabled />
      <div className="grid grid-cols-2 gap-4">
        <Field label="Expiry" placeholder="MM / YY" disabled />
        <Field label="CVC" placeholder="123" disabled />
      </div>
    </div>
  );
}
