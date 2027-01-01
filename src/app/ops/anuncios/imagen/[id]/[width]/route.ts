import { isImageId } from "@/domain/announcement";
import { currentOperator } from "@/server/ops/auth";
import { announcementStore } from "@/server/persistence";

/** Any announcement's picture, published or not, for a signed-in operator. */
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; width: string }> },
): Promise<Response> {
  const { id, width } = await params;
  const allowed = isImageId(id) && /^\d{3,4}$/.test(width) && (await currentOperator()) !== null;
  const bytes = allowed
    ? await announcementStore()
        .imageFile(id, Number(width))
        .catch(() => null)
    : null;
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "image/webp" } });
}
