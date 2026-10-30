import { z } from "zod";

export type FormState = {
  ok?: boolean;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

/** Campo de texto opcional: string vazia vira null. */
export const optionalText = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .default(null);

export const requiredText = (max = 200) =>
  z.string().trim().min(1, "Obrigatório").max(max);

const httpUrl = z
  .url({ protocol: /^https?$/, error: "Informe um link começando com https://" })
  .max(2000);

export const requiredUrl = z.string().trim().pipe(httpUrl);

export const optionalUrl = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .pipe(httpUrl.nullable())
  .nullable()
  .default(null);

/** Checkbox HTML: presente ("on") = true, ausente = false. */
export const checkbox = z
  .union([z.literal("on"), z.literal("true"), z.literal("")])
  .optional()
  .transform((v) => v === "on" || v === "true");

export const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Cor inválida");

export function formDataToObject(formData: FormData): Record<string, string> {
  const obj: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string" && !key.startsWith("$ACTION")) obj[key] = value;
  }
  return obj;
}

export function invalid(error: z.ZodError): FormState {
  return { ok: false, fieldErrors: z.flattenError(error).fieldErrors as FormState["fieldErrors"] };
}
