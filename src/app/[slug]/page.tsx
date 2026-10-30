import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LinkButton } from "@/components/public/link-button";
import { ProfileHeader } from "@/components/public/profile-header";
import { ScheduleSection } from "@/components/public/schedule-section";
import { SocialRow } from "@/components/public/social-row";
import { getPublicPage } from "@/lib/data/public-page";
import { fontVariablesClassName } from "@/lib/fonts";
import { themeToStyle } from "@/lib/theme-style";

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

  const { profile, links } = page;
  const buttonStyle = profile.theme.button.style;

  return (
    <div
      style={themeToStyle(profile.theme)}
      className={`${fontVariablesClassName} flex flex-1 justify-center [background:var(--lt-bg)] font-(family-name:--lt-font-body) text-(--lt-fg)`}
    >
      <main className="flex w-full max-w-md flex-col gap-8 px-5 py-10">
        <div className="flex flex-col gap-4">
          <ProfileHeader profile={profile} />
          <SocialRow links={links.social} />
        </div>

        <ScheduleSection
          schedule={page.schedule}
          studios={page.studios}
          today={page.today}
          buttonStyle={buttonStyle}
        />

        {(links.highlighted.length > 0 || links.regular.length > 0) && (
          <nav aria-label="Links" className="flex flex-col gap-3">
            {links.highlighted.map((l) => (
              <LinkButton key={l.id} href={l.url} label={l.label} icon={l.icon} style={buttonStyle} highlighted />
            ))}
            {links.regular.map((l) => (
              <LinkButton key={l.id} href={l.url} label={l.label} icon={l.icon} style={buttonStyle} />
            ))}
          </nav>
        )}
      </main>
    </div>
  );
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
