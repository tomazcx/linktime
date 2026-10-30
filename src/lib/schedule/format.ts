import { addDays } from "./dates";

const weekdayShort = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "UTC" });
const dayMonth = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });
const dayMonthLong = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "UTC" });

function utcDate(date: string) {
  return new Date(`${date}T00:00:00Z`);
}

/** "Hoje · seg 02/11", "Amanhã · ter 03/11", "qua 04/11". Sem `today`, só a data. */
export function formatDayLabel(date: string, today?: string): string {
  const d = utcDate(date);
  const base = `${weekdayShort.format(d).replace(".", "")} ${dayMonth.format(d)}`;
  if (!today) return base;
  if (date === today) return `Hoje · ${base}`;
  if (date === addDays(today, 1)) return `Amanhã · ${base}`;
  return base;
}

/** "20 de dezembro" */
export function formatLongDate(date: string): string {
  return dayMonthLong.format(utcDate(date));
}

export const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
