export type LinkRow = {
  id: string;
  kind: "SOCIAL" | "BUTTON";
  label: string;
  url: string;
  icon: string | null;
  position: number;
  highlighted: boolean;
  startsAt: Date | null;
  endsAt: Date | null;
  active: boolean;
};

export type PublicLinks<T extends LinkRow = LinkRow> = {
  social: T[];
  highlighted: T[];
  regular: T[];
};

/** Separa os links visíveis em `now` nos grupos da página pública, na ordem definida. */
export function groupVisibleLinks<T extends LinkRow>(links: T[], now: Date): PublicLinks<T> {
  const visible = links
    .filter(
      (l) =>
        l.active &&
        (!l.startsAt || l.startsAt <= now) &&
        (!l.endsAt || l.endsAt > now),
    )
    .sort((a, b) => a.position - b.position);

  return {
    social: visible.filter((l) => l.kind === "SOCIAL"),
    highlighted: visible.filter((l) => l.kind === "BUTTON" && l.highlighted),
    regular: visible.filter((l) => l.kind === "BUTTON" && !l.highlighted),
  };
}
