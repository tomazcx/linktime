"use client";

import { Ban } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Icon, ICON_KEYS, ICONS } from "@/lib/icons";
import { cn } from "@/lib/utils";

const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const optionClassName =
  "flex aspect-square cursor-pointer items-center justify-center rounded-md hover:bg-muted has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring";

/** Radios nativos: Tab entra/sai do grupo, setas navegam entre os ícones. */
export function IconPicker({ name, defaultValue }: { name: string; defaultValue: string | null }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [query, setQuery] = useState("");

  const q = normalize(query.trim());
  const keys = q
    ? ICON_KEYS.filter((k) => normalize(`${k} ${ICONS[k].label}`).includes(q))
    : ICON_KEYS;
  // O selecionado continua no formulário mesmo fora do filtro da busca.
  const hiddenSelection = value !== "" && !keys.some((k) => k === value);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div
          className="flex size-10 shrink-0 items-center justify-center rounded-md border"
          aria-hidden
        >
          {value ? <Icon name={value} size={22} /> : <Ban size={18} className="text-muted-foreground" />}
        </div>
        <Input
          type="search"
          placeholder="Buscar ícone"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Buscar ícone"
        />
      </div>
      {hiddenSelection && <input type="hidden" name={name} value={value} />}
      <fieldset className="grid max-h-56 grid-cols-6 gap-1 overflow-y-auto rounded-md border p-2 sm:grid-cols-8">
        <legend className="sr-only">Ícone</legend>
        <label className={optionClassName} title="Sem ícone">
          <input
            type="radio"
            name={name}
            value=""
            checked={value === ""}
            onChange={() => setValue("")}
            className="sr-only"
          />
          <Ban size={18} aria-hidden />
          <span className="sr-only">Sem ícone</span>
        </label>
        {keys.map((k) => (
          <label key={k} className={optionClassName} title={ICONS[k].label}>
            <input
              type="radio"
              name={name}
              value={k}
              checked={value === k}
              onChange={() => setValue(k)}
              className="sr-only"
            />
            <Icon name={k} size={20} />
            <span className="sr-only">{ICONS[k].label}</span>
          </label>
        ))}
        {keys.length === 0 && (
          <p className="col-span-full p-2 text-sm text-muted-foreground">Nenhum ícone encontrado.</p>
        )}
      </fieldset>
    </div>
  );
}
