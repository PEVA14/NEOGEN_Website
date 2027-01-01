import { isImageId } from "@/domain/announcement";
import { visibleImage } from "@/server/announcements";

/**
 * A visible announcement's picture. A draft's, a scheduled one's or a finished
 * one's is a 404, the same answer as a picture that never existed.
 *
 * The content behind an id never changes, so a browser may keep it a day; the
 * shared cache keeps it five minutes, which spares the database and still lets
 * go of a picture soon after its announcement is taken down.
 */
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; width: string }> },
): Promise<Response> {
  const { id, width } = await params;
  const bytes =
    isImageId(id) && /^\d{3,4}$/.test(width) ? await visibleImage(id, Number(width)) : null;
  if (!bytes) {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/webp",
      "Content-Security-Policy": "default-src 'none'",
      "Cache-Control": "public, max-age=86400, immutable",
      "CDN-Cache-Control": "public, max-age=300",
    },
  });
}
