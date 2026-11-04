import { eq } from "drizzle-orm";
import { Suspense } from "react";
import { PageHeader, PageLoading } from "@/components/admin/page-header";
import { db } from "@/db";
import { profile } from "@/db/schema";
import { requireProfile } from "@/lib/admin";
import { AvatarField } from "./avatar-field";
import { ProfileForm } from "./profile-form";

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Perfil" description="O cabeçalho da sua página." />
      <Suspense fallback={<PageLoading />}>
        <EditProfile />
      </Suspense>
    </>
  );
}

async function EditProfile() {
  const { id } = await requireProfile();
  const [p] = await db.select().from(profile).where(eq(profile.id, id));
  return (
    <div className="flex flex-col gap-8">
      <AvatarField avatarUrl={p.avatarUrl} displayName={p.displayName} />
      <ProfileForm defaultValues={{ displayName: p.displayName, bio: p.bio }} publicPath={`/${p.slug}`} />
    </div>
  );
}
