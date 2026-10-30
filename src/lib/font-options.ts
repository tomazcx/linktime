// Fontes curadas para o tema. A chave é o que fica salvo — não renomear.
// Separado de fonts.ts (next/font) para poder ser usado em validação e testes.
export const FONT_OPTIONS = {
  inter: { label: "Inter", kind: "sans" },
  "dm-sans": { label: "DM Sans", kind: "sans" },
  nunito: { label: "Nunito", kind: "sans" },
  quicksand: { label: "Quicksand", kind: "sans" },
  "josefin-sans": { label: "Josefin Sans", kind: "sans" },
  poppins: { label: "Poppins", kind: "sans" },
  "cormorant-garamond": { label: "Cormorant Garamond", kind: "serif" },
  "playfair-display": { label: "Playfair Display", kind: "serif" },
  lora: { label: "Lora", kind: "serif" },
  fraunces: { label: "Fraunces", kind: "serif" },
  "dm-serif-display": { label: "DM Serif Display", kind: "serif" },
} as const;

export type FontKey = keyof typeof FONT_OPTIONS;

export const FONT_KEYS = Object.keys(FONT_OPTIONS) as [FontKey, ...FontKey[]];

export function fontFamilyVar(key: string): string {
  return key in FONT_OPTIONS ? `var(--font-${key})` : "var(--font-inter)";
}
