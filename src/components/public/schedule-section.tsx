"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { classClickHref } from "@/lib/clicks";
import type { PublicPage } from "@/lib/data/public-page";
import type { Occurrence } from "@/lib/schedule/resolve-schedule";
import { formatDayLabel, formatLongDate } from "@/lib/schedule/format";
import type { Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { themedButtonClass } from "./link-button";

type Props = {
  schedule: PublicPage["schedule"];
  studios: PublicPage["studios"];
  today: string;
  buttonStyle: Theme["button"]["style"];
};

export function ScheduleSection({ schedule, studios, today, buttonStyle }: Props) {
  const [studioFilter, setStudioFilter] = useState<string | null>(null);

  const studiosInUse = studios.filter((s) =>
    schedule.days.some((d) => d.occurrences.some((o) => o.studio.id === s.id)),
  );
  const days = schedule.days
    .map((d) => ({
      ...d,
      occurrences: studioFilter
        ? d.occurrences.filter((o) => o.studio.id === studioFilter)
        : d.occurrences,
    }))
    .filter((d) => d.occurrences.length > 0);

  const studioName = (id: string | null) => studios.find((s) => s.id === id)?.name;

  return (
    <section aria-labelledby="horarios" className="flex flex-col gap-4">
      <h2 id="horarios" className="font-(family-name:--lt-font-heading) text-2xl font-semibold">
        Próximas aulas
      </h2>

      {schedule.blackouts.map((b) => (
        <p key={b.id} className="rounded-(--lt-card-radius) bg-(--lt-accent)/15 px-4 py-3 text-sm">
          🌴 {b.studioId ? `${studioName(b.studioId)}: sem aulas` : "Sem aulas"} de{" "}
          {formatLongDate(b.startDate)} a {formatLongDate(b.endDate)}
          {b.reason ? ` · ${b.reason}` : ""}
        </p>
      ))}

      {studiosInUse.length > 1 && (
        <div role="group" aria-label="Filtrar por estúdio" className="flex flex-wrap gap-2">
          <FilterChip active={studioFilter === null} onClick={() => setStudioFilter(null)}>
            Todos
          </FilterChip>
          {studiosInUse.map((s) => (
            <FilterChip
              key={s.id}
              active={studioFilter === s.id}
              onClick={() => setStudioFilter(s.id)}
              color={s.color}
            >
              {s.name}
            </FilterChip>
          ))}
        </div>
      )}

      {days.length === 0 ? (
        <p className="text-sm opacity-80">Nenhuma aula nos próximos dias.</p>
      ) : (
        <ol className="flex flex-col gap-5">
          {days.map((day) => (
            <li key={day.date} className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold uppercase tracking-wide opacity-80">
                {formatDayLabel(day.date, today)}
              </h3>
              <ul className="flex flex-col gap-2">
                {day.occurrences.map((o) => (
                  <ClassCard key={o.key} occurrence={o} buttonStyle={buttonStyle} />
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function FilterChip({
  active,
  onClick,
  color,
  children,
}: {
  active: boolean;
  onClick: () => void;
  color?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-full border border-(--lt-fg)/25 px-3 py-1.5 text-sm transition",
        active && "border-(--lt-button-bg) bg-(--lt-button-bg) text-(--lt-button-fg)",
      )}
    >
      {color && <span aria-hidden className="size-2.5 rounded-full" style={{ background: color }} />}
      {children}
    </button>
  );
}

function ClassCard({
  occurrence: o,
  buttonStyle,
}: {
  occurrence: Occurrence;
  buttonStyle: Theme["button"]["style"];
}) {
  const canceled = o.status === "CANCELED";
  return (
    <li
      className={cn(
        "flex items-center gap-3 rounded-(--lt-card-radius) border border-(--lt-card-border) bg-(--lt-card-bg) py-3.5 pr-3.5 pl-4 shadow-(--lt-card-shadow) backdrop-blur-(--lt-card-blur)",
        // Cancelada: borda tracejada e texto riscado, sem baixar o contraste
        canceled && "border-dashed border-(--lt-fg)/30 bg-transparent shadow-none",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className={cn("text-lg leading-6 font-semibold tabular-nums", canceled && "line-through")}>
            {o.startTime}
          </span>
          <span className="text-xs opacity-80">
            {o.durationMin} min{o.level ? ` · ${o.level}` : ""}
          </span>
          {o.kind === "EXTRA" && <Badge>✨ Extra</Badge>}
          {o.kind === "CHANGED" && !canceled && <Badge>Alterada</Badge>}
        </p>
        <p className={cn("leading-snug font-semibold", canceled && "line-through")}>{o.title}</p>
        <StudioLabel studio={o.studio} />
        {canceled && o.cancelReason && <p className="text-xs opacity-80">{o.cancelReason}</p>}
        {!canceled && o.notes && <p className="text-xs opacity-80">{o.notes}</p>}
      </div>

      {canceled ? (
        <span className="shrink-0 rounded-full border border-dashed border-(--lt-fg)/40 px-3 py-1.5 text-xs font-medium">
          Cancelada
        </span>
      ) : (
        <a
          href={classClickHref(o)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Agendar ${o.title} às ${o.startTime} no ${o.studio.name}`}
          className={themedButtonClass(buttonStyle, "shrink-0 gap-1 px-4 py-2.5 text-sm")}
        >
          Agendar <span aria-hidden>→</span>
        </a>
      )}
    </li>
  );
}

function StudioLabel({ studio }: { studio: Occurrence["studio"] }) {
  const content = (
    <>
      <span aria-hidden className="mt-1 size-2 shrink-0 rounded-full" style={{ background: studio.color }} />
      <span className="min-w-0">
        <span className="font-medium">{studio.name}</span>
        {studio.mapsUrl && (
          <MapPin aria-hidden size={12} className="ml-1 inline-block align-[-1px] opacity-70" />
        )}
        {studio.address && <span className="opacity-80"> · {studio.address}</span>}
      </span>
    </>
  );
  const className = "flex items-start gap-1.5 text-xs leading-4";
  return studio.mapsUrl ? (
    <a
      href={studio.mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(className, "underline-offset-2 hover:underline")}
    >
      {content}
    </a>
  ) : (
    <p className={className}>{content}</p>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="shrink-0 rounded-full bg-(--lt-accent)/20 px-2 py-0.5 text-[0.7rem] font-medium">
      {children}
    </span>
  );
}
