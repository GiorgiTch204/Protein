// `auth.js` exports a `handlers` object ({ GET, POST }), not GET/POST as
// named exports directly — `export { GET, POST } from "@/auth"` silently
// resolves to undefined for both, which Next.js then reports as HTTP 405
// on every request to /api/auth/** (sign-in, sign-out, session, callback).
import { handlers } from "@/auth";

export const { GET, POST } = handlers;
