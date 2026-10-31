import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }), session: null };
  if (session.user.role !== "ADMIN")
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }), session: null };
  return { error: null, session };
}

const patchSchema = z.object({
  role: z.enum(["CUSTOMER", "ADMIN"]),
});

/** PATCH /api/admin/users/:id — promote/demote a user's role. */
export async function PATCH(request, { params }) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  // Don't let an admin accidentally strip their own admin access via this
  // panel and get locked out of it mid-session.
  if (id === session.user.id) {
    return NextResponse.json(
      { error: "You can't change your own role here." },
      { status: 400 }
    );
  }

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const user = await prisma.user.update({
      where: { id },
      data: { role: parsed.data.role },
      select: { id: true, name: true, email: true, role: true },
    });
    return NextResponse.json({ user });
  } catch (e) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
}
