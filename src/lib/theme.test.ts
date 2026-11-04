import { describe, expect, it } from "vitest";
import { defaultEffects, defaultTheme, parseTheme, themeSchema } from "./theme";

describe("themeSchema", () => {
  it("aceita o tema padrão", () => {
    expect(themeSchema.parse(defaultTheme)).toEqual(defaultTheme);
  });

  it("rejeita cor fora do formato #rrggbb", () => {
    const result = themeSchema.safeParse({ ...defaultTheme, textColor: "red" });
    expect(result.success).toBe(false);
  });

  it("rejeita efeito desconhecido", () => {
    const result = themeSchema.safeParse({ ...defaultTheme, effects: { ...defaultEffects, glow: "neon" } });
    expect(result.success).toBe(false);
  });
});

describe("parseTheme", () => {
  it("completa temas salvos antes dos efeitos", () => {
    const { effects, ...old } = defaultTheme;
    void effects;
    expect(parseTheme(old).effects).toEqual(defaultEffects);
  });

  it("completa efeitos parciais", () => {
    const theme = parseTheme({ ...defaultTheme, effects: { glow: "aurora" } });
    expect(theme.effects).toEqual({ ...defaultEffects, glow: "aurora" });
  });

  it("cai no padrão quando o tema é inválido", () => {
    expect(parseTheme({ nada: true })).toEqual(defaultTheme);
  });
});
