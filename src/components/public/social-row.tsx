import { linkClickHref } from "@/lib/clicks";
import { Icon } from "@/lib/icons";
import type { PublicPage } from "@/lib/data/public-page";

export function SocialRow({ links }: { links: PublicPage["links"]["social"] }) {
  if (links.length === 0) return null;
  return (
    <nav aria-label="Redes sociais" className="flex flex-wrap justify-center gap-2">
      {links.map((l) => (
        <a
          key={l.id}
          href={linkClickHref(l.id)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={l.label}
          title={l.label}
          className="flex size-11 items-center justify-center rounded-full transition hover:bg-(--lt-fg)/10 focus-visible:outline-2 focus-visible:outline-(--lt-accent)"
        >
          {l.icon && <Icon name={l.icon} size={24} />}
        </a>
      ))}
    </nav>
  );
}
