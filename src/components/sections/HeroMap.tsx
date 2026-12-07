'use client';

import { useEffect, useRef, useState } from 'react';
import type { HeroMapData } from '@/types';

// ====== Shared helpers ======

/** The k passages closest to a question, best first. */
export function topMatches(sims: number[], k = 4) {
  return sims
    .map((s, i) => ({ i, s }))
    .sort((a, b) => b.s - a.s)
    .slice(0, k);
}

const ACCENT = '#C2410C';
const LABEL = '#6E6B64';
const BG = '#FBFAF7';
const INK = '#161616';
// Dots shade from light (far in meaning) to ink (close), so the whole map answers the question.
const FAR = [214, 209, 199];
const NEAR = [42, 41, 38];
const PAD_X = 34;
const PAD_Y = 40;

const ease = (k: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const shade = (k: number) => `rgb(${FAR.map((v, j) => Math.round(v + (NEAR[j] - v) * k)).join(',')})`;

interface Tip {
  i: number;
  x: number;
  y: number;
}

interface HeroMapProps {
  data: HeroMapData;
  /** Index of the question being shown. */
  question: number;
  /** Passage to ring, from hovering its row in the results. */
  highlight: number;
  /** Lets the hero pause its autoplay while the pointer is on the map. */
  onHoverChange?: (hovering: boolean) => void;
}

/**
 * Every passage on the site as a dot, placed by meaning (t-SNE of Gemini
 * embeddings). The current question sits among its closest passages, lines
 * reach out to its top four, and every dot is shaded by how close it is.
 */
export function HeroMap({ data, question, highlight, onHoverChange }: HeroMapProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);

  // The draw loop reads these through refs, so a new question or highlight
  // doesn't restart it.
  const live = useRef({ question, highlight, hover: -1, changedAt: 0 });
  useEffect(() => {
    live.current.question = question;
    live.current.changedAt = performance.now();
  }, [question]);
  useEffect(() => {
    live.current.highlight = highlight;
  }, [highlight]);

  const pts = useRef<[number, number][]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const g = canvas?.getContext('2d');
    if (!wrap || !canvas || !g) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const font = (weight: number, size: number) => `${weight} ${size}px ${getComputedStyle(wrap).fontFamily}`;
    const born = performance.now();
    let W = 0;
    let H = 0;
    let labels: { x: number; y: number; t: string }[] = [];

    // Labels: try spots around each topic's centre and keep the one that
    // covers the fewest dots and other labels.
    const place = () => {
      g.font = font(500, 12);
      const out: { x: number; y: number; w: number; t: string }[] = [];
      [...data.clusters]
        .sort((a, b) => b.size - a.size)
        .forEach((cl) => {
          const w = g.measureText(cl.label).width;
          const cx = PAD_X + cl.at[0] * (W - PAD_X * 2);
          const cy = PAD_Y + cl.at[1] * (H - PAD_Y * 2);
          let best = { x: cx - w / 2, y: cy, w, t: cl.label };
          let bestScore = Infinity;
          const spots = [[0, -18], [0, 18], [0, -32], [0, 32], [-w / 2 - 14, 0], [w / 2 + 14, 0], [-30, -26], [30, -26], [-30, 26], [30, 26]];
          spots.forEach(([dx, dy], k) => {
            const x0 = Math.min(Math.max(cx + dx - w / 2, 4), W - w - 4);
            const y = Math.min(Math.max(cy + dy, 12), H - 12);
            let score = k * 0.3;
            pts.current.forEach((p) => {
              if (p[0] > x0 - 5 && p[0] < x0 + w + 5 && Math.abs(p[1] - y) < 11) score += 1;
            });
            out.forEach((o) => {
              if (x0 < o.x + o.w + 10 && x0 + w + 10 > o.x && Math.abs(y - o.y) < 18) score += 50;
            });
            if (score < bestScore) {
              bestScore = score;
              best = { x: x0, y, w, t: cl.label };
            }
          });
          out.push(best);
        });
      return out;
    };

    const size = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width;
      H = r.height;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts.current = data.chunks.map((c) => [PAD_X + c.xy[0] * (W - PAD_X * 2), PAD_Y + c.xy[1] * (H - PAD_Y * 2)]);
      labels = place();
    };
    const ro = new ResizeObserver(size);
    ro.observe(wrap);
    size();
    // Label widths depend on the web font, so place them again once it has loaded.
    let dead = false;
    document.fonts?.ready.then(() => !dead && size());

    const qcur: [number, number] = [0, 0];
    let shownQuestion = -1;
    let prevK: number[] | null = null;
    let lastK: number[] | null = null;
    let raf = 0;
    let visible = true;

    const frame = (now: number) => {
      raf = 0;
      if (dead || !visible) return;
      const { question: qi, highlight: hl, hover, changedAt } = live.current;
      const sims = data.questions[qi].sims;
      const top = topMatches(sims);
      const rank = new Map(top.map((h, k) => [h.i, k]));
      const lo = Math.min(...sims);
      const hi = Math.max(...sims);
      const el = still ? 1e6 : now - changedAt;
      const appear = still ? 1 : ease((now - born) / 900);
      const P = pts.current;

      // The question sits among its matches: a weighted centre of the top results.
      let wx = 0, wy = 0, ws = 0;
      top.forEach((h, k) => {
        const w = Math.pow(0.55, k);
        wx += P[h.i][0] * w;
        wy += P[h.i][1] * w;
        ws += w;
      });
      if (shownQuestion < 0) [qcur[0], qcur[1]] = [wx / ws, wy / ws];
      if (qi !== shownQuestion) {
        prevK = lastK;
        shownQuestion = qi;
      }
      const glide = still ? 1 : 0.12;
      qcur[0] = mix(qcur[0], wx / ws, glide);
      qcur[1] = mix(qcur[1], wy / ws, glide);

      g.clearRect(0, 0, W, H);
      const fade = ease(el / 600);

      // Links from the question to its matches, drawn in rank order.
      g.strokeStyle = ACCENT;
      g.lineWidth = 1;
      g.globalAlpha = 0.5;
      top.forEach((h, k) => {
        const p = ease((el - 250 - k * 120) / 380);
        if (p <= 0) return;
        g.beginPath();
        g.moveTo(qcur[0], qcur[1]);
        g.lineTo(mix(qcur[0], P[h.i][0], p), mix(qcur[1], P[h.i][1], p));
        g.stroke();
      });

      const K = new Array<number>(P.length);
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        const rk = rank.has(i) ? (rank.get(i) as number) : -1;
        const lit = rk >= 0 ? ease((el - 400 - rk * 120) / 300) : 0;
        // Closeness 0..1 within this question's own range of scores, eased in from the last question's.
        const target = Math.pow((sims[i] - lo) / (hi - lo || 1), 1.6);
        const k = prevK ? mix(prevK[i], target, fade) : target;
        K[i] = k;
        g.globalAlpha = appear * (0.35 + 0.65 * (still ? 1 : ease((now - born - (i % 17) * 30) / 500)));
        g.fillStyle = rk >= 0 && lit > 0 ? ACCENT : shade(k);
        const r = 4 + lit * 1.8 + (i === hover || i === hl ? 1.6 : 0);
        g.beginPath();
        g.arc(p[0], p[1], r, 0, Math.PI * 2);
        g.fill();
        if (i === hl || (rk >= 0 && i === hover)) {
          g.strokeStyle = ACCENT;
          g.lineWidth = 1.2;
          g.beginPath();
          g.arc(p[0], p[1], r + 4, 0, Math.PI * 2);
          g.stroke();
        }
        if (rk >= 0 && lit > 0.6) {
          g.fillStyle = ACCENT;
          g.font = font(600, 11);
          g.textBaseline = 'alphabetic';
          g.fillText(String(rk + 1), p[0] + 7, p[1] - 7);
        }
      }
      if (fade >= 1 || !lastK) lastK = K;

      // Topic labels from the real clusters, with a paper halo.
      g.globalAlpha = appear;
      g.font = font(500, 12);
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      labels.forEach((l) => {
        g.lineWidth = 4;
        g.strokeStyle = BG;
        g.strokeText(l.t, l.x, l.y);
        g.fillStyle = LABEL;
        g.fillText(l.t, l.x, l.y);
      });

      // The question marker: a small ink ring.
      g.globalAlpha = 1;
      g.strokeStyle = INK;
      g.lineWidth = 1.6;
      g.fillStyle = BG;
      g.beginPath();
      g.arc(qcur[0], qcur[1], 6, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = INK;
      g.beginPath();
      g.arc(qcur[0], qcur[1], 2, 0, Math.PI * 2);
      g.fill();

      raf = requestAnimationFrame(frame);
    };

    // Draw only while the map is on screen.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(wrap);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [data]);

  // ====== Hover: nearest dot under the pointer ======
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - b.left;
    const y = e.clientY - b.top;
    let best = -1;
    let bestD = 12 * 12;
    pts.current.forEach((p, i) => {
      const d = (p[0] - x) ** 2 + (p[1] - y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    if (live.current.hover === best) return;
    live.current.hover = best;
    onHoverChange?.(best >= 0);
    if (best < 0) return setTip(null);
    const p = pts.current[best];
    setTip({ i: best, x: Math.min(Math.max(p[0] - 140, 0), b.width - 280), y: p[1] > 220 ? p[1] - 118 : p[1] + 16 });
  };
  const onPointerLeave = () => {
    live.current.hover = -1;
    onHoverChange?.(false);
    setTip(null);
  };

  const tipChunk = tip ? data.chunks[tip.i] : null;

  return (
    <div
      ref={wrapRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="relative h-[340px] lg:h-[430px]"
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Map of ${data.chunks.length} passages from this site, grouped by meaning`}
        className="absolute inset-0 block h-full w-full"
      />
      {tip && tipChunk && (
        <div
          className="pointer-events-none absolute w-[280px] rounded-lg border border-[#E0DCD3] bg-white px-3 py-2.5 text-[13px] leading-[1.45] shadow-[0_6px_20px_rgba(22,22,22,0.08)]"
          style={{ left: tip.x, top: tip.y }}
        >
          <div className="mb-1 flex justify-between gap-2 text-[#8A867D]">
            <span className="truncate">
              {data.groups[tipChunk.g]} · {tipChunk.s}
            </span>
            <span>{data.questions[question].sims[tip.i].toFixed(2)}</span>
          </div>
          <div className="text-ink">{tipChunk.t.length > 170 ? `${tipChunk.t.slice(0, 168).trim()}…` : tipChunk.t}</div>
        </div>
      )}
    </div>
  );
}
