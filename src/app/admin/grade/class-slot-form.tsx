"use client";

import { ClassFields, type ClassFieldsValues } from "@/components/admin/class-fields";
import { CheckboxField, Field, FormMessage, selectClassName } from "@/components/admin/field";
import { useFormAction } from "@/components/admin/use-form-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WEEKDAYS } from "@/lib/schedule/format";
import type { FormState } from "@/lib/validation/form";

export type ClassSlotFormValues = ClassFieldsValues & {
  weekday: number;
  level: string | null;
  active: boolean;
};

// Segunda primeiro, como a professora pensa a semana.
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function ClassSlotForm({
  action,
  studios,
  defaultValues,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  studios: { id: string; name: string }[];
  defaultValues?: ClassSlotFormValues;
}) {
  const { state, pending, formProps } = useFormAction(action, {});
  const e = state.fieldErrors ?? {};
  const v = defaultValues;

  return (
    <form {...formProps} className="flex flex-col gap-5">
      <FormMessage message={state.message} />
      <ClassFields
        studios={studios}
        values={v}
        errors={e}
        before={
          <Field label="Dia da semana" htmlFor="weekday" error={e.weekday} className="col-span-2">
            <select id="weekday" name="weekday" defaultValue={v?.weekday ?? 1} className={selectClassName}>
              {WEEKDAY_ORDER.map((d) => (
                <option key={d} value={d}>
                  {WEEKDAYS[d]}
                </option>
              ))}
            </select>
          </Field>
        }
        after={
          <Field label="Nível" htmlFor="level" error={e.level} className="col-span-2">
            <Input id="level" name="level" defaultValue={v?.level ?? ""} placeholder="Opcional" maxLength={40} />
          </Field>
        }
      />
      <CheckboxField
        name="active"
        label="Ativa"
        defaultChecked={v?.active ?? true}
        hint="Desmarque para pausar a aula sem apagar."
      />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Salvando…" : "Salvar"}
      </Button>
    </form>
  );
}
