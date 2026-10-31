import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminTopbar } from "@/components/admin/admin-topbar";

/**
 * Defense-in-depth: middleware.js already blocks non-admins from /admin/**,
 * but we re-check here since layouts can be hit directly in some edge/CDN
 * caching setups, and it's cheap insurance for a privileged area.
 */
export default async function AdminLayout({ children }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login?callbackUrl=/admin");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen bg-secondary/20">
      <AdminSidebar />
      <div className="flex flex-1 flex-col">
        <AdminTopbar user={session.user} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
