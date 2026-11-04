import "server-only";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { profile, profileMember } from "@/db/schema";
import { auth } from "@/lib/auth";
import { adminHref } from "@/lib/admin-path";

export type CurrentAdmin = {
  user: { id: string; name: string; email: string };
  profile: { id: string; slug: string; displayName: string; timezone: string };
};

/** Usuário logado + perfil que ele administra. Redireciona para /login se não houver. */
export async function getCurrentAdmin(): Promise<CurrentAdmin> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(adminHref("/login"));

  // Hoje cada usuário administra um perfil; multiusuário escolherá entre vários.
  const [membership] = await db
    .select({
      id: profile.id,
      slug: profile.slug,
      displayName: profile.displayName,
      timezone: profile.timezone,
    })
    .from(profileMember)
    .innerJoin(profile, eq(profile.id, profileMember.profileId))
    .where(eq(profileMember.userId, session.user.id))
    .limit(1);
  if (!membership) redirect(adminHref("/login?error=no-profile"));

  const { id, name, email } = session.user;
  return { user: { id, name, email }, profile: membership };
}
