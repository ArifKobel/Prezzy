export const CELL = 16;

type Vec = { x: number; y: number };
type Rect = { x: number; y: number; w: number; h: number };

type Seat = {
  home: Vec;
  x: number;
  y: number;
  from: Vec;
  idle: string;
  vote: number;
  shade: number;
  phase: number;
  slot: Vec | null;
  delay: number;
  lift: number;
};

type Wave = { x: number; y: number; start: number };

const IDLE = "..::;'`-~+*";
const LETTERS = ["A", "B", "C"];
const SHADES = ["#1c1c20", "#26262b", "#303036", "#3b3b40"];

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const pick = (chars: string) => chars[Math.floor(Math.random() * chars.length)] ?? ".";
const clamp = (v: number) => Math.max(0, Math.min(1, v));

export class SwarmEngine {
  w = 0;
  h = 0;
  reduced = false;
  private avoid: Rect[] = [];
  private key = "";
  private dpr = 1;
  private sprites = new Map<string, HTMLCanvasElement>();
  private seats: Seat[] = [];
  private waves: Wave[] = [];
  private pointer: Vec | null = null;
  private mode: "idle" | "vote" | "release" = "idle";
  private modeStart = 0;
  private winner = -1;

  layout(w: number, h: number, avoid: Rect[]) {
    const key = [w, h, ...avoid.flatMap((r) => [r.x, r.y, r.w, r.h])].map(Math.round).join(",");
    this.w = w;
    this.h = h;
    this.avoid = avoid;
    if (key !== this.key) {
      this.key = key;
      this.populate();
    }
  }

  private inside(x: number, y: number, pad: number) {
    return this.avoid.some((a) => x > a.x - pad && x < a.x + a.w + pad && y > a.y - pad && y < a.y + a.h + pad);
  }

  private populate() {
    if (this.w === 0) return;
    const cols = Math.floor(this.w / CELL);
    const rows = Math.floor(this.h / CELL);
    const ox = (this.w - cols * CELL) / 2;
    const oy = (this.h - rows * CELL) / 2;
    const seats: Seat[] = [];
    const cx = this.w / 2;
    const cy = this.h / 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = ox + c * CELL;
        const y = oy + r * CELL;
        if (this.inside(x + CELL / 2, y + CELL / 2, 20)) continue;
        const edge = Math.max(Math.abs(x - cx) / cx, Math.abs(y - cy) / cy);
        if (Math.random() > 0.14 + edge * 0.22) continue;
        const roll = Math.random();
        seats.push({
          home: { x, y },
          x,
          y,
          from: { x, y },
          idle: pick(IDLE),
          vote: roll < 0.22 ? 0 : roll < 0.53 ? 1 : 2,
          shade: Math.floor(Math.random() * SHADES.length),
          phase: Math.random() * Math.PI * 2,
          slot: null,
          delay: 0,
          lift: 0,
        });
      }
    }
    this.seats = seats;
    this.mode = "idle";
  }

  point(p: Vec | null) {
    this.pointer = p;
  }

  wave(x: number, y: number, now: number) {
    if (this.mode !== "idle") this.release(now);
    this.waves.push({ x, y, start: now });
  }

  vote(winner: number, origin: Vec, now: number) {
    this.winner = winner;
    for (const s of this.seats) {
      s.delay = this.reduced ? 0 : 200 + Math.hypot(s.home.x - origin.x, s.home.y - origin.y) / 0.32;
    }
    this.mode = "vote";
    this.modeStart = now;
  }

  release(now: number) {
    if (this.mode === "idle") return;
    for (const s of this.seats) s.from = { x: s.x, y: s.y };
    this.mode = "release";
    this.modeStart = now;
  }

  step(now: number) {
    const elapsed = now - this.modeStart;
    let settled = true;
    for (const s of this.seats) {
      if (!this.reduced && Math.random() < 0.0006) s.idle = pick(IDLE);
      let near = 0;
      if (this.pointer && !this.reduced && Math.abs(s.home.x - this.pointer.x) < 120 && Math.abs(s.home.y - this.pointer.y) < 120) {
        const d = Math.hypot(s.home.x + CELL / 2 - this.pointer.x, s.home.y + CELL / 2 - this.pointer.y);
        near = clamp(1 - d / 110);
      }
      s.lift += (near - s.lift) * 0.08;
      if (this.mode === "idle") {
        s.x = s.home.x;
        s.y = s.home.y;
      } else if (this.mode === "vote") {
        if (s.slot) {
          const e = easeOut(this.reduced ? 1 : clamp((elapsed - s.delay - 250) / 800));
          s.x = s.home.x + (s.slot.x - s.home.x) * e;
          s.y = s.home.y + (s.slot.y - s.home.y) * e;
        }
      } else {
        const t = this.reduced ? 1 : clamp(elapsed / 900);
        const e = easeOut(t);
        s.x = s.from.x + (s.home.x - s.from.x) * e;
        s.y = s.from.y + (s.home.y - s.from.y) * e;
        if (t < 1) settled = false;
      }
    }
    if (this.mode === "release" && settled) {
      this.mode = "idle";
      for (const s of this.seats) s.slot = null;
    }
    this.waves = this.waves.filter((w) => now - w.start < 2400);
  }

  private waveAt(s: Seat, now: number) {
    let v = 0;
    for (const w of this.waves) {
      const front = (now - w.start) * 0.55;
      const k = (1 - Math.abs(Math.hypot(s.home.x - w.x, s.home.y - w.y) - front) / 90) * (1 - (now - w.start) / 2400);
      if (k > v) v = k;
    }
    return clamp(v);
  }

  private sprite(fill: string, ink: string, char: string) {
    const key = `${fill}${ink}${char}`;
    const cached = this.sprites.get(key);
    if (cached) return cached;
    const canvas = document.createElement("canvas");
    canvas.width = CELL * this.dpr;
    canvas.height = CELL * this.dpr;
    const g = canvas.getContext("2d");
    if (g) {
      g.scale(this.dpr, this.dpr);
      g.fillStyle = fill;
      g.beginPath();
      g.roundRect(1, 1, CELL - 2, CELL - 2, 2);
      g.fill();
      g.font = "600 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = ink;
      g.fillText(char, CELL / 2, CELL / 2 + 0.5);
    }
    this.sprites.set(key, canvas);
    return canvas;
  }

  setScale(dpr: number) {
    if (dpr === this.dpr) return;
    this.dpr = dpr;
    this.sprites.clear();
  }

  draw(ctx: CanvasRenderingContext2D, now: number) {
    ctx.clearRect(0, 0, this.w, this.h);
    const elapsed = now - this.modeStart;
    const waving = this.waves.length > 0 && !this.reduced;
    const voting = this.mode === "vote";
    for (const s of this.seats) {
      const breathe = this.reduced ? 0.5 : 0.5 + 0.5 * Math.sin(now / 2200 + s.phase);
      let alpha = 0.45 + breathe * 0.2;
      let fill = SHADES[s.shade] ?? "#26262b";
      let ink = "#5c5c62";
      let char = s.idle;
      if (voting) {
        const fade = easeOut(clamp((elapsed - s.delay) / 700));
        if (fade > 0) {
          const win = s.vote === this.winner;
          char = LETTERS[s.vote] ?? "?";
          fill = win ? "#c5f82a" : "#2c2c31";
          ink = win ? "#0b0b0c" : "#8a8a87";
          alpha = (win ? 0.8 : 0.55) * fade + alpha * (1 - fade) * 0.4;
        }
      } else {
        const wave = waving ? this.waveAt(s, now) : 0;
        const glow = Math.max(s.lift * 0.6, wave);
        if (glow > 0.05) {
          fill = wave >= s.lift * 0.6 ? "#c5f82a" : "#8a8a87";
          ink = "#0b0b0c";
          alpha = Math.max(alpha, glow * 0.9);
        }
      }
      ctx.globalAlpha = alpha;
      ctx.drawImage(this.sprite(fill, ink, char), s.x, s.y, CELL, CELL);
    }
    ctx.globalAlpha = 1;
  }
}
