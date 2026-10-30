import { z } from "zod";
import { isIconKey } from "@/lib/icons";
import {
  checkbox,
  hexColor,
  optionalText,
  optionalUrl,
  requiredText,
  requiredUrl,
} from "./form";

export const studioSchema = z.object({
  name: requiredText(80),
  address: optionalText(200),
  mapsUrl: optionalUrl,
  bookingUrl: requiredUrl,
  instagram: optionalText(60),
  color: hexColor,
  notes: optionalText(500),
});

export const classSlotSchema = z.object({
  studioId: z.uuid("Escolha um estúdio"),
  weekday: z.coerce.number().int().min(0).max(6),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Horário inválido"),
  durationMin: z.coerce
    .number({ error: "Informe a duração" })
    .int()
    .min(5, "Mínimo 5 minutos")
    .max(600, "Máximo 10 horas"),
  title: requiredText(80),
  level: optionalText(40),
  notes: optionalText(300),
  bookingUrlOverride: optionalUrl,
  active: checkbox,
});

const linkUrl = z
  .string()
  .trim()
  .min(1, "Obrigatório")
  .max(2000)
  .refine((v) => /^(https?:\/\/|mailto:|tel:)/.test(v), "Use https://, mailto: ou tel:")
  .refine((v) => {
    try {
      new URL(v);
      return true;
    } catch {
      return false;
    }
  }, "Link inválido");

const optionalDateTimeLocal = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .pipe(z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Data inválida").nullable())
  .nullable()
  .default(null);

export const linkSchema = z
  .object({
    kind: z.enum(["SOCIAL", "BUTTON"]),
    label: requiredText(80),
    url: linkUrl,
    icon: z
      .string()
      .transform((v) => (v === "" ? null : v))
      .refine((v) => v === null || isIconKey(v), "Ícone inválido")
      .nullable()
      .default(null),
    highlighted: checkbox,
    active: checkbox,
    startsAt: optionalDateTimeLocal,
    endsAt: optionalDateTimeLocal,
  })
  .refine((l) => l.kind === "BUTTON" || l.icon !== null, {
    path: ["icon"],
    message: "Ícone social precisa de um ícone",
  })
  .refine((l) => !l.startsAt || !l.endsAt || l.startsAt < l.endsAt, {
    path: ["endsAt"],
    message: "O fim precisa ser depois do início",
  });

export const profileSchema = z.object({
  displayName: requiredText(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/, "Use 3–40 letras minúsculas, números ou hífen"),
  bio: optionalText(160),
  avatarUrl: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .refine((v) => v === null || /^(\/|https:\/\/)/.test(v), "Use um caminho /... ou https://")
    .nullable()
    .default(null),
});

export const RESERVED_SLUGS = new Set(["admin", "login", "api", "r", "_next", "favicon.ico"]);
