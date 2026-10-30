import { z } from "zod";

// Prévias de link (WhatsApp, Facebook, Telegram…), crawlers e clientes sem navegador.
// "Instagram" sozinho NÃO entra: o navegador interno do app é gente de verdade.
const BOT_UA =
  /bot|crawl|spider|slurp|facebookexternalhit|facebookcatalog|whatsapp\/|telegram|preview|embedly|headless|lighthouse|curl\/|wget\/|python-requests|go-http-client|node-fetch|axios/i;

export function isBotUserAgent(userAgent: string | null): boolean {
  if (!userAgent) return true;
  return BOT_UA.test(userAgent);
}

export function linkClickHref(linkId: string): string {
  return `/r/l/${linkId}`;
}

export function classClickHref(o: { slotId: string | null; exceptionId: string | null; date: string }): string {
  return o.slotId ? `/r/s/${o.slotId}?d=${o.date}` : `/r/x/${o.exceptionId}`;
}

export type ClickTarget =
  | { kind: "link"; id: string }
  | { kind: "slot"; id: string; date: string }
  | { kind: "extra"; id: string };

const uuid = z.uuid();
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export function parseClickTarget(type: string, id: string, date: string | null): ClickTarget | null {
  if (!uuid.safeParse(id).success) return null;
  if (type === "l") return { kind: "link", id };
  if (type === "x") return { kind: "extra", id };
  if (type === "s" && date && isoDate.safeParse(date).success) return { kind: "slot", id, date };
  return null;
}
