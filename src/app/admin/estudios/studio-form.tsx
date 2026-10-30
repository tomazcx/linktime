"use client";

import { useFormAction } from "@/components/admin/use-form-action";
import { Field, FormMessage } from "@/components/admin/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { FormState } from "@/lib/validation/form";

export type StudioFormValues = {
  name: string;
  address: string | null;
  mapsUrl: string | null;
  bookingUrl: string;
  instagram: string | null;
  color: string;
  notes: string | null;
};

const STUDIO_COLORS = ["#7d8f69", "#c97b4a", "#6b8cae", "#b5838d", "#d4a373", "#5e548e"];

export function StudioForm({
  action,
  defaultValues,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  defaultValues?: StudioFormValues;
}) {
  const { state, pending, formProps } = useFormAction(action, {});
  const e = state.fieldErrors ?? {};
  const v = defaultValues;

  return (
    <form {...formProps} className="flex flex-col gap-5">
      <FormMessage message={state.message} />
      <Field label="Nome" htmlFor="name" error={e.name}>
        <Input id="name" name="name" defaultValue={v?.name} required maxLength={80} />
      </Field>
      <Field
        label="Link de agendamento"
        htmlFor="bookingUrl"
        error={e.bookingUrl}
        hint="Para onde o botão “Agendar” leva. Cada aula pode ter um link próprio."
      >
        <Input id="bookingUrl" name="bookingUrl" type="url" defaultValue={v?.bookingUrl} required placeholder="https://" />
      </Field>
      <Field label="Cor" htmlFor="color" error={e.color} hint="Identifica o estúdio na grade.">
        <div className="flex items-center gap-3">
          <Input
            id="color"
            name="color"
            type="color"
            defaultValue={v?.color ?? STUDIO_COLORS[0]}
            className="h-9 w-16 p-1"
            list="studio-colors"
          />
          <datalist id="studio-colors">
            {STUDIO_COLORS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
      </Field>
      <Field label="Endereço" htmlFor="address" error={e.address}>
        <Input id="address" name="address" defaultValue={v?.address ?? ""} maxLength={200} />
      </Field>
      <Field label="Link do mapa" htmlFor="mapsUrl" error={e.mapsUrl} hint="Link do Google Maps ou Waze (opcional).">
        <Input id="mapsUrl" name="mapsUrl" type="url" defaultValue={v?.mapsUrl ?? ""} placeholder="https://" />
      </Field>
      <Field label="Instagram do estúdio" htmlFor="instagram" error={e.instagram}>
        <Input id="instagram" name="instagram" defaultValue={v?.instagram ?? ""} placeholder="@estudio" maxLength={60} />
      </Field>
      <Field label="Observações" htmlFor="notes" error={e.notes} hint="Ex.: “Agendar com 24h de antecedência”.">
        <Textarea id="notes" name="notes" defaultValue={v?.notes ?? ""} maxLength={500} />
      </Field>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Salvando…" : "Salvar"}
      </Button>
    </form>
  );
}
