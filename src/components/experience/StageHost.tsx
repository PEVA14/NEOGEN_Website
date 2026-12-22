"use client";

import { useEffect, useLayoutEffect, useState, type ComponentType } from "react";

import { whenScrollCalm, whenScrollQuiet } from "./scrollQuiet";
import {
  hasShown,
  setHostMounted,
  useActiveRequest,
  useDrawnStage,
  type HostRequest,
} from "./stageHostStore";
import type { SharedCanvasProps } from "./SharedCanvas";
import { prefersReducedMotion } from "@/lib/reducedMotion";

/* three.js arrives only with the canvas, never in the page's initial payload. */
async function loadCanvas(modelPath: string): Promise<ComponentType<SharedCanvasProps>> {
  const [canvas] = await Promise.all([
    import("./SharedCanvas"),
    // Ready first, or React shows a gap and holds the canvas back (`vialReady`).
    import("./preloadVial").then((m) => m.vialReady(modelPath)),
  ]);
  return canvas.default;
}

/**
 * ONE CANVAS FOR THE WHOLE HOMEPAGE (owner, 2026-09-30).
 *
 * The homepage shows the vial in four stages — the hero, the RETA scene, the
 * GLOW and GHK-Cu moments — and only one at a time (`useVialStage`). Each used
 * to mount its own `<Canvas>`, so every handover built a new WebGL context
 * from nothing while the visitor was scrolling: shaders linked again, the
 * label uploaded again, the lighting prefiltered again. On a phone that froze
 * the page for 180–250 ms at every section, and still 67 ms once the shader
 * compile moved to the background (PROJECT_STATE §8af).
 *
 * Now ONE renderer lives for the page and travels. This renders its canvas
 * into a container it owns and moves that container into whichever stage
 * holds the grant. React never sees the move — the portal's container is the
 * same element wherever it sits — so the context, the compiled programs, the
 * uploaded textures and the reflection maps all survive; a handover remounts
 * only the scene (`StageScene`), whose programs the renderer has usually
 * compiled already.
 *
 * The canvas stays hidden in a new box until it has drawn that stage's scene,
 * and the stage keeps its poster until then, so a handover never shows the
 * previous section's vial nor an empty box. Mount once, on the page whose
 * stages share it; it renders nothing into the page itself.
 */
export function StageHost() {
  const container = typeof document === "undefined" ? null : hostContainer();
  const active = useOnceCalm(useActiveRequest());
  const drawn = useDrawnStage();
  /*
   * The WebGL context is made when a stage first asks — and the page is not
   * scrolling (`whenScrollQuiet`): its start is the heaviest thing the page
   * does, and the stage's photograph covers the wait — then kept for the page.
   */
  const [SharedCanvas, setSharedCanvas] = useState<ComponentType<SharedCanvasProps> | null>(null);
  const started = SharedCanvas !== null;
  const firstModel = active?.scene.modelPath ?? null;
  useEffect(() => {
    if (!firstModel || started) return;
    let wanted = true;
    const cancel = whenScrollQuiet(() => {
      void loadCanvas(firstModel)
        .then((component) => wanted && setSharedCanvas(() => component))
        // A chunk that cannot be fetched: every stage keeps its photograph.
        .catch(() => undefined);
    });
    return () => {
      wanted = false;
      cancel();
    };
  }, [firstModel, started]);

  useEffect(() => {
    setHostMounted(true);
    return () => setHostMounted(false);
  }, []);

  /*
   * Carry the canvas to the active stage, hidden at once (the previous stage's
   * vial must never show in the new box), and FADE IT IN once it has drawn
   * there, over the stage's photograph of that same frame (`StageStandIn`),
   * which then goes; at once for reduced motion.
   */
  useLayoutEffect(() => {
    if (!active) return;
    const element = hostContainer();
    if (element.parentElement !== active.slot) {
      element.style.transition = "none";
      element.style.opacity = "0";
      active.slot.appendChild(element);
    }
    if (drawn !== active.id) {
      element.style.transition = "none";
      element.style.opacity = "0";
      // Noted before this arrival is drawn (drawing marks it shown).
      element.dataset.returning = hasShown(active.id) ? "1" : "";
      return;
    }
    /* The first arrival fades in over the stage's photograph; a return —
       usually drawn before it is in view — in a shorter fade from nothing. */
    const still = prefersReducedMotion();
    const fade = element.dataset.returning ? 250 : 450;
    element.style.transition = still ? "none" : `opacity ${fade}ms cubic-bezier(0.2, 0, 0, 1)`;
    element.style.opacity = "1";
  }, [active, drawn]);

  if (!container || !SharedCanvas) return null;
  return <SharedCanvas container={container} active={active} />;
}

/**
 * A STAGE'S FIRST ARRIVAL WAITS FOR THE SCROLL TO SLOW (owner, 2026-12-22: "it
 * stutters a little when scrolling down fast"). Scrolled to quickly, a stage is
 * reached before it could be prepared (`SharedCanvas` prepares only while the
 * reader is still), and its lighting, programs and textures were made
 * mid-scroll: dropped frames at GLOW and again at GHK-Cu. Its photograph is
 * already standing there, and nobody tells the two apart at that speed.
 *
 * Not for a stage with no photograph to wait behind: one coming back
 * (`StageStandIn` is for the first arrival only), whose work is done anyway,
 * and the wide RETA scene, which paints its whole frame.
 */
function useOnceCalm(asked: HostRequest | null): HostRequest | null {
  const [calm, setCalm] = useState<number | null>(null);
  const order = asked?.order ?? null;
  const covered =
    asked !== null &&
    !hasShown(asked.id) &&
    !(asked.scene.variant === "sequence" && asked.scene.tier !== "compact");
  const waiting = covered && calm !== order;
  useEffect(() => {
    if (!waiting) return;
    return whenScrollCalm(() => setCalm(order));
  }, [waiting, order]);
  return waiting ? null : asked;
}

/*
 * The element the canvas is portalled into — the page's, never React's to
 * move, so carrying it between stages is invisible to React. One per page,
 * like the host itself.
 */
let hostElement: HTMLDivElement | null = null;

function hostContainer(): HTMLDivElement {
  if (!hostElement) {
    hostElement = document.createElement("div");
    hostElement.style.cssText = "position:absolute;inset:0;opacity:0;";
  }
  return hostElement;
}
