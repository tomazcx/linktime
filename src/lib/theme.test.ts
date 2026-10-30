import { describe, expect, it } from "vitest";
import { defaultTheme, themeSchema } from "./theme";

describe("themeSchema", () => {
  it("aceita o tema padrão", () => {
    expect(themeSchema.parse(defaultTheme)).toEqual(defaultTheme);
  });

  it("rejeita cor fora do formato #rrggbb", () => {
    const result = themeSchema.safeParse({ ...defaultTheme, textColor: "red" });
    expect(result.success).toBe(false);
  });
});
