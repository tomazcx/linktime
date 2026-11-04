import { randomUUID } from "node:crypto";
import { and, asc, eq } from "drizzle-orm";
import { hashPassword, verifyPassword } from "better-auth/crypto";
import { db } from "@/db";
import { account, profile, profileMember, session, user } from "@/db/schema";
import { PROFILE_SLUG } from "@/lib/site";

const MIN_PASSWORD = 12;

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Variável de ambiente ausente: ${name}`);
  return value;
}

/**
 * O .env é a fonte das credenciais do painel: garante o perfil (no endereço fixo),
 * a conta da dona com ADMIN_EMAIL/ADMIN_PASSWORD e o vínculo entre os dois.
 * Roda ao subir o servidor e no `npm run db:seed`. Idempotente.
 */
export async function syncAdminFromEnv() {
  const email = requireEnv("ADMIN_EMAIL").toLowerCase();
  const password = requireEnv("ADMIN_PASSWORD");
  if (password.length < MIN_PASSWORD) {
    throw new Error(`ADMIN_PASSWORD precisa ter pelo menos ${MIN_PASSWORD} caracteres`);
  }
  const displayName = process.env.PROFILE_NAME?.trim() || "Leminski Yoga";

  // Instância de um perfil só: usa o que existir (renomeando para o endereço fixo).
  const [existing] = await db.select().from(profile).orderBy(asc(profile.createdAt)).limit(1);
  const profileId = existing
    ? existing.id
    : (await db.insert(profile).values({ slug: PROFILE_SLUG, displayName }).returning({ id: profile.id }))[0].id;
  if (existing && existing.slug !== PROFILE_SLUG) {
    await db.update(profile).set({ slug: PROFILE_SLUG }).where(eq(profile.id, profileId));
  }

  // Dona atual do perfil (o e-mail pode ter mudado no .env) ou quem já usa o e-mail.
  const [owner] = await db
    .select({ id: user.id, email: user.email })
    .from(profileMember)
    .innerJoin(user, eq(user.id, profileMember.userId))
    .where(and(eq(profileMember.profileId, profileId), eq(profileMember.role, "OWNER")))
    .limit(1);
  const [byEmail] = owner ? [] : await db.select({ id: user.id, email: user.email }).from(user).where(eq(user.email, email));
  const current = owner ?? byEmail;

  let changed = false;
  await db.transaction(async (tx) => {
    if (!current) {
      const userId = randomUUID();
      await tx.insert(user).values({ id: userId, name: displayName, email, emailVerified: true });
      await tx.insert(account).values({
        id: randomUUID(),
        accountId: userId,
        providerId: "credential",
        userId,
        password: await hashPassword(password),
      });
      await tx.insert(profileMember).values({ profileId, userId, role: "OWNER" });
      return;
    }

    if (current.email !== email) {
      await tx.update(user).set({ email }).where(eq(user.id, current.id));
      changed = true;
    }

    const credential = and(eq(account.userId, current.id), eq(account.providerId, "credential"));
    const [acc] = await tx.select({ password: account.password }).from(account).where(credential);
    if (!acc) {
      await tx.insert(account).values({
        id: randomUUID(),
        accountId: current.id,
        providerId: "credential",
        userId: current.id,
        password: await hashPassword(password),
      });
    } else if (!acc.password || !(await verifyPassword({ hash: acc.password, password }))) {
      await tx.update(account).set({ password: await hashPassword(password) }).where(credential);
      changed = true;
    }

    await tx.insert(profileMember).values({ profileId, userId: current.id, role: "OWNER" }).onConflictDoNothing();

    // Trocou e-mail ou senha: derruba as sessões abertas com as credenciais antigas.
    if (changed) await tx.delete(session).where(eq(session.userId, current.id));
  });

  return { email, slug: PROFILE_SLUG, changed };
}
