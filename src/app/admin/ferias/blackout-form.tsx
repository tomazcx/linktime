"use client";

import { Field, FormMessage, selectClassName } from "@/components/admin/field";
import { useFormAction } from "@/components/admin/use-form-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FormState } from "@/lib/validation/form";

export type BlackoutFormValues = {
  startDate: string;
  endDate: string;
  reason: string | null;
  studioId: string | null;
};

export function BlackoutForm({
  action,
  studios,
  defaultValues,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  studios: { id: string; name: string }[];
  defaultValues?: BlackoutFormValues;
}) {
  const { state, pending, formProps } = useFormAction(action, {});
  const e = state.fieldErrors ?? {};
  const v = defaultValues;

  return (
    <form {...formProps} className="flex flex-col gap-5">
      <FormMessage message={state.message} />
      <div className="grid grid-cols-2 gap-4">
        <Field label="De" htmlFor="startDate" error={e.startDate}>
          <Input id="startDate" name="startDate" type="date" defaultValue={v?.startDate} required />
        </Field>
        <Field label="Até (inclusive)" htmlFor="endDate" error={e.endDate}>
          <Input id="endDate" name="endDate" type="date" defaultValue={v?.endDate} required />
        </Field>
      </div>
      <Field label="Motivo (opcional)" htmlFor="reason" error={e.reason} hint="Aparece no aviso da sua página. Ex.: Férias, Retiro.">
        <Input id="reason" name="reason" defaultValue={v?.reason ?? ""} maxLength={120} />
      </Field>
      {studios.length > 1 && (
        <Field
          label="Onde"
          htmlFor="studioId"
          error={e.studioId}
          hint="Escolha um estúdio se só ele estiver fechado."
        >
          <select id="studioId" name="studioId" defaultValue={v?.studioId ?? ""} className={selectClassName}>
            <option value="">Todos os estúdios</option>
            {studios.map((s) => (
              <option key={s.id} value={s.id}>
                Só {s.name}
              </option>
            ))}
          </select>
        </Field>
      )}
      <p className="text-sm text-muted-foreground">
        As aulas da grade fixa nesse período somem da sua página e aparece um aviso. Aulas extras continuam
        aparecendo.
      </p>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Salvando…" : "Salvar"}
      </Button>
    </form>
  );
}
