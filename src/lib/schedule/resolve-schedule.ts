import { addDays, toLocalDate, weekdayOf } from "./dates";

export type StudioInput = {
  id: string;
  name: string;
  color: string;
  bookingUrl: string;
  address: string | null;
  mapsUrl: string | null;
};

export type SlotInput = {
  id: string;
  studioId: string;
  weekday: number; // 0 = domingo … 6 = sábado
  startTime: string; // "HH:mm" ou "HH:mm:ss"
  durationMin: number;
  title: string;
  level: string | null;
  notes: string | null;
  bookingUrlOverride: string | null;
  active: boolean;
};

export type ExceptionInput = {
  id: string;
  classSlotId: string | null;
  date: string; // "YYYY-MM-DD"
  type: "CANCELED" | "CHANGED" | "EXTRA";
  startTime: string | null;
  durationMin: number | null;
  title: string | null;
  studioId: string | null;
  notes: string | null;
  bookingUrlOverride: string | null;
  reason: string | null;
};

export type BlackoutInput = {
  id: string;
  startDate: string;
  endDate: string;
  reason: string | null;
  studioId: string | null;
};

export type Occurrence = {
  /** Chave estável: slot+data para recorrentes, id da exceção para extras. */
  key: string;
  slotId: string | null;
  exceptionId: string | null;
  date: string;
  startTime: string; // "HH:mm"
  durationMin: number;
  title: string;
  level: string | null;
  notes: string | null;
  studio: StudioInput;
  bookingUrl: string;
  kind: "REGULAR" | "CHANGED" | "EXTRA";
  status: "SCHEDULED" | "CANCELED";
  cancelReason: string | null;
};

export type DaySchedule = {
  date: string;
  weekday: number;
  occurrences: Occurrence[];
};

export type ResolveScheduleInput = {
  studios: StudioInput[];
  slots: SlotInput[];
  exceptions: ExceptionInput[];
  blackouts: BlackoutInput[];
  now: Date;
  days: number;
  timezone: string;
};

export type ResolvedSchedule = {
  /** Apenas dias com pelo menos uma aula (agendada ou cancelada). */
  days: DaySchedule[];
  /** Bloqueios que tocam a janela, para exibir o aviso de férias. */
  blackouts: BlackoutInput[];
};

/**
 * Regras (PLAN.md §4):
 * - CANCELED mantém a aula visível, riscada, com motivo.
 * - CHANGED substitui só os campos informados naquela data.
 * - EXTRA adiciona uma aula avulsa.
 * - Bloqueios removem apenas aulas recorrentes não alteradas; CHANGED e EXTRA são
 *   intenção explícita da professora e sempre aparecem.
 * - Link de agendamento: exceção → slot → estúdio.
 */
export function resolveSchedule(input: ResolveScheduleInput): ResolvedSchedule {
  const { studios, slots, exceptions, blackouts, now, days, timezone } = input;

  const firstDate = toLocalDate(now, timezone);
  const lastDate = addDays(firstDate, days - 1);
  const studioById = new Map(studios.map((s) => [s.id, s]));

  const exceptionBySlotDate = new Map<string, ExceptionInput>();
  for (const e of exceptions) {
    if (e.type !== "EXTRA" && e.classSlotId) exceptionBySlotDate.set(`${e.classSlotId}|${e.date}`, e);
  }

  const windowBlackouts = blackouts.filter((b) => b.startDate <= lastDate && b.endDate >= firstDate);
  const isBlackedOut = (date: string, studioId: string) =>
    windowBlackouts.some(
      (b) => b.startDate <= date && date <= b.endDate && (b.studioId === null || b.studioId === studioId),
    );

  const result: DaySchedule[] = [];

  for (let i = 0; i < days; i++) {
    const date = addDays(firstDate, i);
    const weekday = weekdayOf(date);
    const occurrences: Occurrence[] = [];

    for (const slot of slots) {
      if (!slot.active || slot.weekday !== weekday) continue;

      const exception = exceptionBySlotDate.get(`${slot.id}|${date}`);
      const changed = exception?.type === "CHANGED" ? exception : null;

      const studio = studioById.get(changed?.studioId ?? slot.studioId);
      if (!studio) continue;
      if (!changed && isBlackedOut(date, studio.id)) continue;

      const canceled = exception?.type === "CANCELED" ? exception : null;

      occurrences.push({
        key: `${slot.id}|${date}`,
        slotId: slot.id,
        exceptionId: exception?.id ?? null,
        date,
        startTime: hhmm(changed?.startTime ?? slot.startTime),
        durationMin: changed?.durationMin ?? slot.durationMin,
        title: changed?.title ?? slot.title,
        level: slot.level,
        notes: changed?.notes ?? slot.notes,
        studio,
        bookingUrl: changed?.bookingUrlOverride ?? slot.bookingUrlOverride ?? studio.bookingUrl,
        kind: changed ? "CHANGED" : "REGULAR",
        status: canceled ? "CANCELED" : "SCHEDULED",
        cancelReason: canceled?.reason ?? null,
      });
    }

    for (const extra of exceptions) {
      if (extra.type !== "EXTRA" || extra.date !== date) continue;
      if (!extra.startTime || !extra.durationMin || !extra.title || !extra.studioId) continue;
      const studio = studioById.get(extra.studioId);
      if (!studio) continue;

      occurrences.push({
        key: extra.id,
        slotId: null,
        exceptionId: extra.id,
        date,
        startTime: hhmm(extra.startTime),
        durationMin: extra.durationMin,
        title: extra.title,
        level: null,
        notes: extra.notes,
        studio,
        bookingUrl: extra.bookingUrlOverride ?? studio.bookingUrl,
        kind: "EXTRA",
        status: "SCHEDULED",
        cancelReason: null,
      });
    }

    if (occurrences.length > 0) {
      occurrences.sort((a, b) => a.startTime.localeCompare(b.startTime));
      result.push({ date, weekday, occurrences });
    }
  }

  return { days: result, blackouts: windowBlackouts };
}

function hhmm(time: string): string {
  return time.slice(0, 5);
}
