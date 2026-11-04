import "server-only";
import { createHmac } from "node:crypto";
import { and, desc, eq, gte, lt } from "drizzle-orm";
import { db } from "@/db";
import { loginAttempt } from "@/db/schema";
import { LOGIN_RULES, retryAfterMs } from "@/lib/login-limits";

const LONGEST_WINDOW = Math.max(...LOGIN_RULES.map((r) => r.windowMs));
const MAX_COUNTED = Math.max(...LOGIN_RULES.map((r) => r.max));

/** IP com HMAC: dá para limitar sem guardar o endereço de ninguém. */
export function hashIp(ip: string): string {
  return createHmac("sha256", process.env.BETTER_AUTH_SECRET ?? "linktime").update(ip).digest("hex").slice(0, 32);
}

/** Tempo de espera (ms) se o IP ou a conta estiverem bloqueados; 0 se liberado. */
export async function loginBlockedFor(ipHash: string, email: string, now = new Date()): Promise<number> {
  const since = new Date(now.getTime() - LONGEST_WINDOW);
  const failures = (key: "ip" | "account") =>
    db
      .select({ at: loginAttempt.createdAt })
      .from(loginAttempt)
      .where(
        and(
          key === "ip" ? eq(loginAttempt.ipHash, ipHash) : eq(loginAttempt.email, email),
          eq(loginAttempt.success, false),
          gte(loginAttempt.createdAt, since),
        ),
      )
      .orderBy(desc(loginAttempt.createdAt))
      .limit(MAX_COUNTED)
      .then((rows) => rows.map((r) => r.at));

  const [byIp, byAccount] = await Promise.all([failures("ip"), failures("account")]);
  return Math.max(
    ...LOGIN_RULES.map((rule) => retryAfterMs(rule.key === "ip" ? byIp : byAccount, now, rule)),
  );
}

export async function recordLoginAttempt(ipHash: string, email: string, success: boolean) {
  await db.insert(loginAttempt).values({ ipHash, email, success });
  if (success) {
    // Acertou: zera as falhas deste IP nesta conta (as de outros IPs continuam contando).
    await db
      .delete(loginAttempt)
      .where(and(eq(loginAttempt.ipHash, ipHash), eq(loginAttempt.email, email), eq(loginAttempt.success, false)));
  }
  // Limpeza: nada precisa ficar além da maior janela.
  await db.delete(loginAttempt).where(lt(loginAttempt.createdAt, new Date(Date.now() - LONGEST_WINDOW)));
}
