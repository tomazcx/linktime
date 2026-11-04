import { asc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { db } from "@/db";
import { studio } from "@/db/schema";
import { requireProfile } from "@/lib/admin";
import { toLocalDate } from "@/lib/schedule/dates";
import { createExtraClass } from "../../actions";
import { ExtraClassForm } from "../../occurrence-forms";
import { adminHref } from "@/lib/admin-path";

export default function NewExtraClassPage({ searchParams }: PageProps<"/admin/agenda/extra/nova">) {
  return (
    <>
      <PageHeader
        title="Aula extra"
        description="Uma aula avulsa, fora da grade fixa. Aparece mesmo durante as férias."
        back={{ href: adminHref(), label: "Próximos dias" }}
      />
      <Suspense fallback={<PageLoading />}>
        <NewExtraClass searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function NewExtraClass({ searchParams }: Pick<PageProps<"/admin/agenda/extra/nova">, "searchParams">) {
  const profile = await requireProfile();
  const { date } = await searchParams;
  const studios = await db
    .select({ id: studio.id, name: studio.name })
    .from(studio)
    .where(eq(studio.profileId, profile.id))
    .orderBy(asc(studio.name));
  if (studios.length === 0) redirect(adminHref("/estudios/novo"));

  const initialDate =
    typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : toLocalDate(new Date(), profile.timezone);

  return <ExtraClassForm action={createExtraClass} studios={studios} defaultValues={{ date: initialDate }} />;
}
