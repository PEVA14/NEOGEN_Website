"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  ViewTransition,
  type ComponentType,
  type ReactNode,
} from "react";
import { preload } from "react-dom";

import { CanvasErrorBoundary } from "@/components/experience/CanvasErrorBoundary";
import type { RetaCanvasProps } from "@/components/experience/RetaCanvas";
import { useVialStage } from "@/components/experience/useVialStage";
import { VialFallback } from "@/components/experience/VialFallback";
import type { PointerState, StageAnchor } from "@/components/experience/VialModel";
import { useSelectedPresentation } from "@/components/commerce/usePresentation";
import type { StudioLabel } from "@/components/experience/studio/labelText";
import type { ProductImage } from "@/content/media";
import { getWorld, type WorldEnvironment, type WorldId } from "@/config/worlds";
import { useFinePointer } from "@/hooks/useFinePointer";
import { StageSpecimen } from "@/components/vial-transition/SpecimenLayers";
import { names, specimenFor } from "@/components/vial-transition/specimens";
import { useStageHandoff, useWorldOrigin } from "@/components/vial-transition/useStageHandoff";

import { createProbe, type SpecimenProbe } from "@/components/experience/specimenProbe";

import { useFormation } from "./formation";
import { BurnishField, useBurnishArrival } from "./ghk/BurnishField";
import { GlowLamp, useGlowArrival } from "./glow/GlowLight";
import reta from "./reta/reta.module.css";
import { LIVE_FRAME_MARGIN } from "./liveFrame";
import {
  ProductGallery,
  type GalleryCopy,
  type GalleryMedia,
  type GalleryView,
} from "./gallery/ProductGallery";
import { SpecimenInspection } from "./SpecimenInspection";
import styles from "./ProductStage.module.css";

/* three.js arrives only with the canvas, never in the page's initial payload. */
async function loadViewer(modelPath: string): Promise<ComponentType<RetaCanvasProps>> {
  const [canvas] = await Promise.all([
    import("@/components/experience/RetaCanvas"),
    // The label is drawn on arrival: its lockup and its face must be in hand.
    import("@/components/experience/studio/label").then((m) => m.loadBrandArtwork()),
    document.fonts.ready,
    import("@/components/experience/preloadVial").then((m) => m.vialReady(modelPath)),
  ]);
  return canvas.default;
}

/**
 * The presenter's pose track has a single stop, so the rig has no progress to
 * read. A shared frozen ref keeps the canvas API unchanged without pretending
 * there is a scroll sequence here.
 */
const restingProgress = { current: 0 };

/** The vial's place in its canvas — see `anchor` below. */
const LIVE_ANCHOR: StageAnchor = {
  x: 0.5,
  y: 0.5,
  height: 1 / (1 + 2 * LIVE_FRAME_MARGIN),
  weight: 1,
};

/** The live box's offsets from the media frame, as an `inset`. */
const LIVE_FRAME_INSET = `${-LIVE_FRAME_MARGIN * 100}%`;

interface ProductStageProps {
  world: WorldId;
  modelPath: string | null;
  environment: WorldEnvironment;
  /** The rendered still, from `content/media`. */
  poster: ProductImage | null;
  /** Accessible name for the object, used by the frame and by the diagram. */
  posterAlt: string;
  loadingLabel: string;
  staticLabel: string;

  /** The gallery laid over the frame; its first view is this live vial. */
  gallery: GalleryMedia;
  galleryCopy: GalleryCopy;
  /** The name the vial prints (`labelFor`); its strength follows the buy box. */
  printed: Pick<StudioLabel, "name" | "verbatim">;
  /**
   * The world's environment study, drawn behind the static still — see
   * `WorldMaterial`. Server-rendered and passed in, so this client component
   * does not decide what a world looks like.
   */
  material?: ReactNode;
  /** Edge instrumentation that stays visible over a live model. */
  frameMarks?: ReactNode;
  /**
   * The compound's name, set across the field behind everything.
   *
   * Decorative and `aria-hidden`: the commerce panel renders the name as the
   * page's real heading a few hundred pixels to the right, and announcing it
   * twice helps nobody. It is the same device as the Hero's ghosted wordmark
   * and the specimen plate's ghosted name — the one composition NEOGEN repeats
   * at every scale, which is what makes a flagship page read as the same
   * system as the card that led to it.
   */
  wordmark?: string;
  /** What one column shows before the gallery (`ProductLead`). */
  lead: ReactNode;
  /** The commerce panel, server-rendered. */
  children: ReactNode;
  /**
   * What the frame reads off the label when it faces the lens — verified
   * copy only. Used only by a world with an inspection (`config/worlds.ts`),
   * and only once the live vial has drawn.
   */
  inspection?: string[];
  /**
   * The product, so its split studio still can stand in for the object and
   * receive the card's specimen (the vial transition). Absent → the drawn
   * stand-in.
   */
  slug?: string;
}

/** From the specimen's landing to the 3D's start, while its world still forms. */
const NEARLY_FORMED_MS = 250;

function useNearlyFormed(landed: boolean): boolean {
  const [nearly, setNearly] = useState(false);
  useEffect(() => {
    if (!landed) return;
    const timer = window.setTimeout(() => setNearly(true), NEARLY_FORMED_MS);
    return () => window.clearTimeout(timer);
  }, [landed]);
  return nearly;
}

/**
 * THE PRODUCT PAGE'S OPENING COMPOSITION.
 *
 * Product media, product identity and commerce, held together by grid,
 * proportion and typography rather than by a sequence. It is deliberately
 * STATIC: nothing here is scroll-driven, nothing plays on arrival, and the page
 * is complete the instant it paints.
 *
 * The only motion is the object's own — a slow passive turn with a restrained
 * pointer response, the way a museum vitrine rotates. That is product media
 * behaving like product media.
 *
 * WHY IT IS NOT A CINEMATIC SEQUENCE
 * ----------------------------------
 * Mounting the WebGL layer costs one ~240ms burst of main-thread work, and any
 * animation sharing a frame budget with it visibly breaks (CONVENTIONS §11). So
 * the sophistication is spent where it holds up at any frame rate:
 * composition, type scale, the instrument marks on the media frame, the column
 * rule, and the seam into Quiet Mode below.
 *
 * The one arrival is the VIAL TRANSITION (`components/vial-transition`): from a
 * catalogue card, the card's vial flies into the media frame and this world
 * opens around it. It keeps the rule above by holding the canvas back until
 * the flight has landed — the still stands in, and dissolves once the canvas
 * has drawn.
 */
export function ProductStage({
  world,
  modelPath,
  environment,
  poster,
  posterAlt,
  loadingLabel,
  staticLabel,
  gallery,
  galleryCopy,
  printed,
  material,
  frameMarks,
  wordmark,
  lead,
  children,
  slug,
  inspection,
}: ProductStageProps) {
  const [selected] = useSelectedPresentation(gallery.presentations.map((p) => p.id));
  const [view, setView] = useState<GalleryView>("live");
  const strength = gallery.presentations.find((p) => p.id === selected)?.strength;
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  /*
   * OFF STAGE (V1 freeze). A world's looping light — GLOW's sheen across its
   * gold name — means something only while it can be seen, but an infinite
   * CSS animation keeps the browser recalculating style every frame wherever
   * the reader is (measured: 60 recalcs/s at the page's foot). The stage
   * marks itself `data-offstage` once it leaves the viewport and the world's
   * CSS pauses its loop there; scrolling back resumes it mid-pass.
   */
  const [offstage, setOffstage] = useState(false);
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setOffstage(!entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handoff = useStageHandoff(slug ?? "");
  // A card's specimen was in flight here when the page was made.
  const [flown] = useState(handoff.holding);
  const { tier, reducedMotion, palette, canRender3D, noWebGL } = useVialStage(stage, {
    modelPath,
    keep: true,
    eager: flown,
  });
  const finePointer = useFinePointer();

  /*
   * Whether a live viewer will actually mount.
   *
   * Only RETA has a GLB; GLOW and GHK-Cu fall back to the static plate. The
   * cursor hint used to be gated on the POINTER alone, so both of those pages
   * told a mouse user the view responds to the cursor while showing a flat
   * silhouette that does not. A hint for an interaction that is not there is
   * worse than no hint.
   */
  /*
   * THE VIAL TRANSITION. While a specimen is in flight from a card, the
   * canvas is not mounted at all: its boot is ~240ms of main thread and would
   * land inside the animation. It mounts once the flight has landed, behind
   * the specimen, which stands in until the canvas has drawn.
   */
  const standIn = slug ? (specimenFor(slug)?.stage ?? null) : null;
  /*
   * THE WORLD FORMING AROUND IT (flagship idea #3, RETA first): the world's
   * light and the instrument's lines, timed with the flight — `formation.ts`.
   * Only with a stand-in, which is what holds the object while it forms.
   */
  const worldFormation = standIn ? getWorld(world).formation : null;
  const formation = worldFormation === "calibration" ? worldFormation : null;
  const formed = useFormation(slug ?? "", formation, stage, panel);
  /*
   * GLOW's world is lit by its specimen (flagship idea #5, `glow/`): its own
   * arrival, and its own light.
   */
  const glowing = worldFormation === "illumination";
  const glow = useGlowArrival(slug ?? "", glowing, stage, panel);
  /*
   * GHK-Cu's world is matter that responds to its specimen (flagship idea #6,
   * `ghk/`): a copper plate the vial burnishes as it travels and lands.
   */
  const burnishing = worldFormation === "burnish";
  const burnish = useBurnishArrival(slug ?? "", burnishing);
  /*
   * THE 3D STARTS AS THE WORLD SETTLES, NOT AFTER (owner, 2026-12-22: the vial
   * "takes some time to load, sometimes a little too long"). Held to the very
   * end of the arrival, the live vial came 2.5–3.1 s after the tap. The last
   * stretch of every arrival is an ease-out that has all but stopped moving.
   */
  const nearlyFormed = useNearlyFormed(!handoff.holding);
  const forming = formed.forming || glow.forming || burnish.forming;
  const held = standIn !== null && (handoff.holding || (forming && !nearlyFormed));

  // The model downloads with the page, not once the 3D's code has arrived…
  if (modelPath) {
    preload(modelPath, { as: "fetch", crossOrigin: "anonymous", fetchPriority: "low" });
  }
  // …and is unpacked, and the code readied, as soon as the specimen has landed.
  const [RetaCanvas, setRetaCanvas] = useState<ComponentType<RetaCanvasProps> | null>(null);
  const readying = canRender3D || (flown && !handoff.holding && !noWebGL);
  useEffect(() => {
    if (!readying || !modelPath) return;
    let wanted = true;
    void loadViewer(modelPath)
      .then((component) => wanted && setRetaCanvas(() => component))
      // The still stays: a chunk that cannot be fetched is not an error page.
      .catch(() => undefined);
    return () => {
      wanted = false;
    };
  }, [readying, modelPath]);
  // The world's opening circle, for the worlds that have no formation yet.
  useWorldOrigin(slug ?? "", standIn !== null && !worldFormation && handoff.holding, stage, panel);

  const viewer =
    canRender3D && modelPath && palette && !held && RetaCanvas
      ? { modelPath, palette, RetaCanvas }
      : null;

  /*
   * Where the object sits: the centre of its canvas, at the media frame's
   * share of the canvas height. The canvas is the frame grown by
   * `LIVE_FRAME_MARGIN` on every side, so this holds on every screen and
   * through every resize without measuring anything — and the camera always
   * looks straight at the vial. (The canvas used to cover the whole stage, so
   * the vial sat off its axis: seen a little from the side on a laptop and from
   * below on a phone, where the stage runs on under the purchase panel.)
   */
  const anchor = useRef<StageAnchor>(LIVE_ANCHOR);
  // `turn` is the homepage turntable's accumulated cursor drive; the presenter
  // ignores it and keeps its restrained yaw response.
  const pointer = useRef<PointerState>({ x: 0, y: 0, active: false, turn: 0 });

  /*
   * INSPECTION (flagship idea #4): the live vial, read by its frame as it
   * turns — `SpecimenInspection`. From the moment the canvas has drawn, which
   * after a card tap is after the world has formed: it belongs to the quiet
   * page. The probe is how the scene reports where the specimen stands.
   */
  const [initialProbe] = useState(createProbe);
  const probe = useRef<SpecimenProbe>(initialProbe);
  const inspectable = Boolean(inspection) && getWorld(world).inspection && standIn !== null;
  const turnSpecimen = useCallback((radians: number) => {
    pointer.current.turn += radians;
    probe.current.invalidate();
  }, []);

  /*
   * Pointer response. A cached rect rather than a measurement per move: the
   * stage does not resize while a cursor is travelling across it.
   */
  useEffect(() => {
    const node = stage.current;
    if (!node || !finePointer || reducedMotion) return;

    // Captured once: the cleanup must not reach through `.current`, which the
    // lint rule rightly treats as possibly a different object by then.
    const drive = pointer.current;

    let box = node.getBoundingClientRect();
    let last: number | null = null;

    const enter = (event: PointerEvent) => {
      box = node.getBoundingClientRect();
      last = box.width > 0 ? (event.clientX - box.left) / box.width : null;
    };

    const move = (event: PointerEvent) => {
      if (box.width === 0 || box.height === 0) return;

      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;

      // One traverse of the stage is one revolution — the homepage's drive,
      // accumulated rather than mapped from position, so the object keeps the
      // angle it reached instead of unwinding when the cursor leaves.
      if (last !== null) drive.turn += (x - last) * Math.PI * 2;
      last = x;

      drive.x = x * 2 - 1;
      drive.y = y * 2 - 1;
      drive.active = true;
    };

    const leave = () => {
      last = null;
      drive.active = false;
    };

    node.addEventListener("pointerenter", enter);
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", leave);

    return () => {
      node.removeEventListener("pointerenter", enter);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", leave);
      // `turn` survives deliberately: it is where the object currently is, and
      // zeroing it would spin the vial back on any re-subscribe.
      last = null;
      drive.active = false;
    };
  }, [finePointer, reducedMotion]);

  /*
   * THE PICTURE MUST BE OF WHAT IS SELECTED. The live vial re-letters itself;
   * the stand-in is a photograph per presentation, the one a card was opened on
   * included. Where one was never taken and no live vial runs (no WebGL), the
   * choice is shown on its own front photograph instead.
   */
  const running = viewer !== null && handoff.live;
  const shot = gallery.presentations.find((p) => p.id === selected)?.standIn;
  const mislabelled =
    !running && !canRender3D && !shot && selected !== gallery.presentations[0]?.id;
  const shownView = view === "live" && mislabelled ? "front" : view;

  /* The name printed on the fallback object's label. */
  const objectName = wordmark;

  /*
   * The specimen in the media frame is the stand-in. Behind it, nothing: the
   * material study's interior (RETA's graticule) is drawn only behind a static
   * still, and showing it while the canvas boots made a grid appear and then
   * vanish under the live vial. The frame's edge marks are `frameMarks`.
   */
  const fallback = standIn ? (
    <div className={styles.mediaWell} />
  ) : (
    <div className={styles.mediaWell}>
      {material}
      <VialFallback
        poster={poster}
        diagramLabel={posterAlt}
        label={staticLabel}
        world={world}
        name={objectName}
        upright={!modelPath}
      />
    </div>
  );

  return (
    <div
      ref={stage}
      className={styles.stage}
      data-world={world}
      data-formation={formation ?? undefined}
      data-arrival={formation ? formed.arrival : undefined}
      data-glow-arrival={glowing ? glow.arrival : undefined}
      data-glow-exposing={glowing && glow.exposing ? "" : undefined}
      data-burnish={burnishing ? burnish.arrival : undefined}
      data-burnish-forming={burnishing && burnish.forming ? "" : undefined}
      data-offstage={offstage ? "" : undefined}
    >
      {/* The environment. Full-bleed, with the world's atmospheric wash —
          which, in a world that forms, is a light of its own (`.light`). */}
      {standIn ? (
        /* Paired with the card's stage, so the world can open out of the
           card the specimen left (see the CSS). */
        <ViewTransition name={names.world(slug ?? "")} share="vt-world" default="none">
          <div className={styles.field} aria-hidden="true" data-stage-field="">
            {/* RETA's ground: an optical table under the world's light. */}
            {formation ? <span className={reta.table} /> : null}
            {glowing ? <GlowLamp onFormed={glow.onFormed} /> : null}
            {burnishing ? (
              <BurnishField
                slug={slug ?? ""}
                arrival={burnish.arrival}
                reducedMotion={reducedMotion}
                finePointer={finePointer}
                onFormed={burnish.onFormed}
              />
            ) : null}
            {formation ? (
              <>
                <span
                  className={styles.light}
                  data-motion="cinematic"
                  onAnimationEnd={formed.onFormed}
                />
                <span className={styles.lightCore} data-motion="cinematic" />
              </>
            ) : null}
          </div>
        </ViewTransition>
      ) : (
        <div className={styles.field} aria-hidden="true" />
      )}

      {/* One column: the name, the price and when it arrives, before the vial. */}
      <div className={styles.lead}>{lead}</div>

      {/* The name across the field, cropped by both edges. */}
      {wordmark ? (
        <div className={styles.wordmarkLayer} aria-hidden="true" data-stage-layer="">
          <span className={styles.wordmark} data-stage-wordmark="">
            {wordmark}
          </span>
        </div>
      ) : null}

      {/*
       * Laid out on the SAME grid as the composition, so the static fallback
       * and the live box both land on the media frame.
       */}
      <div className={styles.canvasLayer} role="img" aria-label={posterAlt}>
        {viewer ? (
          <CanvasErrorBoundary fallback={fallback}>
            <Suspense
              fallback={
                standIn ? (
                  <div className={styles.mediaWell} />
                ) : (
                  <div className={styles.mediaWell}>
                    {material}
                    <VialFallback
                      poster={poster}
                      diagramLabel={posterAlt}
                      label={loadingLabel}
                      loading
                      world={world}
                      name={objectName}
                    />
                  </div>
                )
              }
            >
              {/* The live box: the media frame, grown on every side. */}
              <div className={styles.mediaWell}>
                <div className={styles.liveFrame} style={{ inset: LIVE_FRAME_INSET }}>
                  <viewer.RetaCanvas
                    fill
                    modelPath={viewer.modelPath}
                    world={world}
                    environment={environment}
                    palette={viewer.palette}
                    progress={restingProgress}
                    reducedMotion={reducedMotion}
                    tier={tier}
                    variant="presenter"
                    anchor={anchor}
                    /* A touch screen has no cursor, but a finger's drag on
                       the frame turns the vial too (the inspection). */
                    pointer={finePointer || inspectable ? pointer : undefined}
                    probe={inspectable ? probe : undefined}
                    label={strength ? { ...printed, line: strength } : undefined}
                    onFirstFrame={standIn ? handoff.onFirstFrame : undefined}
                  />
                </div>
              </div>
            </Suspense>
          </CanvasErrorBoundary>
        ) : (
          fallback
        )}
      </div>
      <div className={styles.composition} data-stage-layer="">
        {/*
         * The media plate. Its box is EXACTLY the frame's box — the gallery's
         * thumbnails hang below it, out of flow — so the plate and the canvas
         * layer's static fallback, centred in the same column at the same size,
         * cannot drift apart.
         *
         * Registration marks at opposing corners are pseudo-elements: an
         * instrument plate, not a picture frame, and no extra DOM.
         */}
        <div ref={panel} className={styles.media} data-stage-frame="">
          {standIn && slug ? (
            <StageSpecimen
              slug={slug}
              stage={standIn}
              src={shot ?? undefined}
              live={handoff.live}
            />
          ) : null}
          {formation ? (
            /* The frame's four edges, drawn as lines so each can be
               projected from the specimen's axis (see "Formation"). */
            <span className={styles.edges} aria-hidden="true" data-motion="cinematic">
              <span data-edge="top" />
              <span data-edge="right" />
              <span data-edge="bottom" />
              <span data-edge="left" />
            </span>
          ) : null}
          {frameMarks}
          {inspection && inspectable && viewer && handoff.live && shownView === "live" ? (
            <SpecimenInspection reading={inspection} probe={probe} onTurn={turnSpecimen} />
          ) : null}
          <ProductGallery
            media={gallery}
            copy={galleryCopy}
            selected={selected}
            first="live"
            live={running}
            view={shownView}
            onView={setView}
          />
        </div>

        <div className={styles.commerce} data-stage-commerce="">
          {children}
        </div>
      </div>
    </div>
  );
}
