"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Backdrop } from "@/components/public/backdrop";
import { OrnamentShape } from "@/components/public/ornament";
import { PublicPageView } from "@/components/public/public-page-view";
import { selectClassName } from "@/components/admin/field";
import { contrastRatio, MIN_CONTRAST, themeContrastWarnings } from "@/lib/contrast";
import type { PublicPage } from "@/lib/data/public-page";
import { FONT_KEYS, FONT_OPTIONS, fontFamilyVar } from "@/lib/font-options";
import {
  AVATAR_FRAMES,
  CARD_STYLES,
  GLOWS,
  ORNAMENTS,
  TEXTURES,
  type Theme,
  type ThemeEffects,
} from "@/lib/theme";
import { THEME_PRESETS } from "@/lib/theme-presets";
import { themeToStyle } from "@/lib/theme-style";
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
  function updateEffects(patch: Partial<ThemeEffects>) {
    update({ effects: { ...theme.effects, ...patch } });
  }
  const withEffects = (patch: Partial<ThemeEffects>): Theme => ({ ...theme, effects: { ...theme.effects, ...patch } });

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
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-3 xl:grid-cols-5">
            {THEME_PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => update(p.theme)}
                aria-pressed={sameTheme(theme, p.theme)}
                className="flex flex-col items-center gap-1.5 rounded-lg border p-2 text-xs hover:bg-muted aria-pressed:border-foreground aria-pressed:bg-muted"
              >
                <ThemeSwatch theme={p.theme} className="h-14 w-full rounded-md">
                  <span className="absolute inset-x-0 bottom-2 flex justify-center">
                    <span className="h-2.5 w-3/4 rounded-full" style={{ background: p.theme.button.bg }} />
                  </span>
                </ThemeSwatch>
                {p.label}
              </button>
            ))}
          </div>
        </Section>

        <Section
          title="Efeitos"
          description="Detalhes que dão clima à página. Os movimentos são lentos e desligam sozinhos para quem pede menos animação no celular."
        >
          <TileChoice
            legend="Textura do fundo"
            value={theme.effects.texture}
            onChange={(texture) => updateEffects({ texture })}
            options={TEXTURES.map((t) => ({
              value: t,
              label: TEXTURE_LABELS[t],
              preview: (
                <ThemeSwatch theme={withEffects({ texture: t, textureStrength: "high", glow: "none" })} className="h-12 w-full rounded-md" />
              ),
            }))}
          />
          {theme.effects.texture !== "none" && (
            <Segmented
              legend="Intensidade da textura"
              value={theme.effects.textureStrength}
              options={[
                ["low", "Sutil"],
                ["medium", "Média"],
                ["high", "Marcante"],
              ]}
              onChange={(textureStrength) => updateEffects({ textureStrength })}
            />
          )}

          <TileChoice
            legend="Luz ambiente"
            value={theme.effects.glow}
            onChange={(glow) => updateEffects({ glow })}
            options={GLOWS.map((g) => ({
              value: g,
              label: GLOW_LABELS[g],
              preview: <ThemeSwatch theme={withEffects({ glow: g, texture: "none" })} className="h-12 w-full rounded-md" />,
            }))}
          />

          <TileChoice
            legend="Formato da foto"
            value={theme.effects.avatarFrame}
            onChange={(avatarFrame) => updateEffects({ avatarFrame })}
            options={AVATAR_FRAMES.map((f) => ({
              value: f,
              label: FRAME_LABELS[f],
              preview: (
                <span className="flex h-12 items-center justify-center" style={themeToStyle(theme)}>
                  <FrameMini frame={f} />
                </span>
              ),
            }))}
          />

          <TileChoice
            legend="Ornamento"
            hint="Um pequeno desenho entre o seu perfil e as aulas."
            value={theme.effects.ornament}
            onChange={(ornament) => updateEffects({ ornament })}
            options={ORNAMENTS.map((o) => ({
              value: o,
              label: ORNAMENT_LABELS[o],
              preview: (
                <ThemeSwatch theme={withEffects({ texture: "none", glow: "none" })} className="flex h-12 w-full items-center justify-center rounded-md text-(--lt-accent)">
                  {o === "none" ? <span className="text-(--lt-fg) opacity-50">—</span> : <OrnamentShape ornament={o} />}
                </ThemeSwatch>
              ),
            }))}
          />

          <TileChoice
            legend="Cartões das aulas"
            value={theme.effects.cards}
            onChange={(cards) => updateEffects({ cards })}
            options={CARD_STYLES.map((c) => ({
              value: c,
              label: CARD_LABELS[c],
              preview: (
                <ThemeSwatch theme={withEffects({ cards: c, glow: c === "glass" ? "aurora" : "none" })} className="flex h-12 w-full items-center justify-center rounded-md px-2">
                  <span className="flex h-6 w-full items-center gap-1 rounded-md border border-(--lt-card-border) bg-(--lt-card-bg) px-1.5 shadow-(--lt-card-shadow) backdrop-blur-(--lt-card-blur)">
                    <span className="h-1.5 w-1/2 rounded-full bg-(--lt-fg) opacity-60" />
                    <span className="ml-auto h-3 w-5 rounded-full bg-(--lt-button-bg)" />
                  </span>
                </ThemeSwatch>
              ),
            }))}
          />

          <Segmented
            legend="Movimento"
            value={theme.effects.motion}
            options={[
              ["none", "Nenhum"],
              ["gentle", "Entrada suave"],
              ["breathe", "Respiração"],
            ]}
            onChange={(motion) => updateEffects({ motion })}
          />
          <p className="-mt-2 text-xs text-muted-foreground">
            {MOTION_HINTS[theme.effects.motion]}
          </p>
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
              {/* key: trocar o movimento reprisa a entrada na prévia */}
              <PublicPageView
                key={theme.effects.motion}
                page={{ ...page, profile: { ...page.profile, theme } }}
                fontClassName={fontClassName}
              />
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

const TEXTURE_LABELS: Record<ThemeEffects["texture"], string> = {
  none: "Nenhuma",
  paper: "Papel",
  dots: "Pontilhado",
  waves: "Ondas",
  leaves: "Folhas",
  ripples: "Círculos zen",
};

const GLOW_LABELS: Record<ThemeEffects["glow"], string> = {
  none: "Nenhuma",
  aurora: "Aurora",
  sunrise: "Nascer do sol",
  halo: "Halo",
  mist: "Névoa",
};

const FRAME_LABELS: Record<ThemeEffects["avatarFrame"], string> = {
  circle: "Círculo",
  ring: "Anel",
  halo: "Halo",
  arch: "Arco",
  organic: "Orgânico",
};

const ORNAMENT_LABELS: Record<ThemeEffects["ornament"], string> = {
  none: "Nenhum",
  lotus: "Lótus",
  leaf: "Ramo",
  moon: "Luas",
  sun: "Sol",
  wave: "Onda",
  sparkle: "Brilho",
};

const CARD_LABELS: Record<ThemeEffects["cards"], string> = {
  soft: "Suave",
  glass: "Vidro",
  paper: "Papel",
  outline: "Contorno",
};

const MOTION_HINTS: Record<ThemeEffects["motion"], string> = {
  none: "A página aparece parada, sem animações.",
  gentle: "Os blocos surgem devagar, um depois do outro, ao abrir a página.",
  breathe: "Entrada suave, e a luz e a foto pulsam lentamente, no ritmo de uma respiração.",
};

/** Miniatura do fundo do tema (cor, textura e luz), para os seletores. */
function ThemeSwatch({
  theme,
  className,
  children,
}: {
  theme: Theme;
  className?: string;
  children?: React.ReactNode;
}) {
  const style = themeToStyle(theme);
  return (
    <span
      aria-hidden
      style={style}
      className={cn("relative isolate block overflow-hidden [background:var(--lt-bg)]", className)}
    >
      <Backdrop theme={{ ...theme, effects: { ...theme.effects, motion: "none" } }} compact />
      {children}
    </span>
  );
}

function FrameMini({ frame }: { frame: ThemeEffects["avatarFrame"] }) {
  const fill = "bg-(--lt-button-bg)";
  switch (frame) {
    case "circle":
      return <span className={cn("size-8 rounded-full", fill)} />;
    case "ring":
      return (
        <span className="rounded-full border-2 border-(--lt-accent) p-0.5">
          <span className={cn("block size-7 rounded-full", fill)} />
        </span>
      );
    case "halo":
      return (
        <span className="relative">
          <span className="absolute -inset-2 rounded-full bg-(--lt-accent)/45 blur-md" />
          <span className={cn("relative block size-8 rounded-full", fill)} />
        </span>
      );
    case "arch":
      return (
        <span className="rounded-t-full rounded-b-[0.6rem] border border-(--lt-accent) p-0.5">
          <span className={cn("block h-9 w-7 rounded-t-full rounded-b-[0.5rem]", fill)} />
        </span>
      );
    case "organic":
      return <span className={cn("size-9 rounded-[63%_37%_54%_46%/55%_48%_52%_45%]", fill)} />;
  }
}

/** Grupo de rádios em blocos com miniatura. */
function TileChoice<T extends string>({
  legend,
  hint,
  value,
  options,
  onChange,
}: {
  legend: string;
  hint?: string;
  value: T;
  options: { value: T; label: string; preview: React.ReactNode }[];
  onChange: (value: T) => void;
}) {
  const name = useId();
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      {hint && <p className="-mt-1 mb-1 text-xs text-muted-foreground">{hint}</p>}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
        {options.map((o) => (
          <label
            key={o.value}
            className="flex cursor-pointer flex-col gap-1.5 rounded-lg border p-1.5 text-center text-xs hover:bg-muted has-checked:border-foreground has-checked:bg-muted has-checked:font-medium has-focus-visible:ring-2 has-focus-visible:ring-ring"
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.preview}
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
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
