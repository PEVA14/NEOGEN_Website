import { RECIPES } from "./recipes";

import type { EffectId } from "@/domain/announcement/types";
import type { Piece, Recipe, Room } from "./recipes";

/** The screen `Recipe.many` is counted for. */
const FULL = 1440 * 900;
/** Sharp enough for shapes in motion; a phone's third pixel is not seen. */
const MAX_DPR = 2;
const MAX_DPR_LARGE = 1.5;
/** A 120 Hz screen is drawn at 60. */
const MIN_FRAME_MS = 12;
/** Frames this slow, for this many in a row, and there are fewer pieces. */
const SLOW_MS = 26;
const SLOW_FRAMES = 45;
const FEWEST = 0.35;

interface Cast {
  recipe: Recipe;
  pieces: Piece[];
  many: number;
}

/**
 * DRAWS THE EFFECTS until it is told to stop. One loop for all of them and,
 * with a window, two canvases: most of it passes behind the paper, so the
 * words stay readable, and a few pieces pass in front.
 *
 * It is decoration, so it gives way: the same few dozen pieces are reused, a
 * hidden tab draws nothing, and a device that falls behind gets fewer.
 */
export function runEffects({
  effects,
  front,
  back,
  burst,
}: {
  effects: readonly EffectId[];
  front: HTMLCanvasElement;
  back: HTMLCanvasElement | null;
  /** The opening throw, for the effects that have one. */
  burst: boolean;
}): () => void {
  const layers = [front, back].flatMap((canvas) => {
    const ctx = canvas?.getContext("2d");
    return canvas && ctx ? [{ canvas, ctx }] : [];
  });
  if (layers.length === 0 || effects.length === 0) return () => {};
  const room: Room = { w: 0, h: 0 };
  let dpr = 1;

  const measure = () => {
    room.w = front.clientWidth;
    room.h = front.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, room.w < 768 ? MAX_DPR : MAX_DPR_LARGE);
    for (const { canvas } of layers) {
      const w = Math.round(room.w * dpr);
      const h = Math.round(room.h * dpr);
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
    }
  };

  const piece = (recipe: Recipe): Piece => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    z: Math.random(),
    size: 0,
    turn: 0,
    spin: 1,
    sway: 0,
    phase: Math.random() * 6.28,
    age: 0,
    life: 0,
    ink: "",
    a: 0,
    b: 0,
    front: !back || Math.random() < recipe.front,
    once: false,
  });

  /* Several at once share the air, so it is never a storm. */
  const share = 1 / Math.sqrt(effects.length);
  const sized = (few: number, many: number) => {
    const area = Math.min((room.w * room.h) / FULL, 1.5);
    return Math.max(1, Math.round(Math.max(few, many * area) * share));
  };
  const cast = (id: EffectId): Cast => {
    const recipe = RECIPES[id];
    const many = sized(recipe.few, recipe.many);
    const pieces = Array.from({ length: many }, () => {
      const p = piece(recipe);
      recipe.place(p, room, true);
      return p;
    });
    if (burst && recipe.burst) {
      const { burst: thrown } = recipe;
      for (let i = 0; i < sized(thrown.few, thrown.many); i++) {
        const p = { ...piece(recipe), once: true };
        /* The opening is the moment: more of it is in front. */
        p.front ||= Math.random() < 0.4;
        thrown.place(p, room, i);
        pieces.push(p);
      }
    }
    return { recipe, pieces, many };
  };
  /* Nobody is placed until there is room: a dialog has no size until it opens. */
  let casts: Cast[] = [];
  const begin = () => {
    measure();
    if (casts.length === 0 && room.w > 0 && room.h > 0) casts = effects.map(cast);
  };
  begin();

  let frame = 0;
  let last = performance.now();
  let slow = 0;
  let kept = 1;

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const gap = now - last;
    if (gap < MIN_FRAME_MS) return;
    last = now;
    /* After a pause (a hidden tab, a long task) it goes on from where it was. */
    const dt = Math.min(gap, 50) / 1000;

    slow = gap > SLOW_MS && gap < 400 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > SLOW_FRAMES && kept > FEWEST) {
      kept = Math.max(FEWEST, kept * 0.6);
      slow = 0;
    }

    for (const { canvas, ctx } of layers) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    for (const group of casts) {
      const { recipe } = group;
      const most = Math.max(1, Math.round(group.many * kept));
      let steady = 0;
      group.pieces = group.pieces.filter((p) => {
        if (!recipe.step(p, dt, room)) {
          if (p.once || steady >= most) return false;
          p.z = Math.random();
          p.age = 0;
          p.front = !back || Math.random() < recipe.front;
          recipe.place(p, room, false);
        }
        if (!p.once) steady += 1;
        recipe.draw(layers[p.front || !layers[1] ? 0 : 1].ctx, p);
        return true;
      });
    }
  };
  frame = requestAnimationFrame(tick);

  const watch = new ResizeObserver(begin);
  watch.observe(front);

  return () => {
    cancelAnimationFrame(frame);
    watch.disconnect();
  };
}
