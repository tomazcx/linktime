import "server-only";
import { updateTag } from "next/cache";
import { profileTag } from "@/lib/cache-tags";
import { getCurrentAdmin } from "@/lib/session";

/** Perfil do admin logado. Toda mutação filtra por este id. */
export async function requireProfile() {
  return (await getCurrentAdmin()).profile;
}

/** Faz a página pública refletir o save imediatamente. Só em Server Actions. */
export function revalidateProfile(profileId: string) {
  updateTag(profileTag(profileId));
}
