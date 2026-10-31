import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

/**
 * Role-based route guard.
 * - /admin/**   -> ADMIN only (redirects CUSTOMER and anonymous users)
 * - /account/** -> any authenticated user
 * - /checkout/**-> any authenticated user
 * Everything else is public. See authConfig.callbacks.authorized for the logic.
 */
export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  matcher: [
    /*
     * Match all routes except static assets, images, and Next internals.
     */
    "/((?!_next/static|_next/image|favicon.ico|images|api/auth).*)",
  ],
};
