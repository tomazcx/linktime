import { asc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { db } from "@/db";
import { studio } from "@/db/schema";
import { requireProfile } from "@/lib/admin";
import { createClassSlot } from "../actions";
import { ClassSlotForm } from "../class-slot-form";
import { adminHref } from "@/lib/admin-path";

export default function NewClassSlotPage() {
  return (
    <>
      <PageHeader title="Nova aula" back={{ href: adminHref("/grade"), label: "Grade fixa" }} />
      <Suspense fallback={<PageLoading />}>
        <NewClassSlot />
      </Suspense>
    </>
  );
}

async function NewClassSlot() {
  const profile = await requireProfile();
  const studios = await db
    .select({ id: studio.id, name: studio.name })
    .from(studio)
    .where(eq(studio.profileId, profile.id))
    .orderBy(asc(studio.name));
  if (studios.length === 0) redirect(adminHref("/estudios/novo"));

  return <ClassSlotForm action={createClassSlot} studios={studios} />;
}
