import type { CSSProperties } from "react";
import type { Theme, ThemeEffects } from "./theme";

// Efeitos visuais pré-definidos. Tudo é decorativo (aria-hidden) e desenhado com as
// cores do tema, então qualquer combinação de cores continua coerente.

// ---------- Texturas: SVG em data URI, repetido sobre o fundo ----------

type Texture = Exclude<ThemeEffects["texture"], "none">;

const TEXTURE_SVG: Record<Texture, (c: string) => string> = {
  // Grão de papel: ruído fractal pintado na cor do texto.
  paper: (c) => {
    const [r, g, b] = rgb01(c);
    return `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 1.4 -.55'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
  },
  dots: (c) =>
    `<svg xmlns='http://www.w3.org/2000/svg' width='26' height='26'><circle cx='3' cy='3' r='1.3' fill='${c}'/><circle cx='16' cy='16' r='1.3' fill='${c}'/></svg>`,
  waves: (c) =>
    `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='30'><path d='M0 15 C20 5 40 5 60 15 S100 25 120 15' fill='none' stroke='${c}' stroke-width='1.1'/></svg>`,
  leaves: (c) => {
    const leaf = "M0 0C7-11 21-11 28 0C21 11 7 11 0 0ZM0 0H28";
    return `<svg xmlns='http://www.w3.org/2000/svg' width='110' height='110'><g fill='none' stroke='${c}' stroke-width='1.1' stroke-linejoin='round'><path transform='translate(12 34) rotate(-32)' d='${leaf}'/><path transform='translate(64 82) rotate(24)' d='${leaf}'/><path transform='translate(70 22) rotate(-70) scale(.7)' d='${leaf}'/></g></svg>`;
  },
  ripples: (c) =>
    `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><g fill='none' stroke='${c}' stroke-width='1'><circle cx='110' cy='110' r='22'/><circle cx='110' cy='110' r='46'/><circle cx='110' cy='110' r='72' opacity='.6'/><circle cx='110' cy='110' r='100' opacity='.35'/></g></svg>`,
};

const TEXTURE_OPACITY: Record<Texture, number> = {
  paper: 0.22,
  dots: 0.2,
  waves: 0.16,
  leaves: 0.15,
  ripples: 0.13,
};

const STRENGTH = { low: 0.6, medium: 1, high: 1.6 } as const;

export function textureStyle(theme: Theme): CSSProperties | null {
  const { texture, textureStrength } = theme.effects;
  if (texture === "none") return null;
  return {
    backgroundImage: svgUrl(TEXTURE_SVG[texture](theme.textColor)),
    opacity: Math.min(0.4, TEXTURE_OPACITY[texture] * STRENGTH[textureStrength]),
  };
}

// ---------- Luz ambiente: gradientes suaves com as cores de destaque e do botão ----------

const tint = (cssVar: string, pct: number) => `color-mix(in srgb, var(${cssVar}) ${pct}%, transparent)`;

/** Opacidade máxima da cor de destaque na luz ambiente (usada também no aviso de contraste). */
export const GLOW_MAX_MIX = 0.45;

export const GLOW_BACKGROUND: Record<Exclude<ThemeEffects["glow"], "none">, string> = {
  aurora: [
    `radial-gradient(42% 38% at 18% 22%, ${tint("--lt-accent", 45)}, transparent 72%)`,
    `radial-gradient(40% 34% at 84% 12%, ${tint("--lt-button-bg", 32)}, transparent 72%)`,
    `radial-gradient(48% 36% at 58% 52%, ${tint("--lt-accent", 22)}, transparent 72%)`,
  ].join(","),
  sunrise: `radial-gradient(75% 58% at 50% 0%, ${tint("--lt-accent", 45)}, ${tint("--lt-accent", 16)} 48%, transparent 78%)`,
  halo: `radial-gradient(34% 24% at 50% 16%, ${tint("--lt-accent", 42)}, transparent 72%)`,
  mist: [
    `linear-gradient(to bottom, ${tint("--lt-button-bg", 18)}, transparent 22%)`,
    `linear-gradient(to top, ${tint("--lt-accent", 22)}, transparent 30%)`,
  ].join(","),
};

/** A névoa cobre a página toda; as outras luzes ficam no topo. */
export const GLOW_FULL_HEIGHT: Record<Exclude<ThemeEffects["glow"], "none">, boolean> = {
  aurora: false,
  sunrise: false,
  halo: false,
  mist: true,
};

// ---------- Cartões das aulas: variáveis CSS ----------

export function cardVars(theme: Theme, base: string, baseIsLight: boolean): Record<string, string> {
  const fg = "var(--lt-fg)";
  switch (theme.effects.cards) {
    case "glass":
      return {
        "--lt-card-bg": `color-mix(in srgb, ${base} 55%, transparent)`,
        "--lt-card-border": baseIsLight ? "rgb(255 255 255 / 0.6)" : `color-mix(in srgb, ${fg} 16%, transparent)`,
        "--lt-card-shadow": "0 8px 28px -14px rgb(0 0 0 / 0.25)",
        "--lt-card-blur": "14px",
      };
    case "paper":
      return {
        "--lt-card-bg": baseIsLight
          ? `color-mix(in srgb, ${base} 45%, #ffffff)`
          : `color-mix(in srgb, ${base} 90%, ${theme.textColor})`,
        "--lt-card-border": "transparent",
        "--lt-card-shadow": "0 1px 2px rgb(0 0 0 / 0.06), 0 10px 24px -14px rgb(0 0 0 / 0.3)",
        "--lt-card-blur": "0px",
      };
    case "outline":
      return {
        "--lt-card-bg": "transparent",
        "--lt-card-border": `color-mix(in srgb, ${fg} 28%, transparent)`,
        "--lt-card-shadow": "none",
        "--lt-card-blur": "0px",
      };
    case "soft":
      return {
        "--lt-card-bg": `color-mix(in srgb, ${fg} 4%, transparent)`,
        "--lt-card-border": `color-mix(in srgb, ${fg} 12%, transparent)`,
        "--lt-card-shadow": "none",
        "--lt-card-blur": "0px",
      };
  }
}

// ---------- util ----------

function svgUrl(svg: string) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function rgb01(hex: string): [string, string, string] {
  return [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)) as [string, string, string];
}
