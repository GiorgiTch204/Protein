import { CustomersTable } from "@/components/admin/customers-table";
import { DbSetupNotice } from "@/components/db-setup-notice";
import { getAdminUsers } from "@/lib/data/admin";
import { auth } from "@/auth";

export const metadata = { title: "Customers" };

export default async function AdminCustomersPage() {
  const session = await auth();

  let users;
  try {
    users = await getAdminUsers();
  } catch (e) {
    console.error("[AdminCustomersPage] database unreachable:", e.message);
    return <DbSetupNotice title="Can't load customers" />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Customers</h1>
        <p className="text-sm text-muted-foreground">
          {users.length} registered account{users.length === 1 ? "" : "s"}.
        </p>
      </div>

      <CustomersTable initialUsers={users} currentUserId={session?.user?.id} />
    </div>
  );
}
