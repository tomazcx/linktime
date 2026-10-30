import { describe, expect, it } from "vitest";
import { contrastRatio, themeContrastWarnings } from "./contrast";
import { defaultTheme, type Theme } from "./theme";

describe("contrastRatio", () => {
  it("preto no branco é 21:1", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
  });

  it("é simétrico", () => {
    expect(contrastRatio("#5f714d", "#ffffff")).toBeCloseTo(contrastRatio("#ffffff", "#5f714d"), 5);
  });

  it("verde padrão com branco passa AA (≥ 4,5)", () => {
    expect(contrastRatio("#5f714d", "#ffffff")).toBeGreaterThan(4.5);
    expect(contrastRatio("#7d8f69", "#ffffff")).toBeLessThan(4.5);
  });
});

describe("themeContrastWarnings", () => {
  it("tema padrão não tem avisos", () => {
    expect(themeContrastWarnings(defaultTheme)).toEqual([]);
  });

  it("avisa texto ilegível no fundo", () => {
    const t: Theme = { ...defaultTheme, textColor: "#eeeeee", background: { type: "solid", color: "#ffffff" } };
    expect(themeContrastWarnings(t).map((w) => w.target)).toContain("text");
  });

  it("em gradiente, usa o pior dos dois extremos", () => {
    const t: Theme = {
      ...defaultTheme,
      textColor: "#000000",
      background: { type: "gradient", from: "#ffffff", to: "#111111", angle: 180 },
    };
    expect(themeContrastWarnings(t).map((w) => w.target)).toContain("text");
  });

  it("avisa texto do botão ilegível no botão", () => {
    const t: Theme = { ...defaultTheme, button: { ...defaultTheme.button, bg: "#ffff00", text: "#ffffff" } };
    expect(themeContrastWarnings(t).map((w) => w.target)).toContain("button");
  });

  it("botão contorno usa a cor do texto sobre o fundo, não a do botão", () => {
    const t: Theme = {
      ...defaultTheme,
      button: { ...defaultTheme.button, style: "outline", bg: "#ffff00", text: "#ffffff" },
    };
    expect(themeContrastWarnings(t).map((w) => w.target)).not.toContain("button");
  });
});
