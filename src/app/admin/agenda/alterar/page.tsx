import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { requireProfile } from "@/lib/admin";
import { toLocalDate } from "@/lib/schedule/dates";
import { formatDayLabel } from "@/lib/schedule/format";
import { changeOccurrence } from "../actions";
import { loadOccurrence } from "../occurrence";
import { ChangeOccurrenceForm } from "../occurrence-forms";
import { adminHref } from "@/lib/admin-path";

export default function ChangeOccurrencePage({ searchParams }: PageProps<"/admin/agenda/alterar">) {
  return (
    <>
      <PageHeader title="Alterar esta aula" back={{ href: adminHref(), label: "Próximos dias" }} />
      <Suspense fallback={<PageLoading />}>
        <ChangeOccurrence searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ChangeOccurrence({ searchParams }: Pick<PageProps<"/admin/agenda/alterar">, "searchParams">) {
  const profile = await requireProfile();
  const occurrence = await loadOccurrence(profile.id, await searchParams);
  if (!occurrence) notFound();
  const { ref, effective, studios, blackout } = occurrence;

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-muted-foreground">
        Vale só para <strong className="text-foreground">{formatDayLabel(ref.date, toLocalDate(new Date(), profile.timezone))}</strong>. A grade fixa
        continua igual nas outras semanas.
      </p>
      {blackout && (
        <p className="rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-950">
          🌴 Esta data está num período sem aulas{blackout.reason ? ` (${blackout.reason})` : ""}. Ao salvar, esta
          aula aparece na sua página mesmo assim.
        </p>
      )}
      <ChangeOccurrenceForm
        action={changeOccurrence.bind(null, ref)}
        studios={studios}
        defaultValues={effective}
      />
    </div>
  );
}
