import { describe, expect, it } from "vitest";
import { groupVisibleLinks, type LinkRow } from "./links";

const now = new Date("2026-11-02T15:00:00Z");

function link(overrides: Partial<LinkRow> & Pick<LinkRow, "id">): LinkRow {
  return {
    kind: "BUTTON",
    label: overrides.id,
    url: "https://example.com",
    icon: null,
    position: 0,
    highlighted: false,
    startsAt: null,
    endsAt: null,
    active: true,
    ...overrides,
  };
}

describe("groupVisibleLinks", () => {
  it("separa sociais, destaques e demais, ordenando por posição", () => {
    const result = groupVisibleLinks(
      [
        link({ id: "b2", position: 3 }),
        link({ id: "ig", kind: "SOCIAL", position: 0 }),
        link({ id: "h1", highlighted: true, position: 2 }),
        link({ id: "b1", position: 1 }),
      ],
      now,
    );
    expect(result.social.map((l) => l.id)).toEqual(["ig"]);
    expect(result.highlighted.map((l) => l.id)).toEqual(["h1"]);
    expect(result.regular.map((l) => l.id)).toEqual(["b1", "b2"]);
  });

  it("esconde inativos e fora da janela de exibição", () => {
    const result = groupVisibleLinks(
      [
        link({ id: "inativo", active: false }),
        link({ id: "futuro", startsAt: new Date("2026-11-03T00:00:00Z") }),
        link({ id: "expirado", endsAt: new Date("2026-11-02T15:00:00Z") }),
        link({
          id: "no-ar",
          startsAt: new Date("2026-11-01T00:00:00Z"),
          endsAt: new Date("2026-11-10T00:00:00Z"),
        }),
      ],
      now,
    );
    expect(result.regular.map((l) => l.id)).toEqual(["no-ar"]);
  });
});
