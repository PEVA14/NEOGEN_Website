import { MAX_UPLOAD_BYTES } from "@/domain/announcement";
import { prepareImage } from "@/server/announcementImage";
import { signal } from "@/server/observe";
import { currentOperator, opsConfigured } from "@/server/ops/auth";
import { sameOriginPost } from "@/server/ops/sameOrigin";
import { announcementStore } from "@/server/persistence";
import { consume, RULES } from "@/server/security/rateLimit";

/**
 * A PICTURE FOR AN ANNOUNCEMENT, uploaded as soon as it is chosen so that the
 * preview shows the one that will be published. It belongs to nothing until
 * the announcement is saved; an abandoned one is deleted after a day.
 *
 * Answers `{ image }`, or `{ error }` with a code the page turns into words.
 */
export const dynamic = "force-dynamic";

const refuse = (error: string, status: number) => Response.json({ error }, { status });

/** The body, or null as soon as it grows past the limit, whatever it declared. */
async function readBody(request: Request): Promise<Uint8Array | null> {
  if (Number(request.headers.get("content-length")) > MAX_UPLOAD_BYTES) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body?.getReader();
  for (let read = await reader?.read(); read && !read.done; read = await reader!.read()) {
    size += read.value.length;
    if (size > MAX_UPLOAD_BYTES) {
      await reader!.cancel();
      return null;
    }
    chunks.push(read.value);
  }
  return Buffer.concat(chunks);
}

export async function POST(request: Request): Promise<Response> {
  if (!opsConfigured()) return new Response("Not found", { status: 404 });
  const operator = await currentOperator();
  if (!operator) return refuse("session", 401);
  if (!sameOriginPost(request)) return refuse("image_failed", 403);
  if (!(await consume(RULES.announcementImage, [operator]))) return refuse("image_many", 429);

  const bytes = await readBody(request);
  if (!bytes) return refuse("image_large", 413);
  const made = await prepareImage(bytes);
  if (!made.ok) {
    signal("announcement.image_refused", "info", { reason: made.reason, operator });
    return refuse(made.reason, 422);
  }
  const { id, width, height, tone } = made.image;
  try {
    await announcementStore().saveImage(made.image);
  } catch {
    signal("announcement.unavailable", "error", { operator });
    return refuse("image_failed", 503);
  }
  return Response.json({ image: { id, width, height, tone } });
}
