import { describe, expect, it } from "vitest";
import { defaultTheme, TEXTURES, type Theme } from "./theme";
import { textureStyle } from "./theme-effects";

const withTexture = (texture: Theme["effects"]["texture"], strength: Theme["effects"]["textureStrength"] = "medium") => ({
  ...defaultTheme,
  effects: { ...defaultTheme.effects, texture, textureStrength: strength },
});

describe("textureStyle", () => {
  it("sem textura não gera camada", () => {
    expect(textureStyle(withTexture("none"))).toBeNull();
  });

  it.each(TEXTURES.filter((t) => t !== "none"))("%s vira SVG na cor do texto", (texture) => {
    const style = textureStyle(withTexture(texture))!;
    expect(style.backgroundImage).toMatch(/^url\("data:image\/svg\+xml,/);
    expect(decodeURIComponent(String(style.backgroundImage))).not.toContain("undefined");
  });

  it("intensidade aumenta a opacidade, com teto", () => {
    const low = Number(textureStyle(withTexture("dots", "low"))!.opacity);
    const high = Number(textureStyle(withTexture("dots", "high"))!.opacity);
    expect(high).toBeGreaterThan(low);
    expect(high).toBeLessThanOrEqual(0.4);
  });
});
