"use client";

import { useOptimistic, useTransition } from "react";
import { toggleClassSlot } from "./actions";

export function ActiveToggle({ id, active }: { id: string; active: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(active);
  const [, startTransition] = useTransition();
  return (
    <label className="flex items-center gap-2 text-xs text-muted-foreground">
      <input
        type="checkbox"
        checked={optimistic}
        onChange={(e) => {
          const next = e.target.checked;
          startTransition(async () => {
            setOptimistic(next);
            await toggleClassSlot(id, next);
          });
        }}
        className="size-4 accent-primary"
      />
      Ativa
    </label>
  );
}
