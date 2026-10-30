import { describe, expect, it } from "vitest";
import {
  resolveSchedule,
  type BlackoutInput,
  type ExceptionInput,
  type SlotInput,
  type StudioInput,
} from "./resolve-schedule";

// 2026-11-02 é segunda-feira.
const TZ = "America/Sao_Paulo";
const MONDAY_NOON_SP = new Date("2026-11-02T15:00:00Z"); // 12:00 em São Paulo

const lotus: StudioInput = {
  id: "lotus",
  name: "Estúdio Lótus",
  color: "#7d8f69",
  bookingUrl: "https://lotus.example/agendar",
  address: "Rua A, 1",
  mapsUrl: null,
};
const prana: StudioInput = {
  id: "prana",
  name: "Espaço Prana",
  color: "#c97b4a",
  bookingUrl: "https://prana.example/agendar",
  address: null,
  mapsUrl: null,
};
const studios = [lotus, prana];

function slot(overrides: Partial<SlotInput> & Pick<SlotInput, "id" | "weekday">): SlotInput {
  return {
    studioId: "lotus",
    startTime: "07:00:00",
    durationMin: 60,
    title: "Hatha",
    level: null,
    notes: null,
    bookingUrlOverride: null,
    active: true,
    ...overrides,
  };
}

function exception(
  overrides: Partial<ExceptionInput> & Pick<ExceptionInput, "id" | "date" | "type">,
): ExceptionInput {
  return {
    classSlotId: null,
    startTime: null,
    durationMin: null,
    title: null,
    studioId: null,
    notes: null,
    bookingUrlOverride: null,
    reason: null,
    ...overrides,
  };
}

function blackout(
  overrides: Partial<BlackoutInput> & Pick<BlackoutInput, "id" | "startDate" | "endDate">,
): BlackoutInput {
  return { reason: null, studioId: null, ...overrides };
}

function run(input: {
  slots?: SlotInput[];
  exceptions?: ExceptionInput[];
  blackouts?: BlackoutInput[];
  now?: Date;
  days?: number;
  includeBlackedOut?: boolean;
}) {
  return resolveSchedule({
    studios,
    slots: input.slots ?? [],
    exceptions: input.exceptions ?? [],
    blackouts: input.blackouts ?? [],
    now: input.now ?? MONDAY_NOON_SP,
    days: input.days ?? 7,
    timezone: TZ,
    includeBlackedOut: input.includeBlackedOut,
  });
}

describe("resolveSchedule", () => {
  it("gera ocorrências semanais nos dias certos, a partir de hoje no fuso", () => {
    const { days } = run({
      slots: [slot({ id: "seg", weekday: 1 }), slot({ id: "qua", weekday: 3, startTime: "18:30:00" })],
    });

    expect(days.map((d) => d.date)).toEqual(["2026-11-02", "2026-11-04"]);
    expect(days[0].weekday).toBe(1);
    expect(days[0].occurrences[0]).toMatchObject({
      slotId: "seg",
      date: "2026-11-02",
      startTime: "07:00",
      durationMin: 60,
      title: "Hatha",
      status: "SCHEDULED",
      kind: "REGULAR",
      studio: lotus,
      bookingUrl: lotus.bookingUrl,
    });
    expect(days[1].occurrences[0].startTime).toBe("18:30");
  });

  it("usa o dia local do fuso, não o UTC, na virada do dia", () => {
    // 02:00 UTC de terça = 23:00 de segunda em São Paulo
    const lateMonday = new Date("2026-11-03T02:00:00Z");
    const { days } = run({ slots: [slot({ id: "seg", weekday: 1 })], now: lateMonday, days: 1 });

    expect(days.map((d) => d.date)).toEqual(["2026-11-02"]);
  });

  it("repete o mesmo slot em semanas diferentes dentro da janela", () => {
    const { days } = run({ slots: [slot({ id: "seg", weekday: 1 })], days: 14 });
    expect(days.map((d) => d.date)).toEqual(["2026-11-02", "2026-11-09"]);
  });

  it("cruza virada de mês e de ano", () => {
    const { days } = run({
      slots: [slot({ id: "qui", weekday: 4 })],
      now: new Date("2026-12-28T15:00:00Z"), // segunda
      days: 7,
    });
    expect(days.map((d) => d.date)).toEqual(["2026-12-31"]);

    const next = run({
      slots: [slot({ id: "sex", weekday: 5 })],
      now: new Date("2026-12-28T15:00:00Z"),
      days: 7,
    });
    expect(next.days.map((d) => d.date)).toEqual(["2027-01-01"]);
  });

  it("ignora slots inativos", () => {
    const { days } = run({ slots: [slot({ id: "seg", weekday: 1, active: false })] });
    expect(days).toEqual([]);
  });

  it("ordena as aulas do dia por horário", () => {
    const { days } = run({
      slots: [
        slot({ id: "noite", weekday: 1, startTime: "19:00:00" }),
        slot({ id: "manha", weekday: 1, startTime: "07:00:00" }),
      ],
      days: 1,
    });
    expect(days[0].occurrences.map((o) => o.slotId)).toEqual(["manha", "noite"]);
  });

  describe("link de agendamento", () => {
    it("usa o override do slot quando existe", () => {
      const { days } = run({
        slots: [slot({ id: "seg", weekday: 1, bookingUrlOverride: "https://slot.example" })],
        days: 1,
      });
      expect(days[0].occurrences[0].bookingUrl).toBe("https://slot.example");
    });

    it("override da exceção ganha do override do slot", () => {
      const { days } = run({
        slots: [slot({ id: "seg", weekday: 1, bookingUrlOverride: "https://slot.example" })],
        exceptions: [
          exception({
            id: "e1",
            classSlotId: "seg",
            date: "2026-11-02",
            type: "CHANGED",
            bookingUrlOverride: "https://exc.example",
          }),
        ],
        days: 1,
      });
      expect(days[0].occurrences[0].bookingUrl).toBe("https://exc.example");
    });
  });

  describe("CANCELED", () => {
    it("mantém a aula visível como cancelada, com o motivo", () => {
      const { days } = run({
        slots: [slot({ id: "seg", weekday: 1 })],
        exceptions: [
          exception({ id: "e1", classSlotId: "seg", date: "2026-11-02", type: "CANCELED", reason: "Feriado" }),
        ],
        days: 1,
      });
      expect(days[0].occurrences[0]).toMatchObject({
        status: "CANCELED",
        cancelReason: "Feriado",
        exceptionId: "e1",
      });
    });

    it("só afeta a data indicada", () => {
      const { days } = run({
        slots: [slot({ id: "seg", weekday: 1 })],
        exceptions: [exception({ id: "e1", classSlotId: "seg", date: "2026-11-02", type: "CANCELED" })],
        days: 14,
      });
      expect(days.map((d) => d.occurrences[0].status)).toEqual(["CANCELED", "SCHEDULED"]);
    });

    it("ignora exceção de slot inexistente ou inativo", () => {
      const { days } = run({
        slots: [slot({ id: "inativo", weekday: 1, active: false })],
        exceptions: [
          exception({ id: "e1", classSlotId: "inativo", date: "2026-11-02", type: "CANCELED" }),
          exception({ id: "e2", classSlotId: "fantasma", date: "2026-11-02", type: "CHANGED" }),
        ],
      });
      expect(days).toEqual([]);
    });

    it("ignora exceção numa data em que o slot não acontece", () => {
      const { days } = run({
        slots: [slot({ id: "seg", weekday: 1 })],
        exceptions: [exception({ id: "e1", classSlotId: "seg", date: "2026-11-03", type: "CANCELED" })],
        days: 2,
      });
      expect(days).toHaveLength(1);
      expect(days[0].occurrences[0].status).toBe("SCHEDULED");
    });
  });

  describe("CHANGED", () => {
    it("substitui só os campos informados naquela data", () => {
      const { days } = run({
        slots: [slot({ id: "seg", weekday: 1, notes: "Traga tapete" })],
        exceptions: [
          exception({
            id: "e1",
            classSlotId: "seg",
            date: "2026-11-02",
            type: "CHANGED",
            startTime: "08:00:00",
            studioId: "prana",
          }),
        ],
        days: 1,
      });
      expect(days[0].occurrences[0]).toMatchObject({
        kind: "CHANGED",
        status: "SCHEDULED",
        startTime: "08:00",
        durationMin: 60,
        title: "Hatha",
        notes: "Traga tapete",
        studio: prana,
        bookingUrl: prana.bookingUrl,
      });
    });

    it("reordena o dia pelo novo horário", () => {
      const { days } = run({
        slots: [
          slot({ id: "a", weekday: 1, startTime: "07:00:00" }),
          slot({ id: "b", weekday: 1, startTime: "09:00:00" }),
        ],
        exceptions: [
          exception({ id: "e1", classSlotId: "a", date: "2026-11-02", type: "CHANGED", startTime: "10:00:00" }),
        ],
        days: 1,
      });
      expect(days[0].occurrences.map((o) => o.slotId)).toEqual(["b", "a"]);
    });
  });

  describe("EXTRA", () => {
    it("adiciona uma aula avulsa", () => {
      const { days } = run({
        exceptions: [
          exception({
            id: "x1",
            date: "2026-11-07",
            type: "EXTRA",
            startTime: "09:00:00",
            durationMin: 90,
            title: "Yin",
            studioId: "lotus",
          }),
        ],
      });
      expect(days).toHaveLength(1);
      expect(days[0].occurrences[0]).toMatchObject({
        exceptionId: "x1",
        slotId: null,
        kind: "EXTRA",
        status: "SCHEDULED",
        date: "2026-11-07",
        startTime: "09:00",
        durationMin: 90,
        title: "Yin",
        studio: lotus,
      });
    });

    it("ignora aula extra fora da janela ou incompleta", () => {
      const { days } = run({
        exceptions: [
          exception({ id: "x1", date: "2026-12-01", type: "EXTRA", startTime: "09:00", durationMin: 60, title: "Yin", studioId: "lotus" }),
          exception({ id: "x2", date: "2026-11-03", type: "EXTRA", title: "Sem horário", studioId: "lotus" }),
        ],
      });
      expect(days).toEqual([]);
    });
  });

  describe("bloqueios (férias)", () => {
    it("remove as aulas recorrentes no período e devolve o bloqueio", () => {
      const ferias = blackout({ id: "b1", startDate: "2026-11-03", endDate: "2026-11-05", reason: "Férias" });
      const { days, blackouts } = run({
        slots: [1, 2, 3, 4, 5, 6].map((w) => slot({ id: `d${w}`, weekday: w })),
        blackouts: [ferias],
      });
      expect(days.map((d) => d.date)).toEqual(["2026-11-02", "2026-11-06", "2026-11-07"]);
      expect(blackouts).toEqual([ferias]);
    });

    it("bloqueio por estúdio só afeta aquele estúdio", () => {
      const { days } = run({
        slots: [
          slot({ id: "lotus", weekday: 1, studioId: "lotus" }),
          slot({ id: "prana", weekday: 1, studioId: "prana", startTime: "09:00:00" }),
        ],
        blackouts: [blackout({ id: "b1", startDate: "2026-11-02", endDate: "2026-11-02", studioId: "lotus" })],
        days: 1,
      });
      expect(days[0].occurrences.map((o) => o.slotId)).toEqual(["prana"]);
    });

    it("bloqueio por estúdio usa o estúdio efetivo de uma aula alterada", () => {
      const { days } = run({
        slots: [slot({ id: "seg", weekday: 1, studioId: "prana" })],
        exceptions: [exception({ id: "e1", classSlotId: "seg", date: "2026-11-02", type: "CHANGED", studioId: "lotus" })],
        blackouts: [blackout({ id: "b1", startDate: "2026-11-02", endDate: "2026-11-02", studioId: "prana" })],
        days: 1,
      });
      expect(days[0].occurrences[0]).toMatchObject({ kind: "CHANGED", studio: lotus });
    });

    it("aula extra aparece mesmo dentro do bloqueio", () => {
      const { days } = run({
        exceptions: [
          exception({ id: "x1", date: "2026-11-04", type: "EXTRA", startTime: "09:00", durationMin: 60, title: "Yin", studioId: "lotus" }),
        ],
        blackouts: [blackout({ id: "b1", startDate: "2026-11-01", endDate: "2026-11-30" })],
      });
      expect(days.map((d) => d.occurrences[0].exceptionId)).toEqual(["x1"]);
    });

    it("aula alterada explicitamente também aparece dentro do bloqueio", () => {
      const { days } = run({
        slots: [slot({ id: "seg", weekday: 1 })],
        exceptions: [exception({ id: "e1", classSlotId: "seg", date: "2026-11-02", type: "CHANGED", startTime: "10:00" })],
        blackouts: [blackout({ id: "b1", startDate: "2026-11-01", endDate: "2026-11-30" })],
        days: 1,
      });
      expect(days[0].occurrences[0]).toMatchObject({ kind: "CHANGED", startTime: "10:00" });
    });

    it("alteração sem campos mudados fura o bloqueio sem marcar a aula como alterada", () => {
      const { days } = run({
        slots: [slot({ id: "seg", weekday: 1 })],
        exceptions: [exception({ id: "e1", classSlotId: "seg", date: "2026-11-02", type: "CHANGED" })],
        blackouts: [blackout({ id: "b1", startDate: "2026-11-01", endDate: "2026-11-30" })],
        days: 1,
      });
      expect(days[0].occurrences[0]).toMatchObject({ kind: "REGULAR", status: "SCHEDULED", exceptionId: "e1" });
    });

    it("só devolve bloqueios que tocam a janela", () => {
      const { blackouts } = run({
        blackouts: [
          blackout({ id: "antes", startDate: "2026-10-01", endDate: "2026-11-01" }),
          blackout({ id: "dentro", startDate: "2026-11-08", endDate: "2026-11-20" }),
          blackout({ id: "depois", startDate: "2026-11-09", endDate: "2026-11-20" }),
        ],
      });
      expect(blackouts.map((b) => b.id)).toEqual(["dentro"]);
    });
  });

  describe("visão do admin (includeBlackedOut)", () => {
    it("mantém as aulas escondidas pelo bloqueio, marcadas com o bloqueio", () => {
      const { days } = run({
        slots: [slot({ id: "seg", weekday: 1 })],
        blackouts: [blackout({ id: "b1", startDate: "2026-11-02", endDate: "2026-11-02", reason: "Férias" })],
        days: 1,
        includeBlackedOut: true,
      });
      expect(days[0].occurrences[0]).toMatchObject({
        slotId: "seg",
        status: "BLACKED_OUT",
        blackoutId: "b1",
        cancelReason: "Férias",
      });
    });

    it("cancelamento explícito dentro do bloqueio continua CANCELED", () => {
      const { days } = run({
        slots: [slot({ id: "seg", weekday: 1 })],
        exceptions: [exception({ id: "e1", classSlotId: "seg", date: "2026-11-02", type: "CANCELED", reason: "Doente" })],
        blackouts: [blackout({ id: "b1", startDate: "2026-11-02", endDate: "2026-11-02" })],
        days: 1,
        includeBlackedOut: true,
      });
      expect(days[0].occurrences[0]).toMatchObject({ status: "CANCELED", cancelReason: "Doente", exceptionId: "e1" });
    });

    it("sem a opção, nada muda para a página pública", () => {
      const { days } = run({
        slots: [slot({ id: "seg", weekday: 1 })],
        blackouts: [blackout({ id: "b1", startDate: "2026-11-02", endDate: "2026-11-02" })],
        days: 1,
      });
      expect(days).toEqual([]);
    });
  });
});
