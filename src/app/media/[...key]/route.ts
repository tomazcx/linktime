import { isAvatarKey } from "@/lib/avatar";
import { getObject } from "@/lib/storage";

// Serve arquivos do bucket privado. Só chaves conhecidas (fotos de perfil); cada
// upload gera uma chave nova, então o cache pode ser permanente.
export async function GET(_request: Request, ctx: RouteContext<"/media/[...key]">) {
  const key = (await ctx.params).key.join("/");
  if (!isAvatarKey(key)) return new Response("Not found", { status: 404 });

  const object = await getObject(key);
  if (!object) return new Response("Not found", { status: 404 });

  return new Response(object.body, {
    headers: {
      "Content-Type": object.contentType ?? "image/webp",
      ...(object.size ? { "Content-Length": String(object.size) } : {}),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
