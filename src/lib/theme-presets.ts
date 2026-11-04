import { defaultEffects, defaultTheme, type Theme, type ThemeEffects } from "./theme";

const fx = (effects: Partial<ThemeEffects>): ThemeEffects => ({ ...defaultEffects, ...effects });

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
      effects: fx({ texture: "leaves", textureStrength: "low", glow: "mist", ornament: "leaf", cards: "glass", motion: "breathe" }),
    },
  },
  {
    key: "matcha",
    label: "Matcha",
    theme: {
      background: { type: "solid", color: "#eef0e2" },
      textColor: "#263222",
      button: { bg: "#56663a", text: "#ffffff", style: "filled", radius: "pill" },
      accentColor: "#b4c283",
      fontHeading: "dm-serif-display",
      fontBody: "nunito",
      effects: fx({ texture: "paper", glow: "aurora", avatarFrame: "arch", ornament: "leaf", cards: "paper", motion: "breathe" }),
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
      effects: fx({ texture: "paper", glow: "sunrise", avatarFrame: "arch", ornament: "sun", cards: "paper", motion: "gentle" }),
    },
  },
  {
    key: "entardecer",
    label: "Entardecer",
    theme: {
      background: { type: "gradient", from: "#fbe6d6", to: "#f2d6e2", angle: 170 },
      textColor: "#3a2230",
      button: { bg: "#93405a", text: "#ffffff", style: "soft-shadow", radius: "pill" },
      accentColor: "#f0a37a",
      fontHeading: "playfair-display",
      fontBody: "quicksand",
      effects: fx({ glow: "sunrise", avatarFrame: "organic", ornament: "sun", cards: "glass", motion: "breathe" }),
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
      effects: fx({ texture: "dots", textureStrength: "low", glow: "aurora", avatarFrame: "organic", ornament: "lotus", cards: "glass", motion: "breathe" }),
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
      effects: fx({ texture: "waves", glow: "mist", avatarFrame: "circle", ornament: "wave", cards: "outline", motion: "gentle" }),
    },
  },
  {
    key: "zen",
    label: "Zen",
    theme: {
      background: { type: "solid", color: "#ecebe6" },
      textColor: "#2b2b28",
      button: { bg: "#3d3d38", text: "#ffffff", style: "filled", radius: "square" },
      accentColor: "#b3a385",
      fontHeading: "josefin-sans",
      fontBody: "dm-sans",
      effects: fx({ texture: "ripples", avatarFrame: "circle", cards: "outline", motion: "gentle" }),
    },
  },
  {
    key: "noite",
    label: "Lua",
    theme: {
      background: { type: "gradient", from: "#1d1b2a", to: "#2c2438", angle: 180 },
      textColor: "#f3eee6",
      button: { bg: "#e7c9a0", text: "#1d1b2a", style: "filled", radius: "pill" },
      accentColor: "#e7c9a0",
      fontHeading: "cormorant-garamond",
      fontBody: "inter",
      effects: fx({ texture: "dots", textureStrength: "low", glow: "halo", avatarFrame: "halo", ornament: "moon", cards: "glass", motion: "breathe" }),
    },
  },
];
