import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteButton } from "@/components/admin/delete-button";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { db } from "@/db";
import { studio } from "@/db/schema";
import { requireProfile } from "@/lib/admin";
import { deleteStudio, updateStudio } from "../actions";
import { StudioForm } from "../studio-form";
import { adminHref } from "@/lib/admin-path";

export default function EditStudioPage({ params }: PageProps<"/admin/estudios/[id]">) {
  return (
    <>
      <PageHeader title="Editar estúdio" back={{ href: adminHref("/estudios"), label: "Estúdios" }} />
      <Suspense fallback={<PageLoading />}>
        <EditStudio params={params} />
      </Suspense>
    </>
  );
}

async function EditStudio({ params }: Pick<PageProps<"/admin/estudios/[id]">, "params">) {
  const { id } = await params;
  const profile = await requireProfile();
  const [s] = await db
    .select()
    .from(studio)
    .where(and(eq(studio.id, id), eq(studio.profileId, profile.id)))
    .catch(() => []); // id que não é uuid
  if (!s) notFound();

  return (
    <div className="flex flex-col gap-8">
      <StudioForm action={updateStudio.bind(null, s.id)} defaultValues={s} />
      <DeleteButton
        action={deleteStudio.bind(null, s.id)}
        confirmMessage={`Excluir o estúdio “${s.name}”?`}
        label="Excluir estúdio"
      />
    </div>
  );
}
