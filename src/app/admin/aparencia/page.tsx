import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { requireProfile } from "@/lib/admin";
import { getPublicPage } from "@/lib/data/public-page";
import { fontVariablesClassName } from "@/lib/fonts";
import { ThemeEditor } from "./theme-editor";

export default function AppearancePage() {
  return (
    <>
      <PageHeader title="Aparência" description="Cores, fontes e efeitos da sua página. A prévia mostra como fica." />
      <Suspense fallback={<PageLoading />}>
        <Appearance />
      </Suspense>
    </>
  );
}

async function Appearance() {
  const profile = await requireProfile();
  const page = await getPublicPage(profile.slug);
  if (!page) notFound();
  return <ThemeEditor page={page} fontClassName={fontVariablesClassName} />;
}
