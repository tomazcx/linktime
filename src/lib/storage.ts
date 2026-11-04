import "server-only";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

// Bucket S3-compatível (Railway). É privado: os arquivos são servidos por /media/[...key].

let client: S3Client | undefined;

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} não configurada`);
  return value;
}

function s3() {
  client ??= new S3Client({
    endpoint: env("S3_ENDPOINT"),
    region: process.env.S3_REGION ?? "auto",
    credentials: {
      accessKeyId: env("S3_ACCESS_KEY_ID"),
      secretAccessKey: env("S3_SECRET_ACCESS_KEY"),
    },
  });
  return client;
}

export async function putObject(key: string, body: Uint8Array, contentType: string) {
  await s3().send(
    new PutObjectCommand({ Bucket: env("S3_BUCKET"), Key: key, Body: body, ContentType: contentType }),
  );
}

/** null quando o objeto não existe. */
export async function getObject(key: string) {
  try {
    const res = await s3().send(new GetObjectCommand({ Bucket: env("S3_BUCKET"), Key: key }));
    if (!res.Body) return null;
    return { body: res.Body.transformToWebStream(), contentType: res.ContentType, size: res.ContentLength };
  } catch (error) {
    if (error instanceof Error && (error.name === "NoSuchKey" || error.name === "NotFound")) return null;
    throw error;
  }
}

export async function deleteObject(key: string) {
  await s3().send(new DeleteObjectCommand({ Bucket: env("S3_BUCKET"), Key: key }));
}
