import type { Metadata } from "next";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { getCurrentAdmin } from "@/lib/session";
import { logout } from "../login/actions";

export const metadata: Metadata = { title: "Painel · Linktime" };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-4">
      <header className="flex items-center justify-between gap-4">
        <span className="font-semibold">Linktime</span>
        <Suspense>
          <AdminSession />
        </Suspense>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}

async function AdminSession() {
  const { user } = await getCurrentAdmin();
  return (
    <form action={logout} className="flex items-center gap-3 text-sm">
      <span className="text-muted-foreground">{user.email}</span>
      <Button type="submit" variant="outline" size="sm">
        Sair
      </Button>
    </form>
  );
}
