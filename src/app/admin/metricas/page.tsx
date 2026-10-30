import { Suspense } from "react";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { requireProfile } from "@/lib/admin";
import { getClickMetrics, type MetricRow } from "@/lib/data/metrics";

export default function MetricsPage() {
  return (
    <>
      <PageHeader
        title="Métricas"
        description="Quantas vezes as pessoas tocaram nos seus links e no “Agendar” de cada aula."
      />
      <Suspense fallback={<PageLoading />}>
        <Metrics />
      </Suspense>
    </>
  );
}

async function Metrics() {
  const profile = await requireProfile();
  const metrics = await getClickMetrics(profile.id);

  return (
    <div className="flex flex-col gap-8">
      <dl className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1 rounded-lg border p-4">
          <dt className="text-xs text-muted-foreground">Cliques nos últimos 7 dias</dt>
          <dd className="text-3xl font-semibold tabular-nums">{metrics.totals.last7}</dd>
        </div>
        <div className="flex flex-col gap-1 rounded-lg border p-4">
          <dt className="text-xs text-muted-foreground">Cliques nos últimos 30 dias</dt>
          <dd className="text-3xl font-semibold tabular-nums">{metrics.totals.last30}</dd>
        </div>
      </dl>

      <MetricTable
        title="Aulas"
        caption="Cliques no “Agendar”."
        rows={metrics.classes}
        empty="Ninguém clicou em “Agendar” nos últimos 30 dias."
      />
      <MetricTable title="Links" rows={metrics.links} empty="Nenhum link cadastrado." />

      <p className="text-xs text-muted-foreground">
        Prévias automáticas (como a do WhatsApp ao colar o link) e robôs não contam. Nenhum dado pessoal é
        guardado.
      </p>
    </div>
  );
}

function MetricTable({
  title,
  caption,
  rows,
  empty,
}: {
  title: string;
  caption?: string;
  rows: MetricRow[];
  empty: string;
}) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <h2 className="font-semibold">{title}</h2>
        {caption && <p className="text-xs text-muted-foreground">{caption}</p>}
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs text-muted-foreground">
              <th scope="col" className="py-2 font-medium">
                {title === "Aulas" ? "Aula" : "Link"}
              </th>
              <th scope="col" className="w-16 py-2 text-right font-medium">
                7 dias
              </th>
              <th scope="col" className="w-16 py-2 text-right font-medium">
                30 dias
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b last:border-0">
                <th scope="row" className="py-2.5 pr-2 text-left font-normal">
                  <span className="block font-medium">{r.label}</span>
                  {r.detail && <span className="block text-xs text-muted-foreground">{r.detail}</span>}
                </th>
                <td className="py-2.5 text-right tabular-nums">{r.last7}</td>
                <td className="py-2.5 text-right font-medium tabular-nums">{r.last30}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
