"use server";

import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { profile } from "@/db/schema";
import { requireProfile, revalidateProfile } from "@/lib/admin";
import { AVATAR_MAX_BYTES, avatarKey, keyFromMediaUrl, mediaUrl } from "@/lib/avatar";
import { processAvatar } from "@/lib/avatar-image";
import { deleteObject, putObject } from "@/lib/storage";

export type AvatarState = { ok?: boolean; message?: string; avatarUrl?: string | null };

export async function uploadAvatar(_prev: AvatarState, formData: FormData): Promise<AvatarState> {
  const current = await requireProfile();
  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Escolha uma imagem." };
  if (file.size > AVATAR_MAX_BYTES) return { ok: false, message: "A imagem pode ter até 5 MB." };

  const image = await processAvatar(new Uint8Array(await file.arrayBuffer()));
  if (!image) return { ok: false, message: "Não consegui ler esta imagem. Use JPG, PNG ou WebP." };

  const key = avatarKey(current.id, randomBytes(12).toString("base64url"));
  try {
    await putObject(key, image, "image/webp");
  } catch (error) {
    console.error("Falha ao enviar a foto", error);
    return { ok: false, message: "Não foi possível salvar a foto agora. Tente de novo." };
  }

  const url = mediaUrl(key);
  const previous = await swapAvatar(current.id, url);
  await removeStored(previous);
  revalidateProfile(current.id);
  return { ok: true, message: "Foto atualizada.", avatarUrl: url };
}

export async function removeAvatar(): Promise<AvatarState> {
  const current = await requireProfile();
  const previous = await swapAvatar(current.id, null);
  await removeStored(previous);
  revalidateProfile(current.id);
  return { ok: true, message: "Foto removida.", avatarUrl: null };
}

async function swapAvatar(profileId: string, url: string | null) {
  const [row] = await db.select({ avatarUrl: profile.avatarUrl }).from(profile).where(eq(profile.id, profileId));
  await db.update(profile).set({ avatarUrl: url }).where(eq(profile.id, profileId));
  return row?.avatarUrl ?? null;
}

/** Apaga do bucket a foto anterior. Falhar aqui só deixa um arquivo órfão. */
async function removeStored(url: string | null) {
  const key = keyFromMediaUrl(url);
  if (!key) return;
  await deleteObject(key).catch((error) => console.error("Falha ao apagar foto antiga", error));
}
