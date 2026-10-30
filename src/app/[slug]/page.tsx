import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PublicPageView } from "@/components/public/public-page-view";
import { getPublicPage } from "@/lib/data/public-page";
import { fontVariablesClassName } from "@/lib/fonts";

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublicPage(slug);
  if (!page) return { title: "Página não encontrada" };
  return {
    title: `${page.profile.displayName} · Aulas e links`,
    description: page.profile.bio ?? `Horários das aulas de ${page.profile.displayName}`,
  };
}

export default function PublicProfilePage(props: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PublicProfile params={props.params} />
    </Suspense>
  );
}

async function PublicProfile({ params }: Pick<PageProps<"/[slug]">, "params">) {
  const { slug } = await params;
  const page = await getPublicPage(slug);
  if (!page) notFound();
  return <PublicPageView page={page} fontClassName={fontVariablesClassName} />;
}

function PageSkeleton() {
  return (
    <div className="flex flex-1 justify-center bg-[#f4efe6]">
      <div className="flex w-full max-w-md animate-pulse flex-col items-center gap-4 px-5 py-10">
        <div className="size-24 rounded-full bg-black/10" />
        <div className="h-7 w-48 rounded bg-black/10" />
        <div className="h-4 w-64 rounded bg-black/10" />
      </div>
    </div>
  );
}
