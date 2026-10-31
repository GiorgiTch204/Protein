/**
 * Edge-safe Auth.js config (no Prisma/bcrypt here — those run in Node only).
 * Used by `auth.js` (full config) AND by `middleware.js` for route guarding,
 * since middleware runs on the Edge runtime and can't load the Prisma client.
 */
export const authConfig = {
  // Required for Auth.js v5 to trust the Host header in dev/most self-hosted
  // deployments (Docker, behind a reverse proxy, etc). Without it, requests
  // can be rejected before they ever reach your callbacks.
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    /**
     * Runs on every request the middleware intercepts. Keep this cheap —
     * no DB calls allowed here (Edge runtime).
     */
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const { pathname } = request.nextUrl;

      const isAdminRoute = pathname.startsWith("/admin");
      const isAccountRoute = pathname.startsWith("/account");
      const isCheckoutRoute = pathname.startsWith("/checkout");

      if (isAdminRoute) {
        return isLoggedIn && auth.user.role === "ADMIN";
      }

      if (isAccountRoute || isCheckoutRoute) {
        return isLoggedIn;
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
  providers: [], // populated in auth.js (Credentials needs bcrypt/Prisma, Node-only)
};
