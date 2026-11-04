import { z } from "zod";
import { FONT_KEYS } from "./font-options";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const TEXTURES = ["none", "paper", "dots", "waves", "leaves", "ripples"] as const;
export const GLOWS = ["none", "aurora", "sunrise", "halo", "mist"] as const;
export const AVATAR_FRAMES = ["circle", "ring", "halo", "arch", "organic"] as const;
export const ORNAMENTS = ["none", "lotus", "leaf", "moon", "sun", "wave", "sparkle"] as const;
export const CARD_STYLES = ["soft", "glass", "paper", "outline"] as const;
export const MOTIONS = ["none", "gentle", "breathe"] as const;

// Campos com default: temas salvos antes dos efeitos continuam válidos.
export const effectsSchema = z.object({
  texture: z.enum(TEXTURES).default("none"),
  textureStrength: z.enum(["low", "medium", "high"]).default("medium"),
  glow: z.enum(GLOWS).default("none"),
  avatarFrame: z.enum(AVATAR_FRAMES).default("ring"),
  ornament: z.enum(ORNAMENTS).default("none"),
  cards: z.enum(CARD_STYLES).default("soft"),
  motion: z.enum(MOTIONS).default("none"),
});

export const themeSchema = z.object({
  background: z.discriminatedUnion("type", [
    z.object({ type: z.literal("solid"), color: hexColor }),
    z.object({
      type: z.literal("gradient"),
      from: hexColor,
      to: hexColor,
      angle: z.number().int().min(0).max(360),
    }),
  ]),
  textColor: hexColor,
  button: z.object({
    bg: hexColor,
    text: hexColor,
    style: z.enum(["filled", "outline", "soft-shadow"]),
    radius: z.enum(["square", "rounded", "pill"]),
  }),
  accentColor: hexColor,
  fontHeading: z.enum(FONT_KEYS),
  fontBody: z.enum(FONT_KEYS),
  // prefault: o objeto ausente passa pelo schema e ganha os defaults de cada campo.
  effects: effectsSchema.prefault({}),
});

export type Theme = z.infer<typeof themeSchema>;
export type ThemeEffects = Theme["effects"];

export const defaultEffects: ThemeEffects = effectsSchema.parse({});

export const defaultTheme: Theme = {
  background: { type: "solid", color: "#f4efe6" },
  textColor: "#2f3a2f",
  button: { bg: "#5f714d", text: "#ffffff", style: "filled", radius: "pill" },
  accentColor: "#c97b4a",
  fontHeading: "cormorant-garamond",
  fontBody: "inter",
  effects: { ...defaultEffects, texture: "paper", textureStrength: "low", glow: "halo", ornament: "leaf", motion: "gentle" },
};

/** Tema vindo do banco: completa campos novos e cai no padrão se estiver corrompido. */
export function parseTheme(raw: unknown): Theme {
  const parsed = themeSchema.safeParse(raw);
  return parsed.success ? parsed.data : defaultTheme;
}

/** Cor base do fundo (a sólida ou o início do degradê). */
export function baseBackground(theme: Theme): string {
  return theme.background.type === "solid" ? theme.background.color : theme.background.from;
}
