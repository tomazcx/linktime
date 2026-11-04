import { baseBackground, type Theme } from "./theme";
import { GLOW_MAX_MIX } from "./theme-effects";

// WCAG 2.x: https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio
export function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Mínimo AA para texto normal. */
export const MIN_CONTRAST = 4.5;

/** Mistura `b` sobre `a` na proporção `t` (0–1). */
export function mixHex(a: string, b: string, t: number): string {
  const ch = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return `#${[1, 3, 5]
    .map((i) => Math.round(ch(a, i) * (1 - t) + ch(b, i) * t).toString(16).padStart(2, "0"))
    .join("")}`;
}

export type ContrastWarning = { target: "text" | "button" | "glow"; ratio: number; message: string };

/** Avisos (não bloqueiam o save) para combinações difíceis de ler. */
export function themeContrastWarnings(theme: Theme): ContrastWarning[] {
  const bg = theme.background;
  const backgrounds = bg.type === "solid" ? [bg.color] : [bg.from, bg.to];
  const worstOnBackground = (fg: string) => Math.min(...backgrounds.map((b) => contrastRatio(fg, b)));

  const warnings: ContrastWarning[] = [];

  const text = worstOnBackground(theme.textColor);
  if (text < MIN_CONTRAST) {
    warnings.push({ target: "text", ratio: text, message: "O texto pode ficar difícil de ler sobre o fundo." });
  }

  // Botão contorno não tem preenchimento: o texto dele é a cor do texto sobre o fundo.
  const button =
    theme.button.style === "outline" ? text : contrastRatio(theme.button.text, theme.button.bg);
  if (theme.button.style !== "outline" && button < MIN_CONTRAST) {
    warnings.push({
      target: "button",
      ratio: button,
      message: "O texto dos botões pode ficar difícil de ler sobre a cor do botão.",
    });
  }

  // Luz ambiente tinge o fundo com o destaque/botão; confere o pior ponto.
  if (theme.effects.glow !== "none") {
    const base = baseBackground(theme);
    const glow = Math.min(
      ...[theme.accentColor, theme.button.bg].map((c) => contrastRatio(theme.textColor, mixHex(base, c, GLOW_MAX_MIX))),
    );
    if (glow < MIN_CONTRAST && text >= MIN_CONTRAST) {
      warnings.push({
        target: "glow",
        ratio: glow,
        message: "A luz ambiente deixa o texto mais difícil de ler. Tente uma cor de destaque mais suave.",
      });
    }
  }

  return warnings;
}
