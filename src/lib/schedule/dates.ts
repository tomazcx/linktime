// Datas de calendário como "YYYY-MM-DD". A aritmética é feita em UTC sobre a data
// local já resolvida, então horário de verão não interfere.

/** Data de calendário de `instant` no fuso informado. */
export function toLocalDate(instant: Date, timezone: string): string {
  // en-CA formata como YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(instant);
}

export function addDays(date: string, amount: number): string {
  const d = parse(date);
  d.setUTCDate(d.getUTCDate() + amount);
  return d.toISOString().slice(0, 10);
}

/** 0 = domingo … 6 = sábado */
export function weekdayOf(date: string): number {
  return parse(date).getUTCDay();
}

function parse(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/**
 * Converte data/hora "de parede" no fuso (ex.: valor de <input type="datetime-local">,
 * "2026-11-02T10:00") para o instante UTC correspondente.
 */
export function zonedLocalToUtc(local: string, timezone: string): Date {
  const [datePart, timePart = "00:00"] = local.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  const [hh, mm] = timePart.split(":").map(Number);
  const asUtc = Date.UTC(y, m - 1, d, hh, mm);
  // Duas passadas resolvem mudanças de offset (horário de verão) perto do instante.
  let instant = asUtc - offsetMs(new Date(asUtc), timezone);
  instant = asUtc - offsetMs(new Date(instant), timezone);
  return new Date(instant);
}

/** Inverso de zonedLocalToUtc: instante → "YYYY-MM-DDTHH:mm" no fuso. */
export function utcToZonedLocal(instant: Date, timezone: string): string {
  const p = zonedParts(instant, timezone);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

function offsetMs(instant: Date, timezone: string): number {
  const p = zonedParts(instant, timezone);
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

function zonedParts(instant: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
  };
}
