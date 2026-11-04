import type { CSSProperties } from "react";
import { luminance } from "@/lib/contrast";
import { fontFamilyVar } from "@/lib/font-options";
import { baseBackground, type Theme } from "@/lib/theme";
import { cardVars } from "@/lib/theme-effects";

const radius = { square: "0.25rem", rounded: "0.75rem", pill: "9999px" } as const;
// Cards acompanham o estilo do botão, mas "pill" num bloco alto vira cápsula.
const cardRadius = { square: "0.25rem", rounded: "1rem", pill: "1.5rem" } as const;

/** Tema → variáveis CSS consumidas pelos componentes da página pública. */
export function themeToStyle(theme: Theme): CSSProperties {
  const bg = theme.background;
  const base = baseBackground(theme);
  return {
    "--lt-bg":
      bg.type === "solid" ? bg.color : `linear-gradient(${bg.angle}deg, ${bg.from}, ${bg.to})`,
    "--lt-bg-base": base,
    "--lt-fg": theme.textColor,
    "--lt-accent": theme.accentColor,
    "--lt-button-bg": theme.button.bg,
    "--lt-button-fg": theme.button.text,
    "--lt-radius": radius[theme.button.radius],
    "--lt-card-radius": cardRadius[theme.button.radius],
    "--lt-font-heading": fontFamilyVar(theme.fontHeading),
    "--lt-font-body": fontFamilyVar(theme.fontBody),
    ...cardVars(theme, base, luminance(base) > 0.35),
  } as CSSProperties;
}
