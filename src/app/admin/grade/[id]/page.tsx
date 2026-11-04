import { and, asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteButton } from "@/components/admin/delete-button";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { db } from "@/db";
import { classSlot, studio } from "@/db/schema";
import { requireProfile } from "@/lib/admin";
import { deleteClassSlot, updateClassSlot } from "../actions";
import { ClassSlotForm } from "../class-slot-form";
import { adminHref } from "@/lib/admin-path";

export default function EditClassSlotPage({ params }: PageProps<"/admin/grade/[id]">) {
  return (
    <>
      <PageHeader title="Editar aula" back={{ href: adminHref("/grade"), label: "Grade fixa" }} />
      <Suspense fallback={<PageLoading />}>
        <EditClassSlot params={params} />
      </Suspense>
    </>
  );
}

async function EditClassSlot({ params }: Pick<PageProps<"/admin/grade/[id]">, "params">) {
  const { id } = await params;
  const profile = await requireProfile();
  const [[slot], studios] = await Promise.all([
    db
      .select()
      .from(classSlot)
      .where(and(eq(classSlot.id, id), eq(classSlot.profileId, profile.id)))
      .catch(() => []),
    db
      .select({ id: studio.id, name: studio.name })
      .from(studio)
      .where(eq(studio.profileId, profile.id))
      .orderBy(asc(studio.name)),
  ]);
  if (!slot) notFound();

  return (
    <div className="flex flex-col gap-8">
      <ClassSlotForm action={updateClassSlot.bind(null, slot.id)} studios={studios} defaultValues={slot} />
      <DeleteButton
        action={deleteClassSlot.bind(null, slot.id)}
        confirmMessage="Excluir esta aula da grade? Cancelamentos e alterações dela também serão apagados."
        label="Excluir aula"
      />
    </div>
  );
}
