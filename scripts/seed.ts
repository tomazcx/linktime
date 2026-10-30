import "dotenv/config";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { db } from "@/db";
import { account, profile, profileMember, user } from "@/db/schema";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Variável de ambiente ausente: ${name}`);
  return value;
}

async function main() {
  const slug = requireEnv("DEFAULT_PROFILE_SLUG");
  const displayName = process.env.SEED_PROFILE_NAME ?? slug;
  const email = requireEnv("SEED_ADMIN_EMAIL").toLowerCase();
  const password = requireEnv("SEED_ADMIN_PASSWORD");

  const [existingProfile] = await db.select().from(profile).where(eq(profile.slug, slug));
  const profileId =
    existingProfile?.id ??
    (await db.insert(profile).values({ slug, displayName }).returning({ id: profile.id }))[0].id;

  const [existingUser] = await db.select().from(user).where(eq(user.email, email));
  const userId = existingUser?.id ?? randomUUID();
  const passwordHash = await hashPassword(password);

  await db.transaction(async (tx) => {
    if (!existingUser) {
      await tx.insert(user).values({ id: userId, name: displayName, email, emailVerified: true });
      await tx.insert(account).values({
        id: randomUUID(),
        accountId: userId,
        providerId: "credential",
        userId,
        password: passwordHash,
      });
    } else {
      // Mantém a senha do seed sincronizada com o .env
      await tx
        .update(account)
        .set({ password: passwordHash })
        .where(eq(account.userId, userId));
    }

    await tx
      .insert(profileMember)
      .values({ profileId, userId, role: "OWNER" })
      .onConflictDoNothing();
  });

  console.log(`Seed ok: perfil "${slug}" e admin ${email}`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
