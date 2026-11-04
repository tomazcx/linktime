"use client";

import { useState, useTransition } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { AVATAR_MAX_BYTES } from "@/lib/avatar";
import { cn } from "@/lib/utils";
import { removeAvatar, uploadAvatar, type AvatarState } from "./avatar-actions";

const MAX_DIMENSION = 1024;

export function AvatarField({ avatarUrl, displayName }: { avatarUrl: string | null; displayName: string }) {
  const [url, setUrl] = useState(avatarUrl);
  const [state, setState] = useState<AvatarState>({});
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<AvatarState>) {
    startTransition(async () => {
      const result = await action();
      setState(result);
      if (result.ok) setUrl(result.avatarUrl ?? null);
    });
  }

  function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    run(async () => {
      const upload = await downscale(file);
      if (upload.size > AVATAR_MAX_BYTES) return { ok: false, message: "A imagem pode ter até 5 MB." };
      const formData = new FormData();
      formData.set("avatar", upload);
      return uploadAvatar({}, formData);
    });
  }

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm leading-none font-medium select-none">Foto</span>
      <div className="flex items-center gap-4">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- já servida em 512px pelo /media
          <img src={url} alt="Sua foto atual" width={80} height={80} className="size-20 rounded-full object-cover" />
        ) : (
          <div
            aria-hidden
            className="flex size-20 items-center justify-center rounded-full bg-muted text-2xl text-muted-foreground"
          >
            {initials}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <label
            className={cn(
              buttonVariants({ variant: "outline" }),
              "cursor-pointer has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              pending && "pointer-events-none opacity-50",
            )}
          >
            {pending ? "Enviando…" : url ? "Trocar foto" : "Escolher foto"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={pending}
              onChange={onChange}
            />
          </label>
          {url && (
            <Button type="button" variant="ghost" disabled={pending} onClick={() => run(() => removeAvatar())}>
              Remover
            </Button>
          )}
        </div>
      </div>
      <p
        role="status"
        className={cn("text-xs", state.ok === false ? "text-destructive" : "text-muted-foreground")}
      >
        {state.message ?? "JPG, PNG ou WebP. A foto é recortada em círculo."}
      </p>
    </div>
  );
}

/** Reduz no navegador para não subir fotos de 10 MB do celular. Se falhar, envia o original. */
async function downscale(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1024 * 1024) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.9));
    return blob ?? file;
  } catch {
    return file;
  }
}
