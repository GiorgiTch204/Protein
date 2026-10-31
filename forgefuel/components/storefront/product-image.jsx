"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

const SHIMMER = (w, h) => `
<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g">
      <stop stop-color="hsl(220 16% 92%)" offset="20%" />
      <stop stop-color="hsl(220 16% 96%)" offset="50%" />
      <stop stop-color="hsl(220 16% 92%)" offset="70%" />
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="hsl(220 16% 92%)" />
  <rect width="${w}" height="${h}" fill="url(#g)" />
</svg>`;

const toBase64 = (str) =>
  typeof window === "undefined"
    ? Buffer.from(str).toString("base64")
    : window.btoa(str);

/**
 * Aspect-ratio locked product image with a blur-up shimmer placeholder.
 * Falls back gracefully to a muted tile if the image 404s.
 */
export function ProductImage({ src, alt, className, sizes, priority = false }) {
  const [errored, setErrored] = useState(false);

  if (errored || !src) {
    return (
      <div className={cn("flex aspect-square items-center justify-center bg-muted text-xs text-muted-foreground", className)}>
        Image unavailable
      </div>
    );
  }

  return (
    <div className={cn("relative aspect-square overflow-hidden bg-muted", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes ?? "(max-width: 768px) 50vw, 25vw"}
        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        placeholder={`data:image/svg+xml;base64,${toBase64(SHIMMER(700, 700))}`}
        onError={() => setErrored(true)}
      />
    </div>
  );
}
