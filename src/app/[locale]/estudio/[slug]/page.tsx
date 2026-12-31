import { notFound } from "next/navigation";
import { Suspense } from "react";

import { StudioView } from "@/components/experience/studio/StudioView";
import { labelFor } from "@/components/experience/studio/labelText";
import { productMedia } from "@/content/media";
import { formatStrength, presentationRange, publishedProducts } from "@/data/catalog";

import type { Metadata } from "next";

/**
 * THE PRODUCT STUDIO — development only.
 *
 * Renders a product's real GLB as a studio photograph so its frame can be
 * captured to a static commerce image (`scripts/capture-studio.mjs`). It is a
 * tool, not a page: a real 404 in production, never indexed, never linked.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/** Rendered on demand in development; no page exists in a build. */
export function generateStaticParams() {
  return [];
}

export default async function StudioPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ variant?: string }>;
}) {
  const { slug } = await params;
  if (process.env.NODE_ENV === "production") notFound();
  const product = publishedProducts.find((p) => p.slug === slug);
  if (!product) notFound();
  /* `?variant=reta-10mg` prints that presentation instead of the range. An
     unknown one is a 404: a mistyped id must not photograph a wrong label. */
  const { variant: asked } = await searchParams;
  const variant = product.variants.find((v) => v.id === asked);
  if (asked && !variant) notFound();
  const line = variant ? formatStrength(variant.strength) : presentationRange(product);
  return (
    <main style={{ background: "#05070c", minHeight: "100vh", padding: "24px 0" }}>
      <Suspense>
        <StudioView
          slug={slug}
          label={labelFor(slug, product.name, line)}
          model={productMedia(slug).model}
        />
      </Suspense>
    </main>
  );
}
