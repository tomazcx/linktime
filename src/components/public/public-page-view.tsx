import { linkClickHref } from "@/lib/clicks";
import type { PublicPage } from "@/lib/data/public-page";
import { themeToStyle } from "@/lib/theme-style";
import { cn } from "@/lib/utils";
import { LinkButton } from "./link-button";
import { ProfileHeader } from "./profile-header";
import { ScheduleSection } from "./schedule-section";
import { SocialRow } from "./social-row";

/** A página pública em si. Usada na rota /[slug] e no preview do editor de aparência. */
export function PublicPageView({
  page,
  fontClassName,
  className,
}: {
  page: PublicPage;
  fontClassName: string;
  className?: string;
}) {
  const { profile, links } = page;
  const buttonStyle = profile.theme.button.style;

  return (
    <div
      style={themeToStyle(profile.theme)}
      className={cn(
        fontClassName,
        "flex flex-1 justify-center [background:var(--lt-bg)] font-(family-name:--lt-font-body) text-(--lt-fg)",
        className,
      )}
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
              <LinkButton key={l.id} href={linkClickHref(l.id)} label={l.label} icon={l.icon} style={buttonStyle} highlighted />
            ))}
            {links.regular.map((l) => (
              <LinkButton key={l.id} href={linkClickHref(l.id)} label={l.label} icon={l.icon} style={buttonStyle} />
            ))}
          </nav>
        )}
      </main>
    </div>
  );
}
