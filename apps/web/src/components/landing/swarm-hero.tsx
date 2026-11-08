import { buttonVariants } from "@Prezzy/ui/components/button";
import { cn } from "@Prezzy/ui/lib/utils";
import { Link } from "@tanstack/react-router";
import { ArrowRightIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import DemoButton from "@/components/demo-button";
import { CELL, SwarmEngine } from "@/components/landing/swarm";

const GITHUB_URL = "https://github.com/ArifKobel/Prezzy";

const ANSWERS = [
  { key: "A", label: "Bullet point #47", share: 0.22 },
  { key: "B", label: "Monotone voice", share: 0.31 },
  { key: "C", label: "No way to join in", share: 0.47 },
];
const WINNER = 2;

export function SwarmHero() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<Array<HTMLElement | null>>([]);
  const engineRef = useRef<SwarmEngine | null>(null);
  const [choice, setChoice] = useState<number | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const content = contentRef.current;
    if (!wrap || !canvas || !content) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const engine = new SwarmEngine();
    engine.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    engineRef.current = engine;

    function layout() {
      if (!wrap || !canvas || !content || !ctx) return;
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
    observer.observe(content);

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    io.observe(wrap);

    let last = 0;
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

  function vote(index: number) {
    const wrap = wrapRef.current;
    const engine = engineRef.current;
    if (!wrap || !engine) return;
    const first = choice === null;
    setChoice(index);
    if (!first) return;
    const box = wrap.getBoundingClientRect();
    const r = barRefs.current[index]?.getBoundingClientRect();
    const origin = r
      ? { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 }
      : { x: box.width / 2, y: box.height / 2 };
    engine.vote(WINNER, origin, performance.now());
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("a,button,input")) return;
    const wrap = wrapRef.current;
    if (!wrap) return;
    const box = wrap.getBoundingClientRect();
    if (choice !== null) setChoice(null);
    engineRef.current?.wave(e.clientX - box.left, e.clientY - box.top, performance.now());
  }

  const voted = choice !== null;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement | null)?.closest("input,textarea,[contenteditable]")) return;
      const index = ANSWERS.findIndex((a) => a.key === e.key.toUpperCase());
      if (index >= 0) vote(index);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="p-3">
      <div
        ref={wrapRef}
        onPointerDown={onPointerDown}
        onPointerMove={(e) => {
          const box = wrapRef.current?.getBoundingClientRect();
          if (box) engineRef.current?.point({ x: e.clientX - box.left, y: e.clientY - box.top });
        }}
        onPointerLeave={() => engineRef.current?.point(null)}
        className="relative isolate flex h-[calc(100svh-80px)] min-h-[600px] cursor-crosshair flex-col overflow-hidden rounded-[28px] bg-[#0b0b0c] p-6 sm:p-10"
        style={{
          backgroundImage:
            "linear-gradient(rgb(255 255 255 / 0.035) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.035) 1px, transparent 1px)",
          backgroundSize: `${CELL}px ${CELL}px`,
        }}
      >
        <div ref={contentRef} className="relative z-10 flex flex-1 flex-col gap-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div data-avoid className="cursor-auto">
              <h1 className="text-xl font-semibold tracking-tight text-white">Slides that talk back.</h1>
              <p className="mt-1 text-sm text-white/50">Live quizzes and polls your audience answers from their phones.</p>
            </div>
            <a
              data-avoid
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-7 items-stretch overflow-hidden rounded-full border border-white/15 bg-[#0b0b0c] text-xs text-white/70"
            >
              <span className="flex items-center bg-white/5 px-2.5 font-medium text-white">Open source</span>
              <span className="flex items-center gap-1 border-l border-white/15 px-2.5">
                MIT licensed <ArrowRightIcon className="size-3" />
              </span>
            </a>
          </div>
          <div className="flex flex-1 items-center justify-center">
            <div data-avoid className="relative w-full max-w-[500px] cursor-auto">
              <div className="rounded-2xl border border-white/10 bg-[#111113] p-4">
                <p className="px-1 pt-1 text-2xl font-semibold tracking-tight text-white">What kills a presentation?</p>
                <div className="mt-4 flex flex-col gap-1.5">
                  {ANSWERS.map((a, i) => {
                    const win = i === WINNER;
                    const picked = i === choice;
                    return (
                      <button
                        key={a.key}
                        ref={(el) => {
                          barRefs.current[i] = el;
                        }}
                        type="button"
                        onClick={() => vote(i)}
                        className={cn(
                          "relative flex h-12 items-center gap-3 overflow-hidden rounded-xl bg-white/[0.04] px-4 text-left text-sm transition-colors",
                          !picked && "hover:bg-white/[0.08]",
                          picked && "ring-1 ring-white/25",
                        )}
                      >
                        <span
                          className={cn(
                            "absolute inset-y-0 left-0 transition-[width] duration-[1400ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]",
                            win ? "bg-[#c5f82a]/15" : "bg-white/[0.05]",
                          )}
                          style={{
                            width: voted ? `${a.share * 100}%` : "0%",
                            transitionDelay: voted ? `${250 + i * 120}ms` : "0ms",
                          }}
                        />
                        <span className="relative w-3 font-mono text-xs text-white/35">{a.key}</span>
                        <span className="relative flex-1 truncate font-medium text-white">{a.label}</span>
                        <span
                          className={cn(
                            "relative font-mono text-xs tabular-nums transition-opacity delay-700 duration-700",
                            voted ? "opacity-100" : "opacity-0",
                            win ? "text-[#c5f82a]" : "text-white/45",
                          )}
                        >
                          {Math.round(a.share * 100)}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div data-avoid className="flex w-fit cursor-auto flex-wrap items-center gap-2">
            <DemoButton className={cn(buttonVariants({ variant: "brand", size: "lg" }), "px-6")}>
              Try the live demo
            </DemoButton>
            <Link
              to="/login"
              className={cn(
                buttonVariants({ variant: "ghost", size: "lg" }),
                "bg-[#0b0b0c] px-6 text-white hover:bg-white/10 hover:text-white",
              )}
            >
              Create a free account
            </Link>
          </div>
        </div>

        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-20" aria-hidden="true" />
      </div>
    </div>
  );
}
