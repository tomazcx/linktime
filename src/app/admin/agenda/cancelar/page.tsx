import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { requireProfile } from "@/lib/admin";
import { toLocalDate } from "@/lib/schedule/dates";
import { formatDayLabel } from "@/lib/schedule/format";
import { cancelOccurrence } from "../actions";
import { loadOccurrence } from "../occurrence";
import { CancelOccurrenceForm } from "../occurrence-forms";
import { adminHref } from "@/lib/admin-path";

export default function CancelOccurrencePage({ searchParams }: PageProps<"/admin/agenda/cancelar">) {
  return (
    <>
      <PageHeader title="Cancelar aula" back={{ href: adminHref(), label: "Próximos dias" }} />
      <Suspense fallback={<PageLoading />}>
        <CancelOccurrence searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CancelOccurrence({ searchParams }: Pick<PageProps<"/admin/agenda/cancelar">, "searchParams">) {
  const profile = await requireProfile();
  const occurrence = await loadOccurrence(profile.id, await searchParams);
  if (!occurrence) notFound();
  const { ref, effective } = occurrence;

  return (
    <div className="flex flex-col gap-6">
      <p className="rounded-lg border p-4">
        <span className="font-medium">
          {effective.startTime} · {effective.title}
        </span>
        <br />
        <span className="text-sm text-muted-foreground">{formatDayLabel(ref.date, toLocalDate(new Date(), profile.timezone))}</span>
      </p>
      <p className="text-sm text-muted-foreground">
        A aula continua aparecendo na sua página, riscada, para os alunos saberem que não vai ter. Só este dia é
        afetado.
      </p>
      <CancelOccurrenceForm action={cancelOccurrence.bind(null, ref)} />
    </div>
  );
}
