/** Tudo que a página pública de um perfil lê. Invalidado a cada save no admin. */
export const profileTag = (profileId: string) => `profile:${profileId}`;
/** Resolução de slug → perfil (inclusive "não encontrado"). */
export const slugTag = (slug: string) => `slug:${slug}`;
