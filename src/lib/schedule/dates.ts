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
