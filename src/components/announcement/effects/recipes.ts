import type { EffectId } from "@/domain/announcement/types";

/**
 * HOW EACH EFFECT LOOKS — small, in the colours of the vial's own cap, metal
 * and glass, so a celebration still looks like NEOGEN. Everything is drawn
 * here: there is no picture to download.
 *
 * Every piece has to read on the homepage's black and on its paper alike,
 * which is why the white ones carry a cool edge.
 */
const BLUE = "#1f56d8";
const SKY = "#6f9cf0";
const GOLD = "#d3a548";
const CHAMPAGNE = "#ecd6a2";
const SILVER = "#b9c1cd";
const FESTIVE = [BLUE, GOLD, SILVER, SKY, CHAMPAGNE] as const;

/** The space it is drawn in, in CSS pixels. */
export interface Room {
  w: number;
  h: number;
}

/** One thing in the air. What `a` and `b` mean is each recipe's business. */
export interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** 0 far, 1 near: size, speed and presence follow it. */
  z: number;
  size: number;
  turn: number;
  spin: number;
  sway: number;
  phase: number;
  age: number;
  life: number;
  ink: string;
  a: number;
  b: number;
  /** Over the window, or behind it. On the homepage there is only over. */
  front: boolean;
  /** Part of the opening burst: it is not replaced when it leaves. */
  once: boolean;
}

export interface Recipe {
  /** How many at a time on a 1440 x 900 screen. */
  many: number;
  /** And never fewer than this, on the smallest. */
  few: number;
  /** The share that passes over the window instead of behind it. */
  front: number;
  /** `first`: at the start, so they do not all arrive together. */
  place(p: Piece, room: Room, first: boolean): void;
  /** False when it is gone. */
  step(p: Piece, dt: number, room: Room): boolean;
  draw(ctx: CanvasRenderingContext2D, p: Piece): void;
  /** Thrown once, when the window opens. */
  burst?: { many: number; few: number; place(p: Piece, room: Room, i: number): void };
}

const rand = (from: number, to: number) => from + Math.random() * (to - from);
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
const TAU = Math.PI * 2;

/* -------------------------------------------------------------- sprites */

const SPRITE_SCALE = 2;
const sprites = new Map<string, HTMLCanvasElement>();

/** Drawn once and then copied: a gradient per piece and frame is not free. */
function sprite(
  key: string,
  w: number,
  h: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
): HTMLCanvasElement {
  const ready = sprites.get(key);
  if (ready) return ready;
  const canvas = document.createElement("canvas");
  canvas.width = w * SPRITE_SCALE;
  canvas.height = h * SPRITE_SCALE;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.scale(SPRITE_SCALE, SPRITE_SCALE);
    paint(ctx);
  }
  sprites.set(key, canvas);
  return canvas;
}

const flake = () =>
  sprite("flake", 32, 32, (ctx) => {
    const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgb(255 255 255)");
    g.addColorStop(0.46, "rgb(250 252 255)");
    g.addColorStop(0.68, "rgb(160 183 220 / 0.9)");
    g.addColorStop(1, "rgb(120 148 196 / 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
  });

const crystal = () =>
  sprite("crystal", 40, 40, (ctx) => {
    ctx.translate(20, 20);
    ctx.lineCap = "round";
    /* The cool edge first, the white over it. */
    for (const [ink, width] of [
      ["rgb(104 136 190 / 0.9)", 3.6],
      ["#ffffff", 1.5],
    ] as const) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = width;
      for (let arm = 0; arm < 6; arm++) {
        ctx.save();
        ctx.rotate((arm * TAU) / 6);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -17);
        for (const [at, reach] of [
          [-7, 4],
          [-12, 3.5],
        ]) {
          ctx.moveTo(-reach, at - reach * 0.8);
          ctx.lineTo(0, at);
          ctx.lineTo(reach, at - reach * 0.8);
        }
        ctx.stroke();
        ctx.restore();
      }
    }
  });

const star = (ink: string) =>
  sprite(`star${ink}`, 48, 48, (ctx) => {
    ctx.translate(24, 24);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 14);
    glow.addColorStop(0, `${ink}88`);
    glow.addColorStop(1, `${ink}00`);
    ctx.fillStyle = glow;
    ctx.fillRect(-24, -24, 48, 48);
    const four = (reach: number) => {
      ctx.beginPath();
      ctx.moveTo(0, -reach);
      for (const [x, y] of [
        [reach, 0],
        [0, reach],
        [-reach, 0],
        [0, -reach],
      ]) {
        ctx.quadraticCurveTo(0, 0, x, y);
      }
      ctx.closePath();
      ctx.fill();
    };
    ctx.fillStyle = ink;
    four(23);
    ctx.fillStyle = "#fffdf6";
    four(8);
  });

const heart = (ink: string, light: string) =>
  sprite(`heart${ink}`, 40, 40, (ctx) => {
    const g = ctx.createRadialGradient(14, 12, 2, 20, 20, 24);
    g.addColorStop(0, light);
    g.addColorStop(1, ink);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(20, 36);
    ctx.bezierCurveTo(4, 25, 2, 15, 5, 9);
    ctx.bezierCurveTo(9, 2, 17, 3, 20, 11);
    ctx.bezierCurveTo(23, 3, 31, 2, 35, 9);
    ctx.bezierCurveTo(38, 15, 36, 25, 20, 36);
    ctx.fill();
  });

const petal = (ink: string, light: string) =>
  sprite(`petal${ink}`, 28, 40, (ctx) => {
    const g = ctx.createLinearGradient(0, 2, 0, 38);
    g.addColorStop(0, light);
    g.addColorStop(1, ink);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(14, 38);
    ctx.bezierCurveTo(4, 30, 0, 14, 5, 6);
    /* The ruffled edge of a marigold's petal. */
    ctx.quadraticCurveTo(8, 1, 11, 5);
    ctx.quadraticCurveTo(14, 1, 17, 5);
    ctx.quadraticCurveTo(21, 1, 23, 7);
    ctx.bezierCurveTo(28, 15, 24, 30, 14, 38);
    ctx.fill();
    ctx.strokeStyle = `${ink}99`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(14, 35);
    ctx.quadraticCurveTo(12, 20, 11, 9);
    ctx.moveTo(14, 35);
    ctx.quadraticCurveTo(16, 20, 17, 9);
    ctx.stroke();
  });

const balloon = (ink: string, light: string) =>
  sprite(`balloon${ink}`, 64, 168, (ctx) => {
    ctx.strokeStyle = "rgb(128 134 146 / 0.7)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(32, 82);
    ctx.bezierCurveTo(40, 108, 24, 134, 33, 166);
    ctx.stroke();
    const g = ctx.createRadialGradient(22, 24, 3, 34, 40, 46);
    g.addColorStop(0, light);
    g.addColorStop(0.55, ink);
    g.addColorStop(1, ink);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(32, 78);
    ctx.bezierCurveTo(10, 66, 2, 46, 4, 32);
    ctx.bezierCurveTo(6, 12, 18, 2, 32, 2);
    ctx.bezierCurveTo(46, 2, 58, 12, 60, 32);
    ctx.bezierCurveTo(62, 46, 54, 66, 32, 78);
    ctx.moveTo(32, 76);
    ctx.lineTo(27, 84);
    ctx.lineTo(37, 84);
    ctx.fill();
    ctx.fillStyle = "rgb(255 255 255 / 0.5)";
    ctx.beginPath();
    ctx.ellipse(20, 22, 4.5, 9, 0.5, 0, TAU);
    ctx.fill();
  });

/** A sprite centred on the piece, `wide` pixels across. */
function stamp(
  ctx: CanvasRenderingContext2D,
  image: HTMLCanvasElement,
  p: Piece,
  wide: number,
  alpha = 1,
  squash = 1,
): void {
  const tall = (wide * image.height) / image.width;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.turn);
  ctx.scale(squash, 1);
  ctx.drawImage(image, -wide / 2, -tall / 2, wide, tall);
  ctx.restore();
}

/**
 * Across the whole width; behind a wide window, mostly at its two sides, or
 * what stays in one place would be spent where nobody sees it.
 */
function across(p: Piece, room: Room): void {
  const hidden = !p.front && room.w >= 768 && Math.random() < 0.8;
  const x = hidden ? rand(0.01, 0.17) : rand(0.03, 0.97);
  p.x = (hidden && Math.random() < 0.5 ? 1 - x : x) * room.w;
}

/* -------------------------------------------------------------- falling */

/** Above the top edge; at the start, already on its way down. */
function above(p: Piece, room: Room, first: boolean, margin = 40): void {
  p.x = rand(-0.05, 1.05) * room.w;
  p.y = first ? rand(-0.45, 0.9) * room.h : rand(-margin * 3, -margin);
}

function fall(p: Piece, dt: number, room: Room): boolean {
  p.phase += dt * p.spin;
  p.x += (p.vx + Math.sin(p.phase) * p.sway) * dt;
  p.y += p.vy * dt;
  p.turn += p.b * dt;
  return p.y < room.h + 60 + p.size;
}

function rise(p: Piece, dt: number): boolean {
  p.phase += dt * p.spin;
  p.x += Math.sin(p.phase) * p.sway * dt;
  p.y += p.vy * dt;
  return p.y > -p.size * 3;
}

/** A slip of paper that tumbles: what is seen of it is its tilt. */
function slip(ctx: CanvasRenderingContext2D, p: Piece): void {
  const tilt = Math.cos(p.a);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.turn);
  ctx.scale(1, tilt);
  ctx.fillStyle = p.ink;
  ctx.fillRect(-p.size / 2, -p.size * 0.8, p.size, p.size * 1.6);
  /* Its shaded side. */
  if (tilt < 0) {
    ctx.fillStyle = "rgb(0 0 0 / 0.2)";
    ctx.fillRect(-p.size / 2, -p.size * 0.8, p.size, p.size * 1.6);
  }
  ctx.restore();
}

/** Ribbons: how many joints, and how far apart. */
const JOINTS = 16;

export const RECIPES: Record<EffectId, Recipe> = {
  confetti: {
    many: 60,
    few: 20,
    front: 0.35,
    place(p, room, first) {
      above(p, room, first);
      p.size = 5.5 + p.z * 5;
      p.vy = 55 + p.z * 65;
      p.vx = rand(-8, 8);
      p.sway = rand(14, 34);
      p.spin = rand(1, 2.4);
      p.a = rand(0, TAU);
      p.b = rand(-1.6, 1.6);
      p.turn = rand(0, TAU);
      p.ink = pick(FESTIVE);
    },
    step(p, dt, room) {
      p.a += dt * (2.4 + p.z * 2.6);
      /* One that was thrown slows down and then falls like the rest. */
      if (p.once) {
        const drag = Math.exp(-2.1 * dt);
        p.vx *= drag;
        p.vy = p.vy * drag + 250 * dt;
      }
      return fall(p, dt, room);
    },
    draw: slip,
    burst: {
      many: 130,
      few: 56,
      /* From the two lower corners, towards the middle. */
      place(p, room, i) {
        const left = i % 2 === 0;
        RECIPES.confetti.place(p, room, false);
        p.x = left ? -10 : room.w + 10;
        p.y = room.h * rand(0.72, 0.9);
        const reach = Math.min(room.w, 1100);
        p.vx = (left ? 1 : -1) * rand(0.25, 1.35) * reach * 1.05;
        p.vy = -rand(0.9, 2.1) * room.h * 1.05;
      },
    },
  },

  streamers: {
    many: 9,
    few: 4,
    front: 0.3,
    place(p, room, first) {
      above(p, room, first, 170);
      p.size = 6 + p.z * 4;
      p.vy = 48 + p.z * 40;
      p.vx = rand(-6, 6);
      p.sway = rand(10, 22);
      p.spin = rand(0.7, 1.3);
      p.a = rand(7, 10);
      p.b = 0;
      p.ink = pick([BLUE, GOLD, SILVER, SKY]);
    },
    step: fall,
    draw(ctx, p) {
      /* A ribbon turning on itself: each stretch shows its face or its back. */
      const at = (i: number) => ({
        x: p.x + Math.sin(p.phase * 1.4 + i * 0.5) * (5 + i * 0.9),
        y: p.y - i * p.a,
        half: (p.size / 2) * Math.cos(p.phase * 1.8 + i * 0.62),
      });
      ctx.fillStyle = p.ink;
      for (const back of [false, true]) {
        ctx.beginPath();
        for (let i = 0; i < JOINTS; i++) {
          const a = at(i);
          const b = at(i + 1);
          if (a.half + b.half < 0 !== back) continue;
          ctx.moveTo(a.x - a.half, a.y - a.half * 0.5);
          ctx.lineTo(a.x + a.half, a.y + a.half * 0.5);
          ctx.lineTo(b.x + b.half, b.y + b.half * 0.5);
          ctx.lineTo(b.x - b.half, b.y - b.half * 0.5);
        }
        ctx.fill();
        if (back) {
          ctx.fillStyle = "rgb(0 0 0 / 0.24)";
          ctx.fill();
        }
      }
    },
  },

  fireworks: {
    many: 3,
    few: 2,
    front: 0,
    place(p, room, first) {
      across(p, room);
      p.y = rand(0.1, room.w < 768 ? 0.34 : 0.5) * room.h;
      p.size = Math.min(room.w * 0.36, room.h * 0.25, 220) * (0.65 + p.z * 0.45);
      p.life = rand(2, 2.7);
      /* A wait before each, so they answer one another and never pile up. */
      p.age = first ? -rand(0.1, 3) : -rand(0.8, 4);
      p.a = 42 + Math.round(p.z * 18);
      p.turn = rand(0, TAU);
      p.ink = pick([GOLD, SKY, CHAMPAGNE, BLUE]);
    },
    step(p, dt) {
      p.age += dt;
      return p.age < p.life;
    },
    draw(ctx, p) {
      if (p.age < 0) return;
      const t = p.age / p.life;
      const out = (at: number) => 1 - Math.pow(1 - Math.min(Math.max(at, 0), 1), 3);
      const drop = (at: number) => Math.max(at, 0) ** 2 * p.size * 0.5;
      /* A ray's own number, the same in every frame. */
      const own = (i: number, k: number) => {
        const n = Math.sin(i * 127.1 + k * 311.7 + p.phase * 74.7) * 43758.5;
        return n - Math.floor(n);
      };
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha *= t < 0.5 ? 1 : 1 - (t - 0.5) / 0.5;
      ctx.lineCap = "round";
      const second = p.ink === BLUE || p.ink === SKY ? CHAMPAGNE : SKY;
      for (const [ink, mine] of [
        [p.ink, (i: number) => i % 3 !== 0],
        [second, (i: number) => i % 3 === 0],
      ] as const) {
        /* The trail is thin and long; the spark at its end is bright. */
        for (const head of [false, true]) {
          ctx.beginPath();
          for (let i = 0; i < p.a; i++) {
            if (!mine(i)) continue;
            const angle = p.turn + ((i + own(i, 1) * 0.9) * TAU) / p.a;
            const reach = p.size * (0.38 + 0.62 * Math.sqrt(own(i, 2)));
            const point = (at: number) =>
              [
                Math.cos(angle) * reach * out(at * 1.1),
                Math.sin(angle) * reach * out(at * 1.1) + drop(at),
              ] as const;
            ctx.moveTo(...point(t - (head ? 0.012 : 0.2)));
            if (!head) ctx.lineTo(...point(t - 0.1));
            ctx.lineTo(...point(t));
          }
          ctx.strokeStyle = ink;
          ctx.globalAlpha *= head ? 2 : 0.5;
          ctx.lineWidth = head ? 2.6 : 1.2;
          ctx.stroke();
        }
      }
      ctx.restore();
    },
  },

  balloons: {
    many: 8,
    few: 4,
    front: 0,
    place(p, room, first) {
      p.size = 28 + p.z * 26;
      across(p, room);
      p.y = first ? rand(0.35, 1.5) * room.h : room.h + p.size * 2 + rand(0, 200);
      p.vy = -(34 + p.z * 34);
      p.sway = rand(6, 14);
      p.spin = rand(0.5, 0.9);
      p.ink = pick([BLUE, GOLD, SILVER]);
    },
    step(p, dt) {
      p.turn = Math.sin(p.phase) * 0.06;
      return rise(p, dt);
    },
    draw(ctx, p) {
      const light = p.ink === BLUE ? "#7ea5f6" : p.ink === GOLD ? "#f6e3b0" : "#f4f6f9";
      stamp(ctx, balloon(p.ink, light), p, p.size, 0.94);
    },
  },

  snow: {
    many: 110,
    few: 40,
    front: 0.35,
    place(p, room, first) {
      above(p, room, first);
      /* One in six is near enough to see its shape. */
      p.a = Math.random() < 0.17 ? 1 : 0;
      p.size = p.a ? 11 + p.z * 9 : 4 + p.z * 7;
      p.vy = 28 + p.z * 50;
      p.vx = rand(-6, 10);
      p.sway = rand(6, 20);
      p.spin = rand(0.4, 1.1);
      p.turn = rand(0, TAU);
      p.b = p.a ? rand(-0.5, 0.5) : 0;
    },
    step: fall,
    draw(ctx, p) {
      stamp(ctx, p.a ? crystal() : flake(), p, p.size, 0.65 + p.z * 0.35);
    },
  },

  sparkles: {
    many: 20,
    few: 9,
    front: 0.15,
    place(p, room, first) {
      across(p, room);
      p.y = rand(0.03, 0.97) * room.h;
      p.size = 12 + p.z * 20;
      p.life = rand(1.8, 3.4);
      p.age = -rand(0, first ? 3 : 2);
      p.turn = rand(-0.2, 0.2);
      p.ink = pick([GOLD, GOLD, SKY]);
    },
    step(p, dt) {
      p.age += dt;
      p.turn += dt * 0.12;
      return p.age < p.life;
    },
    draw(ctx, p) {
      if (p.age < 0) return;
      const light = Math.sin((p.age / p.life) * Math.PI);
      stamp(ctx, star(p.ink), p, p.size * (0.35 + 0.65 * light), light);
    },
  },

  hearts: {
    many: 20,
    few: 9,
    front: 0.3,
    place(p, room, first) {
      p.size = 9 + p.z * 15;
      p.x = rand(0.02, 0.98) * room.w;
      p.y = first ? rand(0.2, 1.4) * room.h : room.h + 20 + rand(0, 120);
      p.vy = -(30 + p.z * 42);
      p.sway = rand(10, 26);
      p.spin = rand(0.7, 1.4);
      p.ink = pick(["#c22f4b", "#dc5b73", "#a71f3c"]);
    },
    step(p, dt) {
      p.turn = Math.sin(p.phase) * 0.22;
      return rise(p, dt);
    },
    draw(ctx, p) {
      stamp(ctx, heart(p.ink, "#f29aaa"), p, p.size, 0.6 + p.z * 0.38);
    },
  },

  petals: {
    many: 26,
    few: 11,
    front: 0.35,
    place(p, room, first) {
      above(p, room, first);
      p.size = 9 + p.z * 9;
      p.vy = 32 + p.z * 38;
      p.vx = rand(-4, 16);
      p.sway = rand(18, 42);
      p.spin = rand(0.7, 1.5);
      p.turn = rand(0, TAU);
      p.b = rand(-0.9, 0.9);
      p.a = rand(0, TAU);
      p.ink = pick(["#e07a12", "#ee9a1c", "#d9620c"]);
    },
    step(p, dt, room) {
      p.a += dt * 1.5;
      return fall(p, dt, room);
    },
    draw(ctx, p) {
      const squash = 0.35 + 0.65 * Math.abs(Math.cos(p.a));
      stamp(ctx, petal(p.ink, "#fbc64e"), p, p.size, 0.95, squash);
    },
  },
};
