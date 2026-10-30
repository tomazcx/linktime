"use client";

import { startTransition, useActionState, type FormEvent } from "react";

/**
 * useActionState sem o reset automático do React 19: com JS, o submit passa pelo
 * onSubmit e o formulário mantém o que foi digitado quando a validação falha.
 * Sem JS, `action` continua funcionando (progressive enhancement).
 */
export function useFormAction<State>(
  action: (prev: Awaited<State>, formData: FormData) => State | Promise<State>,
  initialState: Awaited<State>,
) {
  const [state, formAction, pending] = useActionState<State, FormData>(action, initialState);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return { state, pending, formProps: { action: formAction, onSubmit } };
}
