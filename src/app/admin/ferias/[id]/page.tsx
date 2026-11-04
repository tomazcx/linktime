import { and, asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteButton } from "@/components/admin/delete-button";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { db } from "@/db";
import { blackout, studio } from "@/db/schema";
import { requireProfile } from "@/lib/admin";
import { deleteBlackout, updateBlackout } from "../actions";
import { BlackoutForm } from "../blackout-form";
import { adminHref } from "@/lib/admin-path";

export default function EditBlackoutPage({ params }: PageProps<"/admin/ferias/[id]">) {
  return (
    <>
      <PageHeader title="Editar período" back={{ href: adminHref("/ferias"), label: "Férias e pausas" }} />
      <Suspense fallback={<PageLoading />}>
        <EditBlackout params={params} />
      </Suspense>
    </>
  );
}

async function EditBlackout({ params }: Pick<PageProps<"/admin/ferias/[id]">, "params">) {
  const { id } = await params;
  const profile = await requireProfile();
  const [[b], studios] = await Promise.all([
    db
      .select()
      .from(blackout)
      .where(and(eq(blackout.id, id), eq(blackout.profileId, profile.id)))
      .catch(() => []),
    db
      .select({ id: studio.id, name: studio.name })
      .from(studio)
      .where(eq(studio.profileId, profile.id))
      .orderBy(asc(studio.name)),
  ]);
  if (!b) notFound();

  return (
    <div className="flex flex-col gap-8">
      <BlackoutForm action={updateBlackout.bind(null, b.id)} studios={studios} defaultValues={b} />
      <DeleteButton
        action={deleteBlackout.bind(null, b.id)}
        confirmMessage="Excluir este período? As aulas voltam a aparecer na sua página."
        label="Excluir período"
      />
    </div>
  );
}
