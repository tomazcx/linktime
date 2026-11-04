import { and, asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteButton } from "@/components/admin/delete-button";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { db } from "@/db";
import { classException, studio } from "@/db/schema";
import { requireProfile } from "@/lib/admin";
import { deleteExtraClass, updateExtraClass } from "../../actions";
import { ExtraClassForm } from "../../occurrence-forms";
import { adminHref } from "@/lib/admin-path";

export default function EditExtraClassPage({ params }: PageProps<"/admin/agenda/extra/[id]">) {
  return (
    <>
      <PageHeader title="Editar aula extra" back={{ href: adminHref(), label: "Próximos dias" }} />
      <Suspense fallback={<PageLoading />}>
        <EditExtraClass params={params} />
      </Suspense>
    </>
  );
}

async function EditExtraClass({ params }: Pick<PageProps<"/admin/agenda/extra/[id]">, "params">) {
  const { id } = await params;
  const profile = await requireProfile();
  const [[extra], studios] = await Promise.all([
    db
      .select()
      .from(classException)
      .where(
        and(
          eq(classException.id, id),
          eq(classException.profileId, profile.id),
          eq(classException.type, "EXTRA"),
        ),
      )
      .catch(() => []),
    db
      .select({ id: studio.id, name: studio.name })
      .from(studio)
      .where(eq(studio.profileId, profile.id))
      .orderBy(asc(studio.name)),
  ]);
  if (!extra) notFound();

  return (
    <div className="flex flex-col gap-8">
      <ExtraClassForm
        action={updateExtraClass.bind(null, extra.id)}
        studios={studios}
        defaultValues={{
          date: extra.date,
          title: extra.title ?? "",
          startTime: extra.startTime ?? "",
          durationMin: extra.durationMin ?? 60,
          studioId: extra.studioId ?? undefined,
          notes: extra.notes,
          bookingUrlOverride: extra.bookingUrlOverride,
        }}
      />
      <DeleteButton
        action={deleteExtraClass.bind(null, extra.id)}
        confirmMessage={`Excluir a aula extra “${extra.title}”?`}
        label="Excluir aula extra"
      />
    </div>
  );
}
