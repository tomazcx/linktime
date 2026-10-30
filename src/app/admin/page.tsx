import { Suspense } from "react";
import { getCurrentAdmin } from "@/lib/session";

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Carregando…</p>}>
      <AdminHome />
    </Suspense>
  );
}

async function AdminHome() {
  const { profile } = await getCurrentAdmin();
  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold">Olá, {profile.displayName}</h1>
      <p className="text-muted-foreground">
        Sua página: <code>/{profile.slug}</code>
      </p>
    </section>
  );
}
