import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/auth.config";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

// Auth.js silently breaks (empty/500 responses from /api/auth/session,
// which the client reports as "Unexpected end of JSON input") if this is
// missing. Fail loudly and specifically instead, since that error is
// otherwise very hard to trace back to a missing env var.
if (!process.env.AUTH_SECRET) {
  throw new Error(
    "AUTH_SECRET is not set. Run `npx auth secret` (or set AUTH_SECRET manually) " +
      "in your .env file, then restart `npm run dev` — Next.js only reads .env " +
      "at process startup, so editing it alone isn't enough."
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  secret: process.env.AUTH_SECRET,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        let user;
        try {
          user = await prisma.user.findUnique({ where: { email } });
        } catch (e) {
          // DB unreachable (missing/invalid DATABASE_URL, Postgres not
          // running, migrations not applied, etc). Fail the login cleanly
          // instead of throwing out of `authorize`, which NextAuth surfaces
          // as an opaque "Configuration" error on the login page.
          console.error("[auth] database unreachable during login:", e.message);
          return null;
        }
        if (!user) return null;

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          image: user.image,
        };
      },
    }),
  ],
});
