import {
  Cormorant_Garamond,
  DM_Sans,
  DM_Serif_Display,
  Fraunces,
  Inter,
  Josefin_Sans,
  Lora,
  Nunito,
  Playfair_Display,
  Poppins,
  Quicksand,
} from "next/font/google";
import type { FontKey } from "./font-options";

// Só as fontes do tema padrão são pré-carregadas; as demais baixam quando usadas.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant-garamond",
  display: "swap",
});
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap", preload: false });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap", preload: false });
const quicksand = Quicksand({ subsets: ["latin"], variable: "--font-quicksand", display: "swap", preload: false });
const josefin = Josefin_Sans({ subsets: ["latin"], variable: "--font-josefin-sans", display: "swap", preload: false });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
  preload: false,
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair-display",
  display: "swap",
  preload: false,
});
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", display: "swap", preload: false });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", preload: false });
const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif-display",
  display: "swap",
  preload: false,
});

const LOADED: Record<FontKey, { variable: string }> = {
  inter,
  "dm-sans": dmSans,
  nunito,
  quicksand,
  "josefin-sans": josefin,
  poppins,
  "cormorant-garamond": cormorant,
  "playfair-display": playfair,
  lora,
  fraunces,
  "dm-serif-display": dmSerif,
};

export const fontVariablesClassName = Object.values(LOADED)
  .map((f) => f.variable)
  .join(" ");
