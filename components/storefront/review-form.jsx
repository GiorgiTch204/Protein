"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/store/useToastStore";

/**
 * Three states, decided by eligibility computed server-side on the PDP and
 * passed down through ProductTabs:
 *  - not signed in: prompt to sign in
 *  - signed in but never purchased this product: explain why they can't review
 *  - eligible: show the rating/title/body form (also used to edit an
 *    existing review, since the API route upserts)
 */
export function ReviewForm({ productId, hasPurchased, existingReview }) {
  const { status } = useSession();
  const router = useRouter();

  const [rating, setRating] = useState(existingReview?.rating ?? 5);
  const [title, setTitle] = useState(existingReview?.title ?? "");
  const [body, setBody] = useState(existingReview?.body ?? "");
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  if (status === "loading") return null;

  if (status !== "authenticated") {
    return (
      <div className="rounded-lg border border-dashed border-border bg-secondary/30 p-4 text-sm text-muted-foreground">
        <Link href="/login" className="font-semibold text-foreground underline">
          Sign in
        </Link>{" "}
        to leave a review for this product.
      </div>
    );
  }

  if (!hasPurchased) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-secondary/30 p-4 text-sm text-muted-foreground">
        Only customers who have purchased this product can leave a review.
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, title: title || undefined, body: body || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Couldn't submit your review.");

      toast({ title: existingReview ? "Review updated" : "Review posted", description: "Thanks for the feedback!" });
      router.refresh();
    } catch (err) {
      toast({ title: "Couldn't submit review", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
      <h4 className="text-sm font-semibold">{existingReview ? "Edit your review" : "Write a review"}</h4>

      <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onMouseEnter={() => setHoverRating(n)}
            onClick={() => setRating(n)}
          >
            <Star
              className="h-5 w-5 text-amber-500"
              fill={(hoverRating || rating) >= n ? "currentColor" : "none"}
            />
          </button>
        ))}
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Review title (optional)"
        maxLength={120}
        className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-surge focus:ring-2 focus:ring-ring/30"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="What did you think? (optional)"
        maxLength={2000}
        rows={3}
        className="rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-surge focus:ring-2 focus:ring-ring/30"
      />

      <Button type="submit" size="sm" disabled={submitting} className="self-start">
        {submitting ? "Submitting..." : existingReview ? "Update review" : "Post review"}
      </Button>
    </form>
  );
}
