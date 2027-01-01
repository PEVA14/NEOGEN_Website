import { MAX_UPLOAD_BYTES, PANEL_IMAGES } from "@/domain/announcement/image";

import type { AnnouncementImage } from "@/domain/announcement";

/** Wider than any size that is kept, and light enough for a phone's connection. */
const SEND_WIDTH = 2200;
const READY = new Set(["image/jpeg", "image/png", "image/webp"]);

/**
 * A phone's photograph weighs more than the server accepts, so a large one is
 * reduced here first. What the browser cannot open is sent as it is: the
 * server decides, and says what is wrong with it.
 */
async function reduce(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(
    () => null,
  );
  if (!bitmap) return file;
  const scale = Math.min(1, SEND_WIDTH / bitmap.width, 3200 / bitmap.height);
  if (scale === 1 && READY.has(file.type) && file.size < MAX_UPLOAD_BYTES) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) return file;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve) =>
    canvas.toBlob((blob) => resolve(blob ?? file), "image/jpeg", 0.93),
  );
}

export async function uploadImage(
  file: File,
): Promise<{ image: AnnouncementImage } | { error: string }> {
  /* A drawing with code inside is refused before anything tries to open it. */
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
    return { error: "image_type" };
  }
  try {
    const body = await reduce(file);
    if (body.size > MAX_UPLOAD_BYTES) return { error: "image_large" };
    const response = await fetch(PANEL_IMAGES, { method: "POST", body });
    const answer = (await response.json()) as { image?: AnnouncementImage; error?: string };
    return answer.image ? { image: answer.image } : { error: answer.error ?? "image_failed" };
  } catch {
    return { error: "image_failed" };
  }
}
