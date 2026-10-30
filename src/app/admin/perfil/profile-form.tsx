"use client";

import { useFormAction } from "@/components/admin/use-form-action";
import { useState } from "react";
import { Field, FormMessage } from "@/components/admin/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { FormState } from "@/lib/validation/form";
import { updateProfile } from "./actions";

export function ProfileForm({
  defaultValues,
}: {
  defaultValues: { displayName: string; slug: string; bio: string | null; avatarUrl: string | null };
}) {
  const { state, pending, formProps } = useFormAction<FormState>(updateProfile, {});
  const [bio, setBio] = useState(defaultValues.bio ?? "");
  const e = state.fieldErrors ?? {};

  return (
    <form {...formProps} className="flex flex-col gap-5">
      {state.ok ? (
        <p role="status" className="rounded-md bg-primary/10 px-3 py-2 text-sm">
          {state.message}
        </p>
      ) : (
        <FormMessage message={state.message} />
      )}
      <Field label="Nome" htmlFor="displayName" error={e.displayName}>
        <Input id="displayName" name="displayName" defaultValue={defaultValues.displayName} required maxLength={80} />
      </Field>
      <Field
        label="Endereço da página"
        htmlFor="slug"
        error={e.slug}
        hint="Letras minúsculas, números e hífen. Mudar quebra links já divulgados."
      >
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <span>/</span>
          <Input id="slug" name="slug" defaultValue={defaultValues.slug} required maxLength={40} />
        </div>
      </Field>
      <Field label="Bio" htmlFor="bio" error={e.bio} hint={`${bio.length}/160`}>
        <Textarea id="bio" name="bio" value={bio} onChange={(ev) => setBio(ev.target.value)} maxLength={160} />
      </Field>
      <Field
        label="Foto"
        htmlFor="avatarUrl"
        error={e.avatarUrl}
        hint="Caminho da imagem em /public (ex.: /avatars/ana.jpg) ou link https://."
      >
        <Input id="avatarUrl" name="avatarUrl" defaultValue={defaultValues.avatarUrl ?? ""} />
      </Field>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Salvando…" : "Salvar"}
      </Button>
    </form>
  );
}
