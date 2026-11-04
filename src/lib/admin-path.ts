// O painel (e o login) ficam num caminho secreto definido em ADMIN_PATH, fora do
// código. O proxy reescreve /<ADMIN_PATH>/... para as rotas internas /admin/... e
// /login, e responde 404 para quem acessa /admin ou /login direto.

const ADMIN_PATH_PATTERN = /^[A-Za-z0-9_-]{16,}$/;

/** null quando ausente ou fraco: o painel fica inacessível (falha fechada). */
export function adminSecret(): string | null {
  const value = process.env.ADMIN_PATH;
  return value && ADMIN_PATH_PATTERN.test(value) ? value : null;
}

/** URL pública de uma página do painel: adminHref("/grade") → "/<segredo>/grade". */
export function adminHref(path = ""): string {
  const secret = adminSecret();
  if (!secret) throw new Error("ADMIN_PATH ausente ou curta demais (mínimo 16 caracteres: letras, números, - ou _)");
  return `/${secret}${path}`;
}

/** Caminho público → rota interna. null se não for do painel. */
export function internalAdminRoute(pathname: string, secret: string): string | null {
  const prefix = `/${secret}`;
  if (pathname !== prefix && !pathname.startsWith(`${prefix}/`)) return null;
  const rest = pathname.slice(prefix.length);
  if (rest === "/login") return "/login";
  return `/admin${rest === "/" ? "" : rest}`;
}
