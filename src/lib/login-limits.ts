// Regras de limite de login. Lógica pura (testável); a persistência fica em login-guard.ts.

export type LimitRule = { key: "ip" | "account"; max: number; windowMs: number };

const MIN = 60_000;

export const LOGIN_RULES: LimitRule[] = [
  // Quem erra muito de um mesmo lugar espera 15 minutos…
  { key: "ip", max: 5, windowMs: 15 * MIN },
  // …e há um teto diário por IP, para tentativas lentas e insistentes.
  { key: "ip", max: 20, windowMs: 24 * 60 * MIN },
  // Ataque distribuído (vários IPs) contra a mesma conta.
  { key: "account", max: 20, windowMs: 60 * MIN },
];

/**
 * Quanto falta (ms) para liberar, dadas as falhas recentes (mais novas primeiro).
 * 0 = liberado. Libera quando a falha que completou o limite sai da janela.
 */
export function retryAfterMs(failuresNewestFirst: Date[], now: Date, rule: LimitRule): number {
  const inWindow = failuresNewestFirst.filter((d) => now.getTime() - d.getTime() < rule.windowMs);
  if (inWindow.length < rule.max) return 0;
  const oldestCounted = inWindow[rule.max - 1];
  return Math.max(0, oldestCounted.getTime() + rule.windowMs - now.getTime());
}

/** IP do cliente atrás do proxy do Railway: X-Real-IP, senão o último salto do X-Forwarded-For. */
export function clientIp(headers: Headers): string {
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  const forwarded = headers.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean);
  return forwarded?.at(-1) ?? "unknown";
}

export function formatWait(ms: number): string {
  const minutes = Math.ceil(ms / MIN);
  if (minutes < 60) return minutes <= 1 ? "1 minuto" : `${minutes} minutos`;
  const hours = Math.ceil(minutes / 60);
  return hours === 1 ? "1 hora" : `${hours} horas`;
}
