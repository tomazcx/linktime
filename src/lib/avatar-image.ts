import "server-only";
import sharp from "sharp";
import { AVATAR_SIZE } from "@/lib/avatar";

/**
 * Normaliza a foto: aplica a rotação do EXIF, recorta quadrado e converte para
 * WebP. Reencodar também descarta metadados (GPS da câmera). null se não for imagem.
 */
export async function processAvatar(input: Uint8Array): Promise<Uint8Array | null> {
  try {
    return await sharp(input, { limitInputPixels: 50_000_000 })
      .rotate()
      .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: "cover", position: "attention" })
      .webp({ quality: 85 })
      .toBuffer();
  } catch {
    return null;
  }
}
