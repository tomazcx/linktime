import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { db } from "@/db";
import { studio } from "@/db/schema";
import { requireProfile } from "@/lib/admin";
import { adminHref } from "@/lib/admin-path";

export default function StudiosPage() {
  return (
    <>
      <PageHeader
        title="Estúdios"
        description="Onde você dá aula e para onde o aluno vai para agendar."
        action={{ href: adminHref("/estudios/novo"), label: "Novo estúdio" }}
      />
      <Suspense fallback={<PageLoading />}>
        <StudioList />
      </Suspense>
    </>
  );
}

async function StudioList() {
  const profile = await requireProfile();
  const studios = await db
    .select()
    .from(studio)
    .where(eq(studio.profileId, profile.id))
    .orderBy(asc(studio.name));

  if (studios.length === 0) {
    return <p className="text-sm text-muted-foreground">Nenhum estúdio ainda. Comece cadastrando um.</p>;
  }

  return (
    <ul className="flex flex-col divide-y rounded-lg border">
      {studios.map((s) => (
        <li key={s.id}>
          <Link href={adminHref(`/estudios/${s.id}`)} className="flex items-center gap-3 p-4 hover:bg-muted/50">
            <span aria-hidden className="size-3 shrink-0 rounded-full" style={{ background: s.color }} />
            <span className="flex min-w-0 flex-col">
              <span className="font-medium">{s.name}</span>
              <span className="truncate text-xs text-muted-foreground">{s.address ?? s.bookingUrl}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
