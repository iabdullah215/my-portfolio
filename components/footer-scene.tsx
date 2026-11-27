"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";

/* ------------------------------------------------------------------ sprite */

/**
 * One character per sprite pixel, seen side-on and facing right: someone sunk
 * into a beanbag with a laptop propped on their knees, lid tilted away so the
 * screen throws its light back onto their face.
 *
 *   h hair   s skin   S skin shade   e eye
 *   c hoodie   C hoodie lit   d hoodie shade
 *   p legs   P legs lit   k laptop shell   K keyboard deck
 *   g laptop screen   b beanbag   v beanbag shadow
 */
const SPRITE = [
  "....................h...................................",
  ".................hhhhhhh................................",
  "................hhhhhhhhh...............................",
  "...............hhhhhhhhhhh..............................",
  "...............hhhhhssshhh..............................",
  "..............hhhhssssssshh.............................",
  "..............hhhsssssssssh.............................",
  "..............hhhssssssseeh.............................",
  "..............hhssssssssees.............................",
  "..............hhssssssssssS.............................",
  "...............hsssssssssss....................ggg......",
  "...............hhsssssssss....................gggkkk....",
  "................hsssssssss....................gggkkk....",
  ".................hsssssSSS....................gggkk.....",
  "..................sssssSSS...................gggkkk.....",
  "..................Ssssss.....................gggkk......",
  ".................cSssssscc...................gggkk......",
  "..........b...dccccssssscCcc................gggkkk......",
  "......bbbbbbbdddcccssssCCCCC................gggkk.......",
  "....bbbbbbbbdddddcccsssCCCCCC...............gggkk.......",
  "...bbbbbbbbbdddddcccccCCCCCCCC.CCCCCC......gggkkk.......",
  "..bbbbbbbbbbbddddccccccCCCCCCCCCsssss......gggkk........",
  "..bbbbbbbbbbbddddccccccCCCCCCCCCsssss.....gggkkk........",
  ".bbbbbbbbbbbbdddddccccccCCCCKKKKsssssKKKKKgggkkk........",
  ".bbbbbbbbbbbbdddddcccccccCCCkkkkkkkkkkkkkkkkgkk.........",
  "bbbbbbbbbbbbbbddddccccccccCCkkkkkkkkkkkkkkkkkk..........",
  "bbbbbbbbbbbbbbddddccccccccCCkkkkkkkkkkkkkkkkkk..........",
  "bbbbbbbbbbbbbbdddddcccccccccCCCPPPPpppppppppppbb........",
  "bbbbbbbbbbbbbbdddddcccccccccPPppppppppppppppppbbb.......",
  "bbbbbbbbbbbbbbbdddccccccccccppppppppppppppppppbbbbbb....",
  "bbbbbbbbbbbbbbbbdbbbcccpppppppppppppppppppppppbbbbbbbb..",
  "bbbbbbbbbbbbbbbbbbbbppppppppppppppppppppppppppbbbbbbbbb.",
  "bbbbbbbbbbbbbbbbbbbbpppppppppppppppppppbppppppbbbbbvbbbb",
  "bbbbbbbbbbbbbbbbvvvvvppppppppppppvvvvbbbpppppppvvvvvvvvv",
  "bbbbbbbbbbbbvvvvvvvvvvpppppvvvvvvvvvvvvvvppppppvvvvvvvvv",
  "bbbbbbbbbvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvpppppppvvvvvvvv",
  "bbbbbbbvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvppppppvvvvvvvv",
  "bbbbbbvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvppppppvvvvvvvv",
  "bbbbvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvpppppppvvvvvvv",
  "bbbvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvpppppvvvvvvvv",
];

const SPRITE_W = SPRITE[0].length;
const SPRITE_H = SPRITE.length;

/* ----------------------------------------------------------------- palette */

type RGB = [number, number, number];

interface Palette {
  /** Backdrop painted solid at the band's floor and faded out upward. */
  base: RGB;
  nebula: RGB;
  /** [ordinary dot, brighter dot] alpha. */
  nebulaAlpha: [number, number];
  star: RGB;
  starAccent: RGB;
  glow: RGB;
  /** Lit edge along the top of the beanbag. */
  rim: RGB;
  shooting: boolean;
  /** Additive blending reads as light on a dark sky, as mud on a pale one. */
  additive: boolean;
  sprite: Record<string, RGB>;
}

const PALETTES: Record<"dark" | "light", Palette> = {
  dark: {
    base: [9, 9, 11],
    nebula: [150, 170, 165],
    nebulaAlpha: [0.15, 0.32],
    star: [203, 213, 225],
    starAccent: [52, 211, 153],
    glow: [167, 243, 208],
    rim: [92, 112, 140],
    shooting: true,
    additive: true,
    sprite: {
      h: [58, 44, 38],
      s: [214, 154, 114],
      S: [172, 118, 84],
      e: [26, 20, 18],
      c: [62, 76, 94],
      C: [84, 100, 122],
      d: [40, 50, 64],
      p: [48, 58, 72],
      P: [68, 82, 100],
      k: [30, 38, 50],
      K: [56, 74, 80],
      g: [167, 243, 208],
      b: [46, 58, 78],
      v: [24, 32, 45],
    },
  },
  light: {
    base: [231, 239, 247],
    nebula: [118, 139, 165],
    nebulaAlpha: [0.14, 0.30],
    star: [120, 140, 165],
    starAccent: [245, 158, 11],
    glow: [253, 230, 160],
    rim: [216, 226, 238],
    shooting: false,
    additive: false,
    sprite: {
      h: [62, 46, 38],
      s: [206, 146, 106],
      S: [168, 112, 80],
      e: [40, 30, 26],
      c: [88, 104, 124],
      C: [112, 128, 148],
      d: [64, 78, 96],
      p: [72, 86, 104],
      P: [96, 110, 128],
      k: [58, 70, 86],
      K: [92, 100, 104],
      g: [255, 244, 198],
      b: [166, 181, 197],
      v: [136, 151, 169],
    },
  },
};

const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

const mix = (a: RGB, b: RGB, t: number): RGB => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
];

/* ------------------------------------------------------------------- noise */

/** Deterministic hash in [0,1) — keeps the sky identical across re-renders. */
const rand = (x: number, y: number, seed: number) => {
  let h =
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Value noise that repeats exactly every `periodX` lattice cells, so the
 * pre-rendered nebula can be drawn twice side by side with no visible seam
 * as it drifts.
 */
const noise = (x: number, y: number, periodX: number, seed: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = ease(x - xi);
  const fy = ease(y - yi);
  const x0 = ((xi % periodX) + periodX) % periodX;
  const x1 = (((xi + 1) % periodX) + periodX) % periodX;
  const a = rand(x0, yi, seed);
  const b = rand(x1, yi, seed);
  const c = rand(x0, yi + 1, seed);
  const d = rand(x1, yi + 1, seed);
  const top = a + (b - a) * fx;
  const bot = c + (d - c) * fx;
  return top + (bot - top) * fy;
};

/* --------------------------------------------------------------- component */

const CELL = 4;
const DOT = 2;
const NEBULA_DRIFT = 5; // px/s — the near layer
const STAR_DRIFT = 1.6; // px/s — the far layer
const FRAME_MS = 1000 / 30;

/** Fades the band's top edge into the page so it has no hard seam. */
const FADE =
  "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.5) 10%, rgba(0,0,0,1) 26%)";

interface Star {
  x: number;
  y: number;
  size: number;
  alpha: number;
  speed: number;
  phase: number;
  accent: boolean;
}

interface LightCell {
  x: number;
  y: number;
  alpha: number;
}

interface SpritePixel {
  x: number;
  y: number;
  key: string;
  base: RGB;
  /** How strongly the laptop reaches this pixel, 0..1. */
  lit: number;
  /** Forearm/hand pixels, nudged up a cell on the typing beat. */
  hand: boolean;
}

interface Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
}

export function FooterScene({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();

  // The profile page is the one route that keeps its own hero uncluttered.
  const hidden = pathname === "/" || pathname === "/profile";

  useEffect(() => {
    if (hidden) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const pal = PALETTES[resolvedTheme === "light" ? "light" : "dark"];

    let w = 0;
    let h = 0;
    let nebula: HTMLCanvasElement | null = null;
    let stars: Star[] = [];
    let lightCells: LightCell[] = [];
    let pixels: SpritePixel[] = [];
    let lightX = 0;
    let lightY = 0;
    let lightReach = 0;

    /* -- the nebula is static geometry, so bake it once and slide it ------ */
    const buildNebula = () => {
      const dpr = window.devicePixelRatio || 1;
      const off = document.createElement("canvas");
      off.width = Math.round(w * dpr);
      off.height = Math.round(h * dpr);
      const o = off.getContext("2d");
      if (!o) return null;
      o.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.ceil(w / CELL);
      const rows = Math.ceil(h / CELL);
      const latA = Math.max(3, Math.round(cols / 26));
      const latB = Math.max(5, Math.round(cols / 11));
      const dim = rgba(pal.nebula, pal.nebulaAlpha[0]);
      const lit = rgba(pal.nebula, pal.nebulaAlpha[1]);

      for (let cx = 0; cx < cols; cx++) {
        const u = cx / cols;
        for (let cy = 0; cy < rows; cy++) {
          const v = cy / rows;
          const n =
            0.62 * noise(u * latA, v * 3, latA, 11) +
            0.38 * noise(u * latB, v * 6, latB, 29);
          let density = (n - 0.42) / 0.38;
          if (density <= 0) continue;
          // An exponent above 1 thins the cloud edges much faster than
          // their cores, so the field breaks into clumps and voids instead of
          // an even stipple; the v term keeps it denser near the floor.
          density = Math.pow(Math.min(1, density), 1.7) * (0.6 + 0.75 * v);
          // Probability dithering is what gives the stippled, pixelled look.
          if (rand(cx, cy, 101) > density) continue;
          o.fillStyle = rand(cx, cy, 211) > 0.78 ? lit : dim;
          o.fillRect(cx * CELL, cy * CELL, DOT, DOT);
        }
      }
      return off;
    };

    const buildStars = () => {
      const count = Math.min(260, Math.max(40, Math.round(w / 12)));
      stars = Array.from({ length: count }, (_, i) => ({
        x: rand(i, 1, 7) * w,
        y: rand(i, 2, 7) * h,
        size: rand(i, 3, 7) > 0.84 ? 2 : 1,
        alpha: 0.22 + rand(i, 4, 7) * 0.62,
        speed: 0.7 + rand(i, 5, 7) * 2.1,
        phase: rand(i, 6, 7) * Math.PI * 2,
        accent: rand(i, 7, 7) > 0.94,
      }));
    };

    const buildSprite = () => {
      const scale = w < 520 ? 2 : 3;
      // "Left-ish" rather than wedged into the corner, and never off-screen.
      const originX = Math.round(
        Math.min(Math.max(w * 0.15, 32), 260)
      );
      // Let the bottom of the beanbag bleed off the canvas so it is
      // planted rather than floating on the band's edge.
      const originY = Math.round(h - SPRITE_H * scale + scale * 2);

      // Average the screen pixels to find where the light actually comes from.
      let sx = 0;
      let sy = 0;
      let n = 0;
      SPRITE.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          if (row[rx] === "g") {
            sx += rx;
            sy += ry;
            n++;
          }
        }
      });
      lightX = originX + ((n ? sx / n : 0) + 0.5) * scale;
      lightY = originY + ((n ? sy / n : 0) + 0.5) * scale;
      lightReach = scale * 34;

      pixels = [];
      SPRITE.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          const key = row[rx];
          const base = pal.sprite[key];
          if (!base) continue;
          const x = originX + rx * scale;
          const y = originY + ry * scale;
          const dx = x + scale / 2 - lightX;
          const dy = y + scale / 2 - lightY;
          const dist = Math.hypot(dx, dy);
          // Only the side turned toward the screen catches much of it.
          const facing = dx < 0 ? 1 : 0.2;
          pixels.push({
            x,
            y,
            key,
            base,
            lit: Math.exp(-dist / (scale * 20)) * facing,
            hand: key === "s" && ry >= 23 && rx >= 30,
          });
        }
      });

      // Light the beanbag's top edge so it reads as a rounded mass — but
      // only where the bag is genuinely the topmost pixel in its column,
      // otherwise the rim becomes a bright crease under the legs.
      const byColumn = new Map<number, SpritePixel[]>();
      for (const p of pixels) {
        const col = byColumn.get(p.x);
        if (col) col.push(p);
        else byColumn.set(p.x, [p]);
      }
      byColumn.forEach((col) => {
        col.sort((a, b) => a.y - b.y);
        if (col[0]?.key !== "b") return;
        col[0].base = pal.rim;
        if (col[1]?.key === "b") col[1].base = mix(pal.sprite.b, pal.rim, 0.45);
      });

      // A dithered cone of light, on the same pixel grid as the nebula.
      lightCells = [];
      const dirX = -0.72;
      const dirY = -0.69;
      const x0 = Math.floor((lightX - lightReach) / CELL) * CELL;
      const x1 = lightX + lightReach;
      const y0 = Math.floor((lightY - lightReach) / CELL) * CELL;
      const y1 = lightY + lightReach;
      for (let cx = x0; cx < x1; cx += CELL) {
        for (let cy = y0; cy < y1; cy += CELL) {
          const dx = cx + CELL / 2 - lightX;
          const dy = cy + CELL / 2 - lightY;
          const dist = Math.hypot(dx, dy);
          if (dist > lightReach || dist < 1) continue;
          const towards = Math.max(0, (dx / dist) * dirX + (dy / dist) * dirY);
          const falloff = 1 - dist / lightReach;
          const alpha =
            falloff * falloff * (0.22 + 0.78 * towards * towards) * 0.7;
          if (alpha < 0.015) continue;
          if (rand(cx, cy, 77) > alpha * 2.4) continue;
          lightCells.push({ x: cx, y: cy, alpha });
        }
      }
      return scale;
    };

    let scale = 4;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      if (!w || !h) return false;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nebula = buildNebula();
      buildStars();
      scale = buildSprite();
      return true;
    };

    if (!resize()) return;

    /* -- drawing ---------------------------------------------------------- */

    let shot: Shot | null = null;
    let nextShot = 3 + Math.random() * 7;
    let typing = false;
    let nextType = 0;

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      // Floor colour, faded out toward the top edge of the band.
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, rgba(pal.base, 0));
      bg.addColorStop(0.16, rgba(pal.base, 0.85));
      bg.addColorStop(0.3, rgba(pal.base, 1));
      bg.addColorStop(1, rgba(pal.base, 1));
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Nebula, drawn twice so it wraps as it drifts.
      if (nebula) {
        const off = (t * NEBULA_DRIFT) % w;
        ctx.drawImage(nebula, 0, 0, nebula.width, nebula.height, -off, 0, w, h);
        ctx.drawImage(
          nebula,
          0,
          0,
          nebula.width,
          nebula.height,
          w - off,
          0,
          w,
          h
        );
      }

      // Stars, on a slower parallax layer.
      const starOff = (t * STAR_DRIFT) % w;
      for (const s of stars) {
        const x = s.x - starOff;
        const sx = x < 0 ? x + w : x;
        const twinkle = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
        ctx.fillStyle = rgba(
          s.accent ? pal.starAccent : pal.star,
          s.alpha * twinkle
        );
        ctx.fillRect(Math.round(sx), Math.round(s.y), s.size, s.size);
      }

      if (pal.shooting) {
        if (!shot && t > nextShot) {
          shot = {
            x: w * (0.4 + Math.random() * 0.55),
            y: h * (0.08 + Math.random() * 0.4),
            vx: -(150 + Math.random() * 110),
            vy: 60 + Math.random() * 45,
            age: 0,
          };
        }
        if (shot) {
          shot.age += FRAME_MS / 1000;
          shot.x += (shot.vx * FRAME_MS) / 1000;
          shot.y += (shot.vy * FRAME_MS) / 1000;
          const fade = Math.max(0, 1 - shot.age / 1.1);
          for (let i = 0; i < 9; i++) {
            const k = i / 9;
            ctx.fillStyle = rgba(pal.star, fade * (1 - k) * 0.8);
            ctx.fillRect(
              Math.round(shot.x - shot.vx * k * 0.035),
              Math.round(shot.y - shot.vy * k * 0.035),
              2,
              2
            );
          }
          if (fade <= 0 || shot.x < -40 || shot.y > h + 40) {
            shot = null;
            nextShot = t + 8 + Math.random() * 13;
          }
        }
      }

      // Two detuned sines read as a screen whose content keeps changing.
      const pulse =
        0.78 +
        0.14 * Math.sin(t * 1.9) +
        0.08 * Math.sin(t * 5.7 + 1.3);

      if (pal.additive) ctx.globalCompositeOperation = "lighter";

      const halo = ctx.createRadialGradient(
        lightX,
        lightY,
        0,
        lightX,
        lightY,
        lightReach
      );
      halo.addColorStop(0, rgba(pal.glow, 0.22 * pulse));
      halo.addColorStop(1, rgba(pal.glow, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(
        lightX - lightReach,
        lightY - lightReach,
        lightReach * 2,
        lightReach * 2
      );

      for (const c of lightCells) {
        ctx.fillStyle = rgba(pal.glow, c.alpha * pulse);
        ctx.fillRect(c.x, c.y, DOT, DOT);
      }

      ctx.globalCompositeOperation = "source-over";

      if (t > nextType) {
        typing = !typing;
        nextType = t + 0.09 + Math.random() * 0.14;
      }

      for (const p of pixels) {
        const y = p.hand && typing ? p.y - scale : p.y;
        if (p.key === "g") {
          ctx.fillStyle = rgba(pal.glow, 0.6 + 0.4 * pulse);
        } else {
          ctx.fillStyle = rgba(mix(p.base, pal.glow, p.lit * pulse * 0.55), 1);
        }
        ctx.fillRect(p.x, y, scale, scale);
      }
    };

    /* -- loop ------------------------------------------------------------- */

    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduce) {
      draw(0);
      const onResizeStatic = () => {
        if (resize()) draw(0);
      };
      window.addEventListener("resize", onResizeStatic);
      return () => window.removeEventListener("resize", onResizeStatic);
    }

    let raf = 0;
    let last = 0;
    let elapsed = 0;
    let visible = true;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      if (now - last < FRAME_MS) return;
      last = now;
      elapsed += FRAME_MS / 1000;
      draw(elapsed);
    };
    raf = requestAnimationFrame(frame);

    // Don't burn frames on a footer nobody is looking at.
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && !document.hidden;
      },
      { rootMargin: "120px" }
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) visible = false;
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onResize = () => {
      if (resize()) draw(elapsed);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
    };
  }, [hidden, resolvedTheme]);

  if (hidden) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative h-[170px] w-full select-none sm:h-[240px] ${className}`}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          maskImage: FADE,
          WebkitMaskImage: FADE,
        }}
      />
    </div>
  );
}
