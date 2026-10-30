"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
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
        <p key={b.id} className="rounded-(--lt-radius) bg-(--lt-accent)/15 px-4 py-3 text-sm">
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
        <p className="text-sm opacity-70">Nenhuma aula nos próximos dias.</p>
      ) : (
        <ol className="flex flex-col gap-5">
          {days.map((day) => (
            <li key={day.date} className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold uppercase tracking-wide opacity-70">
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
        "flex flex-col gap-2 rounded-(--lt-radius) border border-(--lt-fg)/15 bg-(--lt-fg)/5 p-4",
        canceled && "opacity-60",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <p className={cn("text-lg font-semibold tabular-nums", canceled && "line-through")}>
            {o.startTime} <span className="font-normal">· {o.title}</span>
          </p>
          <p className="text-sm opacity-75">
            {o.durationMin} min{o.level ? ` · ${o.level}` : ""}
          </p>
        </div>
        {o.kind === "EXTRA" && <Badge>✨ Aula extra</Badge>}
        {o.kind === "CHANGED" && !canceled && <Badge>Alterada</Badge>}
      </div>

      <StudioLabel studio={o.studio} />

      {canceled ? (
        <p className="text-sm font-medium">Cancelada{o.cancelReason ? ` · ${o.cancelReason}` : ""}</p>
      ) : (
        <>
          {o.notes && <p className="text-sm opacity-75">{o.notes}</p>}
          <a
            href={o.bookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={themedButtonClass(buttonStyle, "py-2.5 text-sm")}
          >
            Agendar →
          </a>
        </>
      )}
    </li>
  );
}

function StudioLabel({ studio }: { studio: Occurrence["studio"] }) {
  const content = (
    <>
      <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: studio.color }} />
      <span className="font-medium">{studio.name}</span>
      {studio.address && <span className="truncate opacity-70">· {studio.address}</span>}
      {studio.mapsUrl && <MapPin aria-hidden size={14} className="shrink-0 opacity-70" />}
    </>
  );
  return studio.mapsUrl ? (
    <a
      href={studio.mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 text-sm underline-offset-2 hover:underline"
    >
      {content}
    </a>
  ) : (
    <p className="flex items-center gap-2 text-sm">{content}</p>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="shrink-0 rounded-full bg-(--lt-accent)/20 px-2.5 py-1 text-xs font-medium">
      {children}
    </span>
  );
}
