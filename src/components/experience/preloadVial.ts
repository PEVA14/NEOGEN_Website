"use client";

import { useLoader } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * Load and parse a vial GLB into the loader cache, ahead of being asked for it.
 *
 * WHY THIS EXISTS
 * ---------------
 * Opening a product page used to race three expensive things at once: the
 * three.js chunk evaluating, the GLB downloading and parsing, and the shaders
 * compiling — all on the main thread, all while an opening animation was trying
 * to run. The animation lost, and the result read as lag.
 *
 * Doing that work on INTENT instead — the moment a pointer settles on a product
 * card — means the click lands on a warm cache and the opening has the frame
 * budget to itself.
 *
 * Deliberately its own module so importing it is what pulls in three.js and the
 * loader. A static import would drag them into every page that renders a card.
 */
export function preloadVial(modelPath: string): void {
  useLoader.preload(GLTFLoader, modelPath);
}

/* `useLoader` is a cache read, not a stateful hook: outside React it returns
   the model, or throws the promise it is waiting for. */
const readCache = useLoader;

/**
 * Resolves once the vial is loaded and parsed, so a canvas mounted then never
 * suspends. That matters beyond the wait itself: once React has shown a
 * fallback it holds the real thing back for 300 ms. A model that fails to load
 * resolves too, and the canvas's own error boundary deals with it.
 */
export async function vialReady(modelPath: string): Promise<void> {
  try {
    readCache(GLTFLoader, modelPath);
  } catch (pending) {
    await Promise.resolve(pending).catch(() => undefined);
  }
}
