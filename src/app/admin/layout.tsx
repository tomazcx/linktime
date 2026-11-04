import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminBaseProvider } from "@/components/admin/admin-base";
import { AdminNav, AdminNavList } from "@/components/admin/admin-nav";
import { Button } from "@/components/ui/button";
import { adminHref } from "@/lib/admin-path";
import { getCurrentAdmin } from "@/lib/session";
import { logout } from "../login/actions";

export const metadata: Metadata = {
  title: "Painel · Linktime",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AdminBaseProvider base={adminHref()}>
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-4 has-data-wide:lg:max-w-6xl">
        <header className="flex items-center justify-between gap-4">
          <span className="font-semibold">Linktime</span>
          <Suspense>
            <AdminSession />
          </Suspense>
        </header>
        <Suspense fallback={<AdminNavList pathname={null} />}>
          <AdminNav />
        </Suspense>
        <main className="flex-1">{children}</main>
      </div>
    </AdminBaseProvider>
  );
}

async function AdminSession() {
  const { user } = await getCurrentAdmin();
  return (
    <form action={logout} className="flex items-center gap-3 text-sm">
      <span className="hidden text-muted-foreground sm:inline">
        {user.email}
      </span>
      <Button type="submit" variant="outline" size="sm">
        Sair
      </Button>
    </form>
  );
}
