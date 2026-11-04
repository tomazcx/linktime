import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { adminSecret, internalAdminRoute } from "@/lib/admin-path";
import { PROFILE_SLUG } from "@/lib/site";

// CUSTOM_DOMAINS="dominiodela.com.br=slug,outro.com=slug2" — vazio = inativo.
function customDomainSlug(host: string | null): string | undefined {
  if (!host) return undefined;
  const hostname = host.split(":")[0].toLowerCase();
  for (const entry of (process.env.CUSTOM_DOMAINS ?? "").split(",")) {
    const [domain, slug] = entry.split("=").map((s) => s.trim().toLowerCase());
    if (domain && slug && (hostname === domain || hostname === `www.${domain}`)) return slug;
  }
  return undefined;
}

/** 404 de verdade (status incluído), sem revelar que a rota existe por dentro. */
function notFound() {
  return new NextResponse("Página não encontrada", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // As rotas internas não existem por fora: só pelo caminho secreto.
  if (pathname === "/login" || pathname === "/admin" || pathname.startsWith("/admin/")) {
    return notFound();
  }

  const secret = adminSecret();
  const internal = secret ? internalAdminRoute(pathname, secret) : null;
  if (secret && internal) {
    // Checagem otimista: só olha se o cookie existe. A validação real é em getCurrentAdmin().
    if (internal !== "/login" && !getSessionCookie(request)) {
      return NextResponse.redirect(new URL(`/${secret}/login`, request.url));
    }
    return NextResponse.rewrite(new URL(`${internal}${request.nextUrl.search}`, request.url));
  }

  if (pathname === "/") {
    // Domínio próprio mostra o perfil dele na raiz; senão a raiz leva ao endereço fixo.
    const domainSlug = customDomainSlug(request.headers.get("host"));
    if (domainSlug) return NextResponse.rewrite(new URL(`/${domainSlug}`, request.url));
    return NextResponse.redirect(new URL(`/${PROFILE_SLUG}`, request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Tudo, menos arquivos do Next, API, cliques, mídia e arquivos estáticos.
  matcher: ["/((?!_next/|api/|r/|media/|favicon.ico|robots.txt).*)"],
};
