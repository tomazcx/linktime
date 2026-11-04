import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { db } from "@/db";
import { blackout, studio } from "@/db/schema";
import { requireProfile } from "@/lib/admin";
import { toLocalDate } from "@/lib/schedule/dates";
import { formatLongDate } from "@/lib/schedule/format";
import { cn } from "@/lib/utils";
import { adminHref } from "@/lib/admin-path";

export default function BlackoutsPage() {
  return (
    <>
      <PageHeader
        title="Férias e pausas"
        description="Períodos sem aula. Sua página mostra um aviso no lugar das aulas."
        action={{ href: adminHref("/ferias/novo"), label: "Novo período" }}
      />
      <Suspense fallback={<PageLoading />}>
        <BlackoutList />
      </Suspense>
    </>
  );
}

async function BlackoutList() {
  const profile = await requireProfile();
  const [rows, studios] = await Promise.all([
    db
      .select()
      .from(blackout)
      .where(eq(blackout.profileId, profile.id))
      .orderBy(asc(blackout.startDate)),
    db.select({ id: studio.id, name: studio.name }).from(studio).where(eq(studio.profileId, profile.id)),
  ]);
  const today = toLocalDate(new Date(), profile.timezone);

  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">Nenhum período cadastrado.</p>;
  }

  return (
    <ul className="flex flex-col divide-y rounded-lg border">
      {rows.map((b) => {
        const past = b.endDate < today;
        const where = b.studioId ? studios.find((s) => s.id === b.studioId)?.name : "Todos os estúdios";
        return (
          <li key={b.id}>
            <Link
              href={adminHref(`/ferias/${b.id}`)}
              className={cn("flex flex-col gap-0.5 p-4 hover:bg-muted/50", past && "opacity-60")}
            >
              <span className="font-medium">
                {formatLongDate(b.startDate)} – {formatLongDate(b.endDate)}
                {past && <span className="text-xs font-normal"> · encerrado</span>}
              </span>
              <span className="text-xs text-muted-foreground">
                {[b.reason, where].filter(Boolean).join(" · ")}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
