import Link from "next/link";
import { Package, ShieldCheck } from "lucide-react";
import { auth } from "@/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "My Account" };

export default async function AccountPage() {
  const session = await auth();
  const user = session?.user;

  return (
    <div className="container max-w-2xl py-10">
      <h1 className="mb-6 font-display text-3xl font-bold">My Account</h1>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 pt-0">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <span className="text-sm text-muted-foreground">Name</span>
            <span className="text-sm font-medium">{user?.name}</span>
          </div>
          <div className="flex items-center justify-between border-b border-border pb-3">
            <span className="text-sm text-muted-foreground">Email</span>
            <span className="text-sm font-medium">{user?.email}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Account type</span>
            <Badge variant={user?.role === "ADMIN" ? "surge" : "secondary"}>
              {user?.role === "ADMIN" && <ShieldCheck className="h-3 w-3" />}
              {user?.role}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button variant="outline" asChild className="flex-1">
          <Link href="/account/orders">
            <Package className="h-4 w-4" /> View my orders
          </Link>
        </Button>
        {user?.role === "ADMIN" && (
          <Button asChild className="flex-1">
            <Link href="/admin">Go to Admin Dashboard</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
