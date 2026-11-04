import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteButton } from "@/components/admin/delete-button";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { db } from "@/db";
import { link } from "@/db/schema";
import { requireProfile } from "@/lib/admin";
import { utcToZonedLocal } from "@/lib/schedule/dates";
import { deleteLink, updateLink } from "../actions";
import { LinkForm } from "../link-form";
import { adminHref } from "@/lib/admin-path";

export default function EditLinkPage({ params }: PageProps<"/admin/links/[id]">) {
  return (
    <>
      <PageHeader title="Editar link" back={{ href: adminHref("/links"), label: "Links" }} />
      <Suspense fallback={<PageLoading />}>
        <EditLink params={params} />
      </Suspense>
    </>
  );
}

async function EditLink({ params }: Pick<PageProps<"/admin/links/[id]">, "params">) {
  const { id } = await params;
  const profile = await requireProfile();
  const [l] = await db
    .select()
    .from(link)
    .where(and(eq(link.id, id), eq(link.profileId, profile.id)))
    .catch(() => []);
  if (!l) notFound();

  return (
    <div className="flex flex-col gap-8">
      <LinkForm
        action={updateLink.bind(null, l.id)}
        defaultValues={{
          ...l,
          startsAt: l.startsAt ? utcToZonedLocal(l.startsAt, profile.timezone) : null,
          endsAt: l.endsAt ? utcToZonedLocal(l.endsAt, profile.timezone) : null,
        }}
      />
      <DeleteButton
        action={deleteLink.bind(null, l.id)}
        confirmMessage={`Excluir o link “${l.label}”?`}
        label="Excluir link"
      />
    </div>
  );
}
