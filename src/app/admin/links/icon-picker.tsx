"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Icon, ICON_KEYS, ICONS } from "@/lib/icons";
import { cn } from "@/lib/utils";

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function IconPicker({ name, defaultValue }: { name: string; defaultValue: string | null }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [query, setQuery] = useState("");

  const q = normalize(query.trim());
  const keys = q
    ? ICON_KEYS.filter((k) => normalize(`${k} ${ICONS[k].label}`).includes(q))
    : ICON_KEYS;

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name={name} value={value} />
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-md border">
          {value ? <Icon name={value} size={22} /> : <span className="text-xs text-muted-foreground">—</span>}
        </div>
        <Input
          type="search"
          placeholder="Buscar ícone (ex.: instagram, folha, lua)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Buscar ícone"
        />
      </div>
      <div
        role="radiogroup"
        aria-label="Ícone"
        className="grid max-h-56 grid-cols-6 gap-1 overflow-y-auto rounded-md border p-2 sm:grid-cols-8"
      >
        <button
          type="button"
          role="radio"
          aria-checked={value === ""}
          onClick={() => setValue("")}
          title="Sem ícone"
          className={cn(
            "flex aspect-square items-center justify-center rounded-md text-xs text-muted-foreground hover:bg-muted",
            value === "" && "bg-primary text-primary-foreground hover:bg-primary",
          )}
        >
          Nenhum
        </button>
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={value === k}
            aria-label={ICONS[k].label}
            title={ICONS[k].label}
            onClick={() => setValue(k)}
            className={cn(
              "flex aspect-square items-center justify-center rounded-md hover:bg-muted",
              value === k && "bg-primary text-primary-foreground hover:bg-primary",
            )}
          >
            <Icon name={k} size={20} />
          </button>
        ))}
        {keys.length === 0 && (
          <p className="col-span-full p-2 text-sm text-muted-foreground">Nenhum ícone encontrado.</p>
        )}
      </div>
    </div>
  );
}
