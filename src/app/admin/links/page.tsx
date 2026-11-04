import { asc, eq } from "drizzle-orm";
import { Suspense } from "react";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { db } from "@/db";
import { link } from "@/db/schema";
import { requireProfile } from "@/lib/admin";
import { SortableLinks } from "./sortable-links";
import { adminHref } from "@/lib/admin-path";

export default function LinksPage() {
  return (
    <>
      <PageHeader
        title="Links"
        description="Ícones sociais e botões da sua página."
        action={{ href: adminHref("/links/novo"), label: "Novo link" }}
      />
      <Suspense fallback={<PageLoading />}>
        <LinkList />
      </Suspense>
    </>
  );
}

async function LinkList() {
  const profile = await requireProfile();
  const links = await db
    .select()
    .from(link)
    .where(eq(link.profileId, profile.id))
    .orderBy(asc(link.position));

  if (links.length === 0) {
    return <p className="text-sm text-muted-foreground">Nenhum link ainda.</p>;
  }

  return (
    <SortableLinks
      initialLinks={links.map((l) => ({
        id: l.id,
        kind: l.kind,
        label: l.label,
        url: l.url,
        icon: l.icon,
        highlighted: l.highlighted,
        active: l.active,
        scheduled: l.startsAt !== null || l.endsAt !== null,
      }))}
    />
  );
}
