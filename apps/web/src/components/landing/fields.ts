import { box, type Field, hash } from "@/components/landing/dither";

const clamp = (v: number) => Math.max(0, Math.min(1, v));

export const deckField: Field = (u, v) => {
  const bg = 0.03 + 0.08 * v;
  if (box(u, v, 0.18, 0.32, 0.52, 0.52)) {
    const edge = !box(u, v, 0.19, 0.335, 0.5, 0.49);
    if (edge) return { ink: 1 };
    if (box(u, v, 0.23, 0.4, 0.26, 0.06)) return { ink: 0.9 };
    if (box(u, v, 0.23, 0.53, 0.38, 0.025) || box(u, v, 0.23, 0.6, 0.3, 0.025) || box(u, v, 0.23, 0.67, 0.34, 0.025)) {
      return { ink: 0.6 };
    }
    if (box(u, v, 0.55, 0.53, 0.1, 0.17)) return { ink: 0, accent: 0.95 };
    return { ink: 0.06 };
  }
  if (box(u, v, 0.24, 0.24, 0.52, 0.52)) return { ink: 0.45 };
  if (box(u, v, 0.3, 0.16, 0.52, 0.52)) return { ink: 0.22 };
  return { ink: bg };
};

export const codeField: Field = (u, v, aspect) => {
  const x = (u - 0.5) * aspect;
  const y = v - 0.5;
  const half = 0.32;
  if (Math.abs(x) < half && Math.abs(y) < half) {
    const i = Math.min(20, Math.floor(((x + half) / (half * 2)) * 21));
    const j = Math.min(20, Math.floor(((y + half) / (half * 2)) * 21));
    const finder = (fi: number, fj: number) => {
      const li = i - fi;
      const lj = j - fj;
      if (li < 0 || lj < 0 || li > 6 || lj > 6) return null;
      if (li === 0 || lj === 0 || li === 6 || lj === 6) return { ink: 1 };
      if (li === 1 || lj === 1 || li === 5 || lj === 5) return { ink: 0.02 };
      return { ink: 0, accent: 1 };
    };
    const hit = finder(0, 0) ?? finder(14, 0) ?? finder(0, 14);
    if (hit) return hit;
    if ((i < 8 && j < 8) || (i > 12 && j < 8) || (i < 8 && j > 12)) return { ink: 0.02 };
    return { ink: hash(i, j) > 0.5 ? 0.95 : 0.04 };
  }
  const d = Math.max(Math.abs(x), Math.abs(y)) - half;
  return { ink: clamp(0.18 - d * 0.6) };
};

export const barsField: Field = (u, v) => {
  const base = 0.8;
  if (box(u, v, 0.14, base, 0.72, 0.012)) return { ink: 1 };
  const bars = [
    { x: 0.2, h: 0.28 },
    { x: 0.42, h: 0.4 },
    { x: 0.64, h: 0.6, win: true },
  ];
  for (const bar of bars) {
    if (box(u, v, bar.x, base - bar.h, 0.16, bar.h)) {
      const t = (v - (base - bar.h)) / bar.h;
      return bar.win ? { ink: 0, accent: 1 - t * 0.55 } : { ink: 0.85 - t * 0.5 };
    }
  }
  return { ink: 0.03 + 0.07 * (1 - Math.abs(u - 0.5) * 2) * v };
};

export const glowField: Field = (u, v, aspect) => {
  const d = Math.hypot((u - 0.92) * aspect, v - 1.15);
  const lime = clamp(1 - d / 1.25) ** 1.8;
  return { ink: 0.07 * (1 - v), accent: lime * 0.95 };
};
