import Link from "next/link";
import { Suspense } from "react";
import { PageLoading } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getAdminAgenda } from "@/lib/data/admin-agenda";
import { formatDayLabel, formatLongDate } from "@/lib/schedule/format";
import type { Occurrence } from "@/lib/schedule/resolve-schedule";
import { getCurrentAdmin } from "@/lib/session";
import { cn } from "@/lib/utils";
import { RestoreButton } from "./agenda/restore-button";
import { adminHref } from "@/lib/admin-path";

export default function AgendaPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Agenda />
    </Suspense>
  );
}

async function Agenda() {
  const { profile } = await getCurrentAdmin();
  const agenda = await getAdminAgenda(profile);
  const studioName = (id: string | null) => agenda.studios.find((s) => s.id === id)?.name;

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl font-semibold">Próximos dias</h1>
        <div className="flex flex-wrap gap-2">
          <Link href={adminHref("/agenda/extra/nova")} className={buttonVariants({ size: "lg" })}>
            + Aula extra
          </Link>
          <a
            href={`/${profile.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ size: "lg", variant: "outline" })}
          >
            Ver minha página ↗
          </a>
        </div>
      </div>

      {agenda.blackouts.map((b) => (
        <Link
          key={b.id}
          href={adminHref(`/ferias/${b.id}`)}
          className="rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-950 hover:bg-amber-200"
        >
          🌴 {b.studioId ? `${studioName(b.studioId)}: sem aulas` : "Sem aulas"} de {formatLongDate(b.startDate)} a{" "}
          {formatLongDate(b.endDate)}
          {b.reason ? ` · ${b.reason}` : ""}
        </Link>
      ))}

      {agenda.studios.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-lg border p-4 text-sm">
          <p>Comece cadastrando os estúdios onde você dá aula e depois a sua grade fixa.</p>
          <Link href={adminHref("/estudios/novo")} className={buttonVariants({ variant: "outline" })}>
            Cadastrar estúdio
          </Link>
        </div>
      ) : (
        <ol className="flex flex-col gap-5">
          {agenda.days.map((day) => (
            <li key={day.date} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  {formatDayLabel(day.date, agenda.today)}
                </h2>
                <Link
                  href={adminHref(`/agenda/extra/nova?date=${day.date}`)}
                  className="text-xs text-muted-foreground hover:text-foreground"
                  aria-label={`Adicionar aula extra em ${formatDayLabel(day.date, agenda.today)}`}
                >
                  + extra
                </Link>
              </div>
              {day.occurrences.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sem aulas</p>
              ) : (
                <ul className="flex flex-col divide-y rounded-lg border">
                  {day.occurrences.map((o) => (
                    <OccurrenceRow key={o.key} occurrence={o} />
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function OccurrenceRow({ occurrence: o }: { occurrence: Occurrence }) {
  const off = o.status !== "SCHEDULED";
  const ref = o.slotId ? `slot=${o.slotId}&date=${o.date}` : "";
  const small = buttonVariants({ variant: "outline", size: "sm" });

  return (
    <li className="flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className={cn("flex flex-col gap-0.5", off && "text-muted-foreground")}>
          <p className={cn("font-medium tabular-nums", off && "line-through")}>
            {o.startTime} · {o.title}
          </p>
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <span aria-hidden className="size-2 rounded-full" style={{ background: o.studio.color }} />
            {o.studio.name} · {o.durationMin} min
          </p>
          {o.status === "CANCELED" && (
            <p className="text-xs">Cancelada{o.cancelReason ? ` · ${o.cancelReason}` : ""}</p>
          )}
          {o.status === "BLACKED_OUT" && (
            <p className="text-xs">Férias{o.cancelReason ? ` · ${o.cancelReason}` : ""} (não aparece na página)</p>
          )}
        </div>
        {o.kind === "EXTRA" && <Badge variant="secondary">Extra</Badge>}
        {o.kind === "CHANGED" && o.status === "SCHEDULED" && <Badge variant="secondary">Alterada</Badge>}
      </div>

      <div className="flex flex-wrap gap-2">
        {o.kind === "EXTRA" && (
          <Link href={adminHref(`/agenda/extra/${o.exceptionId}`)} className={small}>
            Editar
          </Link>
        )}
        {o.slotId && o.status === "SCHEDULED" && (
          <>
            <Link href={adminHref(`/agenda/cancelar?${ref}`)} className={small}>
              Cancelar
            </Link>
            <Link href={adminHref(`/agenda/alterar?${ref}`)} className={small}>
              Alterar
            </Link>
          </>
        )}
        {o.slotId && o.status === "CANCELED" && (
          <RestoreButton slotId={o.slotId} date={o.date} label="Desfazer cancelamento" />
        )}
        {o.slotId && o.kind === "CHANGED" && o.status === "SCHEDULED" && (
          <RestoreButton slotId={o.slotId} date={o.date} label="Voltar ao normal" />
        )}
        {/* Liberada durante as férias sem outras mudanças */}
        {o.slotId && o.kind === "REGULAR" && o.status === "SCHEDULED" && o.exceptionId && (
          <RestoreButton slotId={o.slotId} date={o.date} label="Seguir as férias" />
        )}
        {o.slotId && o.status === "BLACKED_OUT" && o.blackoutId && (
          <Link href={adminHref(`/agenda/alterar?${ref}`)} className={small}>
            Dar esta aula mesmo assim
          </Link>
        )}
      </div>
    </li>
  );
}
