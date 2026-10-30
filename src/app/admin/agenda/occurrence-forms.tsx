"use client";

import { ClassFields, type ClassFieldsValues } from "@/components/admin/class-fields";
import { Field, FormMessage } from "@/components/admin/field";
import { useFormAction } from "@/components/admin/use-form-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { FormState } from "@/lib/validation/form";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

export function CancelOccurrenceForm({ action }: { action: Action }) {
  const { state, pending, formProps } = useFormAction(action, {});
  const e = state.fieldErrors ?? {};
  return (
    <form {...formProps} className="flex flex-col gap-5">
      <FormMessage message={state.message} />
      <Field
        label="Motivo (opcional)"
        htmlFor="reason"
        error={e.reason}
        hint="Aparece na sua página junto da aula riscada. Ex.: Feriado."
      >
        <Input id="reason" name="reason" maxLength={120} autoFocus />
      </Field>
      <Button type="submit" size="lg" variant="destructive" disabled={pending}>
        {pending ? "Cancelando…" : "Cancelar esta aula"}
      </Button>
    </form>
  );
}

export function ChangeOccurrenceForm({
  action,
  studios,
  defaultValues,
}: {
  action: Action;
  studios: { id: string; name: string }[];
  defaultValues: ClassFieldsValues;
}) {
  const { state, pending, formProps } = useFormAction(action, {});
  return (
    <form {...formProps} className="flex flex-col gap-5">
      <FormMessage message={state.message} />
      <ClassFields
        studios={studios}
        values={defaultValues}
        errors={state.fieldErrors ?? {}}
        bookingHint="Deixe em branco para usar o link da aula fixa ou do estúdio."
      />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Salvando…" : "Salvar só para este dia"}
      </Button>
    </form>
  );
}

export function ExtraClassForm({
  action,
  studios,
  defaultValues,
}: {
  action: Action;
  studios: { id: string; name: string }[];
  defaultValues: Partial<ClassFieldsValues> & { date: string };
}) {
  const { state, pending, formProps } = useFormAction(action, {});
  const e = state.fieldErrors ?? {};
  return (
    <form {...formProps} className="flex flex-col gap-5">
      <FormMessage message={state.message} />
      <ClassFields
        studios={studios}
        values={defaultValues}
        errors={e}
        before={
          <Field label="Data" htmlFor="date" error={e.date} className="col-span-2">
            <Input id="date" name="date" type="date" defaultValue={defaultValues.date} required />
          </Field>
        }
      />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Salvando…" : "Salvar aula extra"}
      </Button>
    </form>
  );
}
