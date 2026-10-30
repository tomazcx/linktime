"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { restoreOccurrence } from "./actions";

export function RestoreButton({ slotId, date, label }: { slotId: string; date: string; label: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => startTransition(() => restoreOccurrence({ slotId, date }))}
    >
      {pending ? "Desfazendo…" : label}
    </Button>
  );
}
