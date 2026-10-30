import { Cormorant_Garamond, Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant-garamond",
  display: "swap",
});

// Lista curada; a Fase 3 amplia. A chave é o que fica salvo no tema.
export const FONTS = {
  inter: { label: "Inter", font: inter },
  "cormorant-garamond": { label: "Cormorant Garamond", font: cormorant },
} as const;

export type FontKey = keyof typeof FONTS;

export const fontVariablesClassName = Object.values(FONTS)
  .map((f) => f.font.variable)
  .join(" ");

export function fontFamilyVar(key: string): string {
  return key in FONTS ? `var(--font-${key})` : "var(--font-inter)";
}
