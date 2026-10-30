import { describe, expect, it } from "vitest";
import { themeContrastWarnings } from "./contrast";
import { themeSchema } from "./theme";
import { THEME_PRESETS } from "./theme-presets";

describe.each(THEME_PRESETS)("preset $label", ({ theme }) => {
  it("é um tema válido", () => {
    expect(themeSchema.safeParse(theme).success).toBe(true);
  });

  it("passa no contraste AA", () => {
    expect(themeContrastWarnings(theme)).toEqual([]);
  });
});
