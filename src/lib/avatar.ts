// Chaves e URLs das fotos de perfil. Cada upload ganha uma chave nova, então a
// URL pode ser cacheada para sempre (immutable).

export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
export const AVATAR_SIZE = 512;

const MEDIA_PREFIX = "/media/";
const AVATAR_KEY = /^avatars\/[0-9a-f-]{36}\/[A-Za-z0-9_-]{8,64}\.webp$/;

export function avatarKey(profileId: string, id: string): string {
  return `avatars/${profileId}/${id}.webp`;
}

export function isAvatarKey(key: string): boolean {
  return AVATAR_KEY.test(key);
}

export function mediaUrl(key: string): string {
  return `${MEDIA_PREFIX}${key}`;
}

/** Chave no bucket de uma URL /media/...; null para caminhos estáticos ou links externos. */
export function keyFromMediaUrl(url: string | null): string | null {
  if (!url?.startsWith(MEDIA_PREFIX)) return null;
  const key = url.slice(MEDIA_PREFIX.length);
  return isAvatarKey(key) ? key : null;
}
