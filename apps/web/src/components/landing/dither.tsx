import { useEffect, useRef } from "react";

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

export type Field = (u: number, v: number, aspect: number) => { ink: number; accent?: number };

export function Dither({
  field,
  cell = 4,
  ink,
  accent = "#c5f82a",
  className,
}: {
  field: Field;
  cell?: number;
  ink: string;
  accent?: string;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function render() {
      if (!canvas || !ctx) return;
      const { width, height } = canvas.getBoundingClientRect();
      if (width === 0 || height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      const aspect = width / height;
      const dot = Math.max(1, cell - 1);
      const resolve = (color: string) => {
        const m = /^var\((--[\w-]+)\)$/.exec(color);
        return m?.[1] ? getComputedStyle(canvas).getPropertyValue(m[1]).trim() || "#18181b" : color;
      };
      const inkColor = resolve(ink);
      const accentColor = resolve(accent);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const threshold = BAYER[(r % 4) * 4 + (c % 4)] ?? 0.5;
          const { ink: value, accent: lime = 0 } = field((c + 0.5) / cols, (r + 0.5) / rows, aspect);
          if (lime > threshold) {
            ctx.fillStyle = accentColor;
            ctx.fillRect(c * cell, r * cell, dot, dot);
          } else if (value > threshold) {
            ctx.fillStyle = inkColor;
            ctx.fillRect(c * cell, r * cell, dot, dot);
          }
        }
      }
    }

    render();
    const observer = new ResizeObserver(render);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [field, cell, ink, accent]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

export const box = (u: number, v: number, x: number, y: number, w: number, h: number) =>
  u >= x && u <= x + w && v >= y && v <= y + h;

export const hash = (i: number, j: number) => {
  const n = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
  return n - Math.floor(n);
};
