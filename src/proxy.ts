import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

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

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    // Checagem otimista: só olha se o cookie existe. A validação real é em getCurrentAdmin().
    if (!getSessionCookie(request)) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  // Raiz: domínio próprio → perfil dele; senão, perfil padrão (instância de uma professora).
  const slug = customDomainSlug(request.headers.get("host")) ?? process.env.DEFAULT_PROFILE_SLUG;
  if (pathname === "/" && slug) {
    return NextResponse.rewrite(new URL(`/${slug}`, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/admin/:path*"],
};
