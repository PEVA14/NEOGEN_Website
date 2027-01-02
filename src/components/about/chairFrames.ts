/**
 * THE CHAIR, FRAME BY FRAME. `scripts/about/silla.py` renders two sequences of
 * the same set and `scripts/about/export.mjs` cuts each for wide screens and
 * for phones. A canvas lies over the still picture and draws the moment asked
 * for, mixing the two frames around it, so a slow hand sees no steps.
 *
 * Until a frame has arrived the nearest one stands in, and until the first has,
 * the still underneath is what is seen.
 */
export const CHAIR = {
  day: { count: 52 },
  late: { count: 36 },
} as const;

export type ChairLight = keyof typeof CHAIR;

/** The one breakpoint of the page's two scenes; the stylesheet uses the same. */
export const TALL = "(max-width: 59.999rem)";

export const chairFrame = (light: ChairLight, cut: "wide" | "tall", i: number) =>
  `/images/about/v1/${light}-${cut}-${String(i).padStart(2, "0")}.webp`;

export interface ChairFrames {
  /** 0: the chair apart. 1: beside the other one. */
  set: (at: number) => void;
  load: () => void;
  dispose: () => void;
}

/** Ends first, then halves, then the rest: any moment is soon close to right. */
function order(count: number): number[] {
  const out: number[] = [0, count - 1];
  for (let step = 16; step >= 1; step /= 2)
    for (let i = step; i < count; i += step) if (!out.includes(i)) out.push(i);
  return out;
}

export function chairFrames(canvas: HTMLCanvasElement, light: ChairLight): ChairFrames {
  const { count } = CHAIR[light];
  const pen = canvas.getContext("2d");
  const query = window.matchMedia(TALL);
  let frames: (HTMLImageElement | undefined)[] = [];
  let at = 0;
  let wanted = false;
  let round = 0;

  const nearest = (i: number) => {
    for (let d = 0; d < count; d++) {
      if (frames[i - d]) return i - d;
      if (frames[i + d]) return i + d;
    }
    return -1;
  };

  const draw = () => {
    if (!pen) return;
    const exact = at * (count - 1);
    const low = Math.floor(exact);
    const a = frames[low] ? low : nearest(Math.round(exact));
    const first = frames[a];
    if (!first) return;
    if (canvas.width !== first.naturalWidth || canvas.height !== first.naturalHeight) {
      canvas.width = first.naturalWidth;
      canvas.height = first.naturalHeight;
    }
    pen.globalAlpha = 1;
    pen.drawImage(first, 0, 0);
    const second = a === low ? frames[low + 1] : undefined;
    if (second && exact > low) {
      pen.globalAlpha = exact - low;
      pen.drawImage(second, 0, 0);
    }
    canvas.dataset.drawn = "";
  };

  const load = () => {
    wanted = true;
    const mine = ++round;
    const cut = query.matches ? "tall" : "wide";
    const queue = order(count);
    const next = async (): Promise<void> => {
      const i = queue.shift();
      if (i === undefined || mine !== round) return;
      const image = new Image();
      image.src = chairFrame(light, cut, i);
      try {
        await image.decode();
        if (mine !== round) return;
        frames[i] = image;
        if (Math.abs(i - at * (count - 1)) < 17) draw();
      } catch {
        /* A frame that does not arrive is stood in for by its neighbour. */
      }
      return next();
    };
    for (let lane = 0; lane < 6; lane++) void next();
  };

  const turned = () => {
    frames = [];
    delete canvas.dataset.drawn;
    if (wanted) load();
  };
  query.addEventListener("change", turned);

  return {
    set(value) {
      at = Math.min(1, Math.max(0, value));
      draw();
    },
    load() {
      if (!wanted) load();
    },
    dispose() {
      round++;
      frames = [];
      query.removeEventListener("change", turned);
    },
  };
}
