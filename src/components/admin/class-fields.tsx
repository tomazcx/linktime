import { Field, selectClassName } from "@/components/admin/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export type ClassFieldsValues = {
  title: string;
  startTime: string;
  durationMin: number;
  studioId: string;
  notes: string | null;
  bookingUrlOverride: string | null;
};

/**
 * Campos comuns a uma aula (grade fixa, alteração pontual e aula extra).
 * `before`/`after` entram na grade de duas colunas, ao lado de horário e duração.
 */
export function ClassFields({
  studios,
  values,
  errors,
  before,
  after,
  bookingHint = "Deixe em branco para usar o link do estúdio.",
}: {
  studios: { id: string; name: string }[];
  values?: Partial<ClassFieldsValues>;
  errors: Record<string, string[] | undefined>;
  before?: React.ReactNode;
  after?: React.ReactNode;
  bookingHint?: string;
}) {
  const v = values;
  const e = errors;
  return (
    <>
      <Field label="Aula" htmlFor="title" error={e.title} hint="Ex.: Hatha, Vinyasa, Yin.">
        <Input id="title" name="title" defaultValue={v?.title} required maxLength={80} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        {before}
        <Field label="Horário" htmlFor="startTime" error={e.startTime}>
          <Input id="startTime" name="startTime" type="time" defaultValue={v?.startTime?.slice(0, 5)} required />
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
        {after}
      </div>
      <Field label="Estúdio" htmlFor="studioId" error={e.studioId}>
        <select
          id="studioId"
          name="studioId"
          defaultValue={v?.studioId ?? studios[0]?.id}
          className={selectClassName}
          required
        >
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
      <Field label="Link de agendamento próprio" htmlFor="bookingUrlOverride" error={e.bookingUrlOverride} hint={bookingHint}>
        <Input
          id="bookingUrlOverride"
          name="bookingUrlOverride"
          type="url"
          defaultValue={v?.bookingUrlOverride ?? ""}
          placeholder="https://"
        />
      </Field>
    </>
  );
}
