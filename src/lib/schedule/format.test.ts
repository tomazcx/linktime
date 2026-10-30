import { describe, expect, it } from "vitest";
import { formatDayLabel, formatLongDate } from "./format";

describe("formatDayLabel", () => {
  it("marca hoje e amanhã", () => {
    expect(formatDayLabel("2026-11-02", "2026-11-02")).toBe("Hoje · seg 02/11");
    expect(formatDayLabel("2026-11-03", "2026-11-02")).toBe("Amanhã · ter 03/11");
    expect(formatDayLabel("2026-11-04", "2026-11-02")).toBe("qua 04/11");
  });

  it("sem hoje, só a data", () => {
    expect(formatDayLabel("2026-11-02")).toBe("seg 02/11");
  });

  it("formatLongDate", () => {
    expect(formatLongDate("2026-12-20")).toBe("20 de dezembro");
  });
});
