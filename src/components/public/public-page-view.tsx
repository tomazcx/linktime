import { linkClickHref } from "@/lib/clicks";
import type { PublicPage } from "@/lib/data/public-page";
import { themeToStyle } from "@/lib/theme-style";
import { cn } from "@/lib/utils";
import { Backdrop } from "./backdrop";
import { LinkButton } from "./link-button";
import { OrnamentDivider } from "./ornament";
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
  const { theme } = profile;
  const buttonStyle = theme.button.style;

  // Entrada suave: cada bloco sobe em sequência (só se o sistema permitir movimento).
  let order = 0;
  const reveal = () =>
    theme.effects.motion === "none"
      ? {}
      : { className: "motion-safe:animate-lt-rise", style: { animationDelay: `${order++ * 120}ms` } };

  return (
    <div
      style={themeToStyle(theme)}
      className={cn(
        fontClassName,
        "relative isolate flex flex-1 justify-center [background:var(--lt-bg)] font-(family-name:--lt-font-body) text-(--lt-fg)",
        className,
      )}
    >
      <Backdrop theme={theme} />
      <main className="flex w-full max-w-md flex-col gap-8 px-5 py-10">
        <div {...reveal()}>
          <div className="flex flex-col gap-4">
            <ProfileHeader profile={profile} />
            <SocialRow links={links.social} />
          </div>
        </div>

        {theme.effects.ornament !== "none" && (
          <div {...reveal()}>
            <OrnamentDivider ornament={theme.effects.ornament} />
          </div>
        )}

        <div {...reveal()}>
          <ScheduleSection
            schedule={page.schedule}
            studios={page.studios}
            today={page.today}
            buttonStyle={buttonStyle}
          />
        </div>

        {(links.highlighted.length > 0 || links.regular.length > 0) && (
          <nav aria-label="Links" {...reveal()}>
            <div className="flex flex-col gap-3">
              {links.highlighted.map((l) => (
                <LinkButton key={l.id} href={linkClickHref(l.id)} label={l.label} icon={l.icon} style={buttonStyle} highlighted />
              ))}
              {links.regular.map((l) => (
                <LinkButton key={l.id} href={linkClickHref(l.id)} label={l.label} icon={l.icon} style={buttonStyle} />
              ))}
            </div>
          </nav>
        )}
      </main>
    </div>
  );
}
