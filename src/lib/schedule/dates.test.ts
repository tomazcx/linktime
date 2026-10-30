import { describe, expect, it } from "vitest";
import { addDays, toLocalDate, utcToZonedLocal, weekdayOf, zonedLocalToUtc } from "./dates";

describe("datas de calendário", () => {
  it("toLocalDate respeita o fuso", () => {
    expect(toLocalDate(new Date("2026-11-03T02:00:00Z"), "America/Sao_Paulo")).toBe("2026-11-02");
    expect(toLocalDate(new Date("2026-11-03T03:00:00Z"), "America/Sao_Paulo")).toBe("2026-11-03");
  });

  it("addDays cruza mês e ano bissexto", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
  });

  it("weekdayOf", () => {
    expect(weekdayOf("2026-11-02")).toBe(1);
    expect(weekdayOf("2026-11-08")).toBe(0);
  });
});

describe("conversão datetime-local ↔ UTC", () => {
  it("São Paulo (UTC-3)", () => {
    expect(zonedLocalToUtc("2026-11-02T10:00", "America/Sao_Paulo").toISOString()).toBe(
      "2026-11-02T13:00:00.000Z",
    );
    expect(utcToZonedLocal(new Date("2026-11-02T13:00:00Z"), "America/Sao_Paulo")).toBe(
      "2026-11-02T10:00",
    );
  });

  it("fuso com horário de verão", () => {
    // Nova York: EDT (UTC-4) em julho, EST (UTC-5) em dezembro
    expect(zonedLocalToUtc("2026-07-01T09:00", "America/New_York").toISOString()).toBe(
      "2026-07-01T13:00:00.000Z",
    );
    expect(zonedLocalToUtc("2026-12-01T09:00", "America/New_York").toISOString()).toBe(
      "2026-12-01T14:00:00.000Z",
    );
  });

  it("ida e volta", () => {
    const local = "2026-03-15T23:30";
    expect(utcToZonedLocal(zonedLocalToUtc(local, "America/Sao_Paulo"), "America/Sao_Paulo")).toBe(local);
  });
});
