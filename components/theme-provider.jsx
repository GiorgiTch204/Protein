"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Wraps next-themes. `attribute="class"` + `disableTransitionOnChange` plus
 * the `suppressHydrationWarning` on <html> in the root layout together
 * eliminate theme flicker and hydration mismatches.
 */
export function ThemeProvider({ children, ...props }) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
