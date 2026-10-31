"use client";

import { useMemo, useState } from "react";
import { Search, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/store/useToastStore";
import { formatPrice } from "@/lib/utils";

/**
 * Admin customer directory. Shows every registered account with their order
 * history at a glance, and lets an admin promote a customer to ADMIN (or
 * demote an admin back to CUSTOMER) directly from the role dropdown.
 */
export function CustomersTable({ initialUsers, currentUserId }) {
  const [users, setUsers] = useState(initialUsers);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return users;
    const q = query.toLowerCase();
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [users, query]);

  async function updateRole(user, role) {
    const previous = users;
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role } : u)));

    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update role");
      toast({ title: "Role updated", description: `${user.name} is now ${role}` });
    } catch (e) {
      setUsers(previous);
      toast({ title: "Couldn't update role", description: e.message, variant: "destructive" });
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex items-center gap-2 border-b border-border p-4">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search customers…"
          className="h-9 w-full max-w-xs bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Orders</th>
              <th className="px-4 py-3">Lifetime Spend</th>
              <th className="px-4 py-3">Role</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((user) => {
              const isSelf = user.id === currentUserId;
              return (
                <tr key={user.id} className="border-b border-border last:border-0 hover:bg-accent/40">
                  <td className="px-4 py-3">
                    <p className="font-medium">
                      {user.name} {isSelf && <span className="text-xs text-muted-foreground">(you)</span>}
                    </p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 font-medium">{user.orderCount}</td>
                  <td className="px-4 py-3 font-medium">{formatPrice(user.lifetimeSpend)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Badge variant={user.role === "ADMIN" ? "surge" : "secondary"}>
                        {user.role === "ADMIN" && <ShieldCheck className="h-3 w-3" />}
                        {user.role}
                      </Badge>
                      <select
                        value={user.role}
                        disabled={isSelf}
                        onChange={(e) => updateRole(user, e.target.value)}
                        className="h-8 rounded-md border border-input bg-background px-2 text-xs outline-none focus:border-surge disabled:opacity-40"
                        title={isSelf ? "You can't change your own role" : undefined}
                      >
                        <option value="CUSTOMER">CUSTOMER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </div>
                  </td>
                </tr>
              );
            })}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                  No customers match "{query}".
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
