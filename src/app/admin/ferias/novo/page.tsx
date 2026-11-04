import { asc, eq } from "drizzle-orm";
import { Suspense } from "react";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { db } from "@/db";
import { studio } from "@/db/schema";
import { requireProfile } from "@/lib/admin";
import { createBlackout } from "../actions";
import { BlackoutForm } from "../blackout-form";
import { adminHref } from "@/lib/admin-path";

export default function NewBlackoutPage() {
  return (
    <>
      <PageHeader title="Novo período" back={{ href: adminHref("/ferias"), label: "Férias e pausas" }} />
      <Suspense fallback={<PageLoading />}>
        <NewBlackout />
      </Suspense>
    </>
  );
}

async function NewBlackout() {
  const profile = await requireProfile();
  const studios = await db
    .select({ id: studio.id, name: studio.name })
    .from(studio)
    .where(eq(studio.profileId, profile.id))
    .orderBy(asc(studio.name));
  return <BlackoutForm action={createBlackout} studios={studios} />;
}
