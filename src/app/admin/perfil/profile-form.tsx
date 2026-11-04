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
  publicPath,
}: {
  defaultValues: { displayName: string; bio: string | null };
  publicPath: string;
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
      <div className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Endereço da página</span>
        <a href={publicPath} target="_blank" rel="noopener noreferrer" className="w-fit underline underline-offset-2">
          {publicPath}
        </a>
      </div>
      <Field label="Bio" htmlFor="bio" error={e.bio} hint={`${bio.length}/160`}>
        <Textarea id="bio" name="bio" value={bio} onChange={(ev) => setBio(ev.target.value)} maxLength={160} />
      </Field>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Salvando…" : "Salvar"}
      </Button>
    </form>
  );
}
