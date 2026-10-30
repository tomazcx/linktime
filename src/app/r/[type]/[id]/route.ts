import type { NextRequest } from "next/server";
import { db } from "@/db";
import { clickEvent } from "@/db/schema";
import { isBotUserAgent, parseClickTarget } from "@/lib/clicks";
import { resolveClickDestination } from "@/lib/data/click-destination";

const noStore = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

/** Registra o clique (sem cookies nem dados pessoais) e redireciona para o destino. */
export async function GET(request: NextRequest, ctx: RouteContext<"/r/[type]/[id]">) {
  const { type, id } = await ctx.params;
  const target = parseClickTarget(type, id, request.nextUrl.searchParams.get("d"));
  const destination = target && (await resolveClickDestination(target));
  if (!destination) {
    return new Response("Link não encontrado.", { status: 404, headers: noStore });
  }

  if (!isBotUserAgent(request.headers.get("user-agent"))) {
    try {
      await db.insert(clickEvent).values({
        profileId: destination.profileId,
        targetType: destination.targetType,
        targetId: destination.targetId,
        referer: request.headers.get("referer")?.slice(0, 500) ?? null,
      });
    } catch (err) {
      // Métrica nunca impede o aluno de chegar ao destino.
      console.error("Falha ao registrar clique", err);
    }
  }

  return new Response(null, { status: 302, headers: { ...noStore, Location: destination.url } });
}
