import { cn } from "@Prezzy/ui/lib/utils";
import { useEffect, useRef } from "react";
import { CELL, SwarmEngine } from "@/components/landing/swarm";

export function AudienceStage({ className, children }: { className?: string; children?: React.ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<SwarmEngine | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const engine = new SwarmEngine();
    engine.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    engineRef.current = engine;

    function layout() {
      if (!wrap || !canvas || !ctx) return;
      const box = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(box.width * dpr);
      canvas.height = Math.round(box.height * dpr);
      canvas.style.width = `${box.width}px`;
      canvas.style.height = `${box.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      engine.setScale(dpr);
      const rects = Array.from(wrap.querySelectorAll("[data-avoid]"), (el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
      });
      engine.layout(box.width, box.height, rects);
    }

    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(wrap);

    let raf = 0;
    let last = 0;
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    io.observe(wrap);

    function frame(now: number) {
      if (visible && ctx && now - last >= 32) {
        last = now;
        engine.step(now);
        engine.draw(ctx, now);
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      io.disconnect();
      engineRef.current = null;
    };
  }, []);

  function local(e: React.PointerEvent) {
    const box = wrapRef.current?.getBoundingClientRect();
    return box ? { x: e.clientX - box.left, y: e.clientY - box.top } : null;
  }

  return (
    <div
      ref={wrapRef}
      onPointerMove={(e) => engineRef.current?.point(local(e))}
      onPointerLeave={() => engineRef.current?.point(null)}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("a,button,input")) return;
        const p = local(e);
        if (p) engineRef.current?.wave(p.x, p.y, performance.now());
      }}
      className={cn("relative isolate overflow-hidden rounded-[28px] bg-[#0b0b0c]", className)}
      style={{
        backgroundImage:
          "linear-gradient(rgb(255 255 255 / 0.035) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.035) 1px, transparent 1px)",
        backgroundSize: `${CELL}px ${CELL}px`,
      }}
    >
      {children}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-20" aria-hidden="true" />
    </div>
  );
}
