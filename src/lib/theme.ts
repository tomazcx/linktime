import { z } from "zod";
import { FONT_KEYS } from "./font-options";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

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
});

export type Theme = z.infer<typeof themeSchema>;

export const defaultTheme: Theme = {
  background: { type: "solid", color: "#f4efe6" },
  textColor: "#2f3a2f",
  button: { bg: "#5f714d", text: "#ffffff", style: "filled", radius: "pill" },
  accentColor: "#c97b4a",
  fontHeading: "cormorant-garamond",
  fontBody: "inter",
};
