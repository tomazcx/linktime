import { defaultTheme, type Theme } from "./theme";

// Pontos de partida do editor; ela ajusta a partir daqui.
export const THEME_PRESETS: { key: string; label: string; theme: Theme }[] = [
  { key: "areia", label: "Areia", theme: defaultTheme },
  {
    key: "salvia",
    label: "Sálvia",
    theme: {
      background: { type: "gradient", from: "#e9efe4", to: "#f7f3ea", angle: 180 },
      textColor: "#24331f",
      button: { bg: "#3f5a36", text: "#ffffff", style: "soft-shadow", radius: "rounded" },
      accentColor: "#8aa57a",
      fontHeading: "lora",
      fontBody: "nunito",
    },
  },
  {
    key: "terracota",
    label: "Terracota",
    theme: {
      background: { type: "solid", color: "#f6e9de" },
      textColor: "#3b2219",
      button: { bg: "#a4492a", text: "#ffffff", style: "filled", radius: "pill" },
      accentColor: "#d98b5f",
      fontHeading: "fraunces",
      fontBody: "dm-sans",
    },
  },
  {
    key: "lavanda",
    label: "Lavanda",
    theme: {
      background: { type: "gradient", from: "#f1ecfa", to: "#fbf6f1", angle: 160 },
      textColor: "#2e2540",
      button: { bg: "#5e4b8b", text: "#ffffff", style: "filled", radius: "rounded" },
      accentColor: "#b59fd8",
      fontHeading: "playfair-display",
      fontBody: "quicksand",
    },
  },
  {
    key: "oceano",
    label: "Oceano",
    theme: {
      background: { type: "solid", color: "#eef5f6" },
      textColor: "#123139",
      button: { bg: "#1f5f6b", text: "#ffffff", style: "outline", radius: "pill" },
      accentColor: "#5fa8b4",
      fontHeading: "josefin-sans",
      fontBody: "inter",
    },
  },
  {
    key: "noite",
    label: "Noite",
    theme: {
      background: { type: "gradient", from: "#1d1b2a", to: "#2c2438", angle: 180 },
      textColor: "#f3eee6",
      button: { bg: "#e7c9a0", text: "#1d1b2a", style: "filled", radius: "pill" },
      accentColor: "#e7c9a0",
      fontHeading: "cormorant-garamond",
      fontBody: "inter",
    },
  },
];
