"use client";

import dynamic from "next/dynamic";
import { Suspense, useId, useMemo, useRef, type ReactNode } from "react";

import { getWorld, type WorldId } from "@/config/worlds";
import { useSectionProgress } from "@/hooks/useSectionProgress";

import { CanvasErrorBoundary } from "./CanvasErrorBoundary";
import { HOST_SLOT_STYLE, useHostedScene, useStageHost, type HostedScene } from "./stageHostStore";
import { hasStandIn, StageStandIn, type HomeStage } from "./StageStandIn";
import { useVialStage } from "./useVialStage";

/**
 * Same dynamic import as every other stage, so the three.js chunk is shared
 * and a page that mounts two moments still downloads it once.
 */
const RetaCanvas = dynamic(() => import("./RetaCanvas"), { ssr: false });

/**
 * A PRODUCT, LIVE, INSIDE A SECTION OF TYPE — the GLOW and GHK-Cu moments.
 *
 * The homepage's flagship sections used to show the drawn silhouette while
 * RETA alone got the real object. Now that GLOW and GHK-Cu have their own
 * vials, each section shows its own product in its own world: the amber one
 * lit from within, the copper one on its plinth.
 *
 * WHAT MAKES THIS SAFE TO ADD TWICE. Stages arbitrate for a single WebGL
 * context (`useVialStage`): whichever is most on screen holds it, and the
 * others render the static plate. Scrolling the homepage therefore hands one
 * canvas from the RETA scene to GLOW to GHK-Cu rather than running three. The
 * GLB is fetched only once its section is close, and never at all for a reader
 * who does not scroll that far.
 *
 * THE FALLBACK IS THE SECTION'S OWN DRAWING, passed as children: the same
 * `SpecimenPlate` that was there before. It paints first, covers the load,
 * and is what a reader without WebGL keeps — so nothing here is load-bearing
 * for understanding the product.
 */
export function MomentStage({
  world,
  modelPath,
  label,
  className,
  children,
}: {
  world: WorldId;
  /** Null when the product has no model; the plate then stands alone. */
  modelPath: string | null;
  /** Accessible name for the live object. */
  label: string;
  className?: string;
  /** The static plate: first paint, loading state, and no-WebGL fallback. */
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const { tier, reducedMotion, palette, canRender3D, noWebGL } = useVialStage(box, {
    modelPath,
  });
  const progress = useSectionProgress(box, { mode: "through" });
  const environment = getWorld(world).environment;

  /* The homepage's shared canvas (`StageHost`), when the page has one. */
  const hosted = useStageHost();
  const slot = useRef<HTMLDivElement>(null);
  const hostId = useId();
  const scene = useMemo<HostedScene | null>(
    () =>
      modelPath && palette
        ? {
            modelPath,
            world,
            environment,
            palette,
            progress,
            reducedMotion,
            tier,
            variant: "moment",
          }
        : null,
    [modelPath, palette, world, environment, progress, reducedMotion, tier],
  );
  const live = useHostedScene(hostId, slot, hosted ? scene : null, canRender3D);
  const stage = world as HomeStage;
  const photographed = Boolean(modelPath) && hasStandIn(stage);
  const plate = photographed ? null : children;

  return (
    <div
      ref={box}
      data-home-stage={world}
      className={className}
      data-tier={tier}
      /* Cinematic tier: `motion.css` neutralises anything under this attribute
         for a reader who prefers reduced motion (CONVENTIONS §4). */
      data-motion="cinematic"
      role="img"
      aria-label={label}
    >
      {/* The vial's first frame, photographed, until the live vial is in
          (`StageStandIn`), and for good on a device that cannot run 3D. The
          section's drawn plate remains for a world with no photograph. */}
      {photographed ? <StageStandIn stage={stage} live={live} /> : null}
      {noWebGL || !modelPath ? (
        plate
      ) : hosted ? (
        <div ref={slot} style={HOST_SLOT_STYLE} />
      ) : canRender3D && palette ? (
        <CanvasErrorBoundary fallback={plate}>
          <Suspense fallback={null}>
            <RetaCanvas
              modelPath={modelPath}
              world={world}
              environment={environment}
              palette={palette}
              progress={progress}
              reducedMotion={reducedMotion}
              tier={tier}
              variant="moment"
              /*
               * The canvas COVERS the stage box rather than being laid out by
               * it. A renderer container sized by percentages inside a centred
               * box resolves against a canvas's intrinsic 300 × 150 and comes
               * out squashed; absolute over a box with a known aspect is
               * deterministic at every viewport.
               */
              fill
            />
          </Suspense>
        </CanvasErrorBoundary>
      ) : null}
    </div>
  );
}
