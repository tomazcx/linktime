"use client";

import { useFormAction } from "@/components/admin/use-form-action";
import { useState } from "react";
import { CheckboxField, Field, FormMessage } from "@/components/admin/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FormState } from "@/lib/validation/form";
import { IconPicker } from "./icon-picker";

export type LinkFormValues = {
  kind: "SOCIAL" | "BUTTON";
  label: string;
  url: string;
  icon: string | null;
  highlighted: boolean;
  active: boolean;
  /** "YYYY-MM-DDTHH:mm" no fuso do perfil */
  startsAt: string | null;
  endsAt: string | null;
};

export function LinkForm({
  action,
  defaultValues,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  defaultValues?: LinkFormValues;
}) {
  const { state, pending, formProps } = useFormAction(action, {});
  const [kind, setKind] = useState(defaultValues?.kind ?? "BUTTON");
  const e = state.fieldErrors ?? {};
  const v = defaultValues;

  return (
    <form {...formProps} className="flex flex-col gap-5">
      <FormMessage message={state.message} />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Tipo</legend>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["BUTTON", "Botão", "Aparece como botão na lista"],
              ["SOCIAL", "Ícone social", "Aparece na fileira de ícones do topo"],
            ] as const
          ).map(([value, label, hint]) => (
            <label
              key={value}
              className="flex cursor-pointer flex-col gap-0.5 rounded-lg border p-3 text-sm has-checked:border-primary has-checked:bg-primary/5"
            >
              <span className="flex items-center gap-2 font-medium">
                <input
                  type="radio"
                  name="kind"
                  value={value}
                  checked={kind === value}
                  onChange={() => setKind(value)}
                  className="accent-primary"
                />
                {label}
              </span>
              <span className="text-xs text-muted-foreground">{hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="Texto" htmlFor="label" error={e.label} hint={kind === "SOCIAL" ? "Usado como nome acessível do ícone." : undefined}>
        <Input id="label" name="label" defaultValue={v?.label} required maxLength={80} />
      </Field>
      <Field label="Link" htmlFor="url" error={e.url} hint="https://…, mailto:… ou tel:…">
        <Input id="url" name="url" defaultValue={v?.url} required placeholder="https://" inputMode="url" />
      </Field>
      <Field label="Ícone" htmlFor="icon" error={e.icon}>
        <IconPicker name="icon" defaultValue={v?.icon ?? null} />
      </Field>

      {kind === "BUTTON" && (
        <CheckboxField
          name="highlighted"
          label="Destaque"
          defaultChecked={v?.highlighted}
          hint="Aparece maior, logo depois dos horários."
        />
      )}
      <CheckboxField name="active" label="Visível" defaultChecked={v?.active ?? true} />

      <fieldset className="flex flex-col gap-3 rounded-lg border p-4">
        <legend className="px-1 text-sm font-medium">Exibir só em um período (opcional)</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="A partir de" htmlFor="startsAt" error={e.startsAt}>
            <Input id="startsAt" name="startsAt" type="datetime-local" defaultValue={v?.startsAt ?? ""} />
          </Field>
          <Field label="Até" htmlFor="endsAt" error={e.endsAt}>
            <Input id="endsAt" name="endsAt" type="datetime-local" defaultValue={v?.endsAt ?? ""} />
          </Field>
        </div>
        <p className="text-xs text-muted-foreground">
          Ex.: divulgar um workshop até o dia do evento. O link some sozinho depois.
        </p>
      </fieldset>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Salvando…" : "Salvar"}
      </Button>
    </form>
  );
}
