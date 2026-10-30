"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PublicPageView } from "@/components/public/public-page-view";
import { selectClassName } from "@/components/admin/field";
import { contrastRatio, MIN_CONTRAST, themeContrastWarnings } from "@/lib/contrast";
import type { PublicPage } from "@/lib/data/public-page";
import { FONT_KEYS, FONT_OPTIONS, fontFamilyVar } from "@/lib/font-options";
import type { Theme } from "@/lib/theme";
import { THEME_PRESETS } from "@/lib/theme-presets";
import { cn } from "@/lib/utils";
import { saveTheme } from "./actions";

// Comparação independente da ordem das chaves (o jsonb do Postgres reordena).
function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;
}
const sameTheme = (a: Theme, b: Theme) => canonical(a) === canonical(b);

export function ThemeEditor({ page, fontClassName }: { page: PublicPage; fontClassName: string }) {
  const [saved, setSaved] = useState<Theme>(page.profile.theme);
  const [theme, setTheme] = useState<Theme>(page.profile.theme);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const dirty = !sameTheme(theme, saved);
  const warnings = themeContrastWarnings(theme);

  // Avisa antes de sair com alterações não salvas.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function update(patch: Partial<Theme>) {
    setMessage(null);
    setTheme((t) => ({ ...t, ...patch }));
  }
  function updateButton(patch: Partial<Theme["button"]>) {
    update({ button: { ...theme.button, ...patch } });
  }

  function save() {
    startTransition(async () => {
      const result = await saveTheme(theme);
      if (result.ok) setSaved(theme);
      setMessage({ ok: result.ok, text: result.message });
    });
  }

  const bg = theme.background;

  return (
    <div data-wide className={cn(fontClassName, "grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]")}>
      <div className="flex flex-col gap-8">
        <Section title="Comece por um tema pronto">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6">
            {THEME_PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => update(p.theme)}
                aria-pressed={sameTheme(theme, p.theme)}
                className="flex flex-col items-center gap-1.5 rounded-lg border p-2 text-xs hover:bg-muted aria-pressed:border-foreground aria-pressed:bg-muted"
              >
                <span
                  aria-hidden
                  className="flex h-10 w-full items-end justify-center rounded-md p-1.5"
                  style={{
                    background:
                      p.theme.background.type === "solid"
                        ? p.theme.background.color
                        : `linear-gradient(${p.theme.background.angle}deg, ${p.theme.background.from}, ${p.theme.background.to})`,
                  }}
                >
                  <span className="h-2.5 w-3/4 rounded-full" style={{ background: p.theme.button.bg }} />
                </span>
                {p.label}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Fundo">
          <Segmented
            legend="Tipo de fundo"
            value={bg.type}
            options={[
              ["solid", "Cor sólida"],
              ["gradient", "Degradê"],
            ]}
            onChange={(type) =>
              update({
                background:
                  type === "solid"
                    ? { type: "solid", color: bg.type === "solid" ? bg.color : bg.from }
                    : {
                        type: "gradient",
                        from: bg.type === "solid" ? bg.color : bg.from,
                        to: bg.type === "gradient" ? bg.to : "#ffffff",
                        angle: bg.type === "gradient" ? bg.angle : 180,
                      },
              })
            }
          />
          {bg.type === "solid" ? (
            <ColorField label="Cor" value={bg.color} onChange={(color) => update({ background: { ...bg, color } })} />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <ColorField label="De" value={bg.from} onChange={(from) => update({ background: { ...bg, from } })} />
                <ColorField label="Para" value={bg.to} onChange={(to) => update({ background: { ...bg, to } })} />
              </div>
              <RangeField
                label="Direção"
                value={bg.angle}
                min={0}
                max={360}
                step={15}
                format={(v) => `${v}°`}
                onChange={(angle) => update({ background: { ...bg, angle } })}
              />
            </>
          )}
        </Section>

        <Section title="Texto">
          <ColorField
            label="Cor do texto"
            value={theme.textColor}
            onChange={(textColor) => update({ textColor })}
            contrastWith={bg.type === "solid" ? [bg.color] : [bg.from, bg.to]}
          />
        </Section>

        <Section title="Botões">
          <div className="grid grid-cols-2 gap-4">
            <ColorField label="Cor do botão" value={theme.button.bg} onChange={(b) => updateButton({ bg: b })} />
            <ColorField
              label="Texto do botão"
              value={theme.button.text}
              onChange={(text) => updateButton({ text })}
              contrastWith={theme.button.style === "outline" ? undefined : [theme.button.bg]}
            />
          </div>
          <Segmented
            legend="Estilo"
            value={theme.button.style}
            options={[
              ["filled", "Preenchido"],
              ["outline", "Contorno"],
              ["soft-shadow", "Com sombra"],
            ]}
            onChange={(style) => updateButton({ style })}
          />
          <Segmented
            legend="Cantos"
            value={theme.button.radius}
            options={[
              ["square", "Retos"],
              ["rounded", "Arredondados"],
              ["pill", "Pílula"],
            ]}
            onChange={(radius) => updateButton({ radius })}
          />
        </Section>

        <Section title="Cor de destaque" description="Borda do link em destaque, selos e aviso de férias.">
          <ColorField label="Destaque" value={theme.accentColor} onChange={(accentColor) => update({ accentColor })} />
        </Section>

        <Section title="Fontes">
          <div className="grid gap-4 sm:grid-cols-2">
            <FontField label="Títulos" value={theme.fontHeading} onChange={(fontHeading) => update({ fontHeading })} />
            <FontField label="Texto" value={theme.fontBody} onChange={(fontBody) => update({ fontBody })} />
          </div>
        </Section>

        <div className="sticky bottom-0 -mx-4 flex flex-col gap-3 border-t bg-background/95 px-4 py-4 backdrop-blur">
          {warnings.length > 0 && (
            <ul className="flex flex-col gap-1 rounded-md bg-amber-100 px-3 py-2 text-sm text-amber-950">
              {warnings.map((w) => (
                <li key={w.target}>
                  ⚠️ {w.message} (contraste {formatRatio(w.ratio)}; o recomendado é pelo menos{" "}
                  {formatRatio(MIN_CONTRAST)})
                </li>
              ))}
            </ul>
          )}
          {message && (
            <p role="status" className={cn("text-sm", message.ok ? "text-foreground" : "text-destructive")}>
              {message.text}
            </p>
          )}
          <div className="flex gap-2">
            <Button size="lg" onClick={save} disabled={!dirty || pending} className="flex-1">
              {pending ? "Salvando…" : dirty ? "Salvar aparência" : "Tudo salvo"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                setTheme(saved);
                setMessage(null);
              }}
              disabled={!dirty || pending}
            >
              Descartar
            </Button>
          </div>
        </div>
      </div>

      {/* No celular a prévia fica presa no topo enquanto ela rola pelos controles. */}
      <aside
        aria-label="Prévia da sua página"
        className="sticky top-0 z-10 order-first -mx-4 bg-background px-4 pt-2 pb-3 shadow-[0_8px_12px_-12px_rgba(0,0,0,0.4)] lg:static lg:order-last lg:mx-0 lg:bg-transparent lg:p-0 lg:shadow-none"
      >
        <div className="lg:sticky lg:top-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Prévia</p>
          <div className="mx-auto h-[34dvh] w-full max-w-[380px] overflow-y-auto rounded-[1.5rem] border-[5px] border-foreground/90 shadow-xl lg:h-[calc(100dvh-6rem)] lg:rounded-[2rem] lg:border-[6px]">
            {/* inert: a prévia não é clicável nem focável (e não conta cliques) */}
            <div inert className="flex min-h-full">
              <PublicPageView page={{ ...page, profile: { ...page.profile, theme } }} fontClassName={fontClassName} />
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

function formatRatio(r: number) {
  return `${r.toFixed(1).replace(".", ",")}:1`;
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-0.5">
        <h2 className="font-semibold">{title}</h2>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function ColorField({
  label,
  value,
  onChange,
  contrastWith,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  /** Mostra o contraste contra estas cores (pega o pior). */
  contrastWith?: string[];
}) {
  const id = useId();
  const [text, setText] = useState(value);
  // Acompanha mudanças externas (preset, descartar).
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    setText(value);
  }

  const ratio = contrastWith ? Math.min(...contrastWith.map((c) => contrastRatio(value, c))) : null;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`${label} (seletor)`}
          className="h-9 w-12 shrink-0 cursor-pointer rounded-md border bg-transparent p-1"
        />
        <Input
          id={id}
          value={text}
          maxLength={7}
          spellCheck={false}
          className="font-mono uppercase"
          onChange={(e) => {
            const next = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`;
            setText(next);
            if (/^#[0-9a-fA-F]{6}$/.test(next)) onChange(next.toLowerCase());
          }}
          onBlur={() => setText(value)}
        />
      </div>
      {ratio !== null && (
        <p className={cn("text-xs", ratio < MIN_CONTRAST ? "text-amber-700" : "text-muted-foreground")}>
          Contraste {formatRatio(ratio)} {ratio < MIN_CONTRAST ? "· baixo" : "· bom"}
        </p>
      )}
    </div>
  );
}

function Segmented<T extends string>({
  legend,
  value,
  options,
  onChange,
}: {
  legend: string;
  value: T;
  options: [T, string][];
  onChange: (value: T) => void;
}) {
  const name = useId();
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, label]) => (
          <label
            key={v}
            className="cursor-pointer rounded-md border px-3 py-1.5 text-sm has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-2 has-focus-visible:ring-ring"
          >
            <input
              type="radio"
              name={name}
              value={v}
              checked={value === v}
              onChange={() => onChange(v)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function RangeField({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        {label} <span className="font-normal text-muted-foreground">{format(value)}</span>
      </Label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="accent-primary"
      />
    </div>
  );
}

function FontField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Theme["fontBody"];
  onChange: (v: Theme["fontBody"]) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as Theme["fontBody"])}
        className={selectClassName}
      >
        {(["serif", "sans"] as const).map((kind) => (
          <optgroup key={kind} label={kind === "serif" ? "Com serifa" : "Sem serifa"}>
            {FONT_KEYS.filter((k) => FONT_OPTIONS[k].kind === kind).map((k) => (
              <option key={k} value={k}>
                {FONT_OPTIONS[k].label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <p className="text-2xl" style={{ fontFamily: fontFamilyVar(value) }} aria-hidden>
        Respira, yoga 🌿
      </p>
    </div>
  );
}
