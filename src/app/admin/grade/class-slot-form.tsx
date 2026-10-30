"use client";

import { useFormAction } from "@/components/admin/use-form-action";
import { CheckboxField, Field, FormMessage, selectClassName } from "@/components/admin/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { WEEKDAYS } from "@/lib/schedule/format";
import type { FormState } from "@/lib/validation/form";

export type ClassSlotFormValues = {
  studioId: string;
  weekday: number;
  startTime: string;
  durationMin: number;
  title: string;
  level: string | null;
  notes: string | null;
  bookingUrlOverride: string | null;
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
      <Field label="Aula" htmlFor="title" error={e.title} hint="Ex.: Hatha, Vinyasa, Yin.">
        <Input id="title" name="title" defaultValue={v?.title} required maxLength={80} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Dia da semana" htmlFor="weekday" error={e.weekday}>
          <select id="weekday" name="weekday" defaultValue={v?.weekday ?? 1} className={selectClassName}>
            {WEEKDAY_ORDER.map((d) => (
              <option key={d} value={d}>
                {WEEKDAYS[d]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Horário" htmlFor="startTime" error={e.startTime}>
          <Input id="startTime" name="startTime" type="time" defaultValue={v?.startTime.slice(0, 5)} required />
        </Field>
        <Field label="Duração (min)" htmlFor="durationMin" error={e.durationMin}>
          <Input
            id="durationMin"
            name="durationMin"
            type="number"
            inputMode="numeric"
            min={5}
            max={600}
            step={5}
            defaultValue={v?.durationMin ?? 60}
            required
          />
        </Field>
        <Field label="Nível" htmlFor="level" error={e.level}>
          <Input id="level" name="level" defaultValue={v?.level ?? ""} placeholder="Opcional" maxLength={40} />
        </Field>
      </div>
      <Field label="Estúdio" htmlFor="studioId" error={e.studioId}>
        <select id="studioId" name="studioId" defaultValue={v?.studioId ?? studios[0]?.id} className={selectClassName} required>
          {studios.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Observações" htmlFor="notes" error={e.notes}>
        <Textarea id="notes" name="notes" defaultValue={v?.notes ?? ""} maxLength={300} />
      </Field>
      <Field
        label="Link de agendamento próprio"
        htmlFor="bookingUrlOverride"
        error={e.bookingUrlOverride}
        hint="Deixe em branco para usar o link do estúdio."
      >
        <Input
          id="bookingUrlOverride"
          name="bookingUrlOverride"
          type="url"
          defaultValue={v?.bookingUrlOverride ?? ""}
          placeholder="https://"
        />
      </Field>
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
