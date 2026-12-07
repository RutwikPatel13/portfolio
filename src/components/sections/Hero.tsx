'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { track } from '@/lib/analytics-client';
import mapData from '@/data/hero-map.json';
import type { HeroMapData } from '@/types';
import { HeroMap, topMatches } from './HeroMap';

const DATA = mapData as HeroMapData;

/** The questions shown as chips; autoplay rotates through them. */
const CHIPS = [0, 1, 2, 4];
const AUTOPLAY_MS = 6500;
/** After a click, autoplay waits this long before moving on again. */
const HOLD_MS = 15000;

const STOP = new Set(['the', 'and', 'does', 'did', 'has', 'his', 'him', 'what', 'how', 'why', 'with', 'about', 'tell', 'any', 'this', 'that', 'for', 'are', 'was', 'who', 'is', 'he', 'me', 'of', 'on', 'in', 'to', 'a']);
const words = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));

/** Prepared questions that share words with what was typed, best first. */
function suggest(typed: string) {
  const want = words(typed);
  if (!want.length) return [];
  const lower = typed.toLowerCase().trim();
  return DATA.questions
    .map((x, i) => {
      const have = words(x.q);
      const hits = want.filter((t) => have.some((w) => w.startsWith(t) || t.startsWith(w))).length;
      return { i, score: hits + (x.q.toLowerCase().includes(lower) ? 2 : 0) };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, 4);
}

/** "Projects · PR Lens", or just "Skills" when the source is the group itself. */
function whereFrom(g: number, s: string) {
  const src = s.split(':')[0].replace(/,.*$/, '');
  return src === DATA.groups[g] ? src : `${DATA.groups[g]} · ${src}`;
}

export default function Hero() {
  const router = useRouter();
  const [question, setQuestion] = useState(0);
  const [auto, setAuto] = useState(true);
  const [typed, setTyped] = useState('');
  const [highlight, setHighlight] = useState(-1);
  const heldAt = useRef(0);
  const hovering = useRef(false);
  const typing = useRef(false);
  typing.current = typed.length > 0;
  const [still, setStill] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);

  // ====== Autoplay: rotate the example questions until someone interacts ======
  useEffect(() => {
    setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const id = setInterval(() => {
      if (document.hidden || hovering.current || typing.current) return;
      if (performance.now() - heldAt.current < HOLD_MS) return;
      setAuto(true);
      setQuestion((q) => CHIPS[(CHIPS.indexOf(q) + 1) % CHIPS.length]);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, []);

  const show = (i: number, source: string) => {
    heldAt.current = performance.now();
    setAuto(false);
    setQuestion(i);
    setTyped('');
    track('chat_topic', `hero_map:${source}`);
  };

  // A suggestion only changes the map. On a phone the map is below the
  // screen, so without this the tap looked like it did nothing. On desktop
  // the map is already beside the box and in view, so nothing moves.
  const showSuggestion = (i: number) => {
    show(i, 'suggestion');
    const map = mapRef.current;
    if (map && map.getBoundingClientRect().top > window.innerHeight / 2) {
      map.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    }
  };

  // Enter sends the question to the chat for a real answer; the map only
  // knows the prepared questions.
  const handleAsk = (e: FormEvent) => {
    e.preventDefault();
    const q = typed.trim();
    track('chat_topic', 'hero_question');
    router.push(q ? `/ai?q=${encodeURIComponent(q)}` : '/ai');
  };

  const suggestions = useMemo(() => (typed.trim() ? suggest(typed) : []), [typed]);
  const sims = DATA.questions[question].sims;
  const top = topMatches(sims);
  const lo = Math.min(...sims);
  const hi = Math.max(...sims);
  const asked = DATA.questions[question].q;

  return (
    <section className="bg-paper pt-4 lg:pt-[76px]">
      <div className="mx-auto grid max-w-[1368px] items-center gap-9 px-4 pb-16 pt-6 sm:px-6 lg:min-h-[calc(100svh-76px)] lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)] lg:gap-12 lg:pb-12">
        {/* ====== Left: who I am, and the question box ====== */}
        <div className="flex flex-col gap-[22px]">
          <span className="text-sm font-medium tracking-[0.06em] text-taupe">RUTWIK PATEL · APPLIED AI · BACKEND · INFRA</span>
          <h1 className="text-[40px] font-bold leading-[1.02] tracking-[-0.035em] text-ink lg:text-[60px]">
            Software &amp; Infrastructure Engineer.
          </h1>
          <form onSubmit={handleAsk} className="mt-1.5 flex flex-col gap-3">
            <label htmlFor="hero-ask" className="text-[15px] font-semibold text-ink">
              Ask my portfolio anything
            </label>
            <div className="relative">
              <div className="flex gap-2">
                <input
                  id="hero-ask"
                  type="text"
                  autoComplete="off"
                  value={typed}
                  maxLength={2000}
                  onChange={(e) => setTyped(e.target.value)}
                  placeholder="Ask about my work, projects or setup"
                  className="h-12 min-w-0 flex-1 rounded-[10px] border border-[#D6D2C9] bg-white px-3.5 text-base text-ink placeholder:text-[#8A867D] focus:border-ink focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-12 shrink-0 rounded-[10px] bg-ink px-5 text-[15px] font-semibold text-white transition-colors hover:bg-ink-soft"
                >
                  Ask
                </button>
              </div>
              {suggestions.length > 0 && (
                <div className="absolute left-0 right-[72px] top-[54px] z-10 rounded-[10px] border border-[#E0DCD3] bg-white py-1.5 shadow-[0_10px_28px_rgba(22,22,22,0.08)]">
                  <span className="block px-3.5 pb-1 pt-1 text-xs text-[#8A867D]">Show on the map</span>
                  {suggestions.map((s) => (
                    <button
                      key={s.i}
                      type="button"
                      onClick={() => showSuggestion(s.i)}
                      className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[15px] text-ink hover:bg-[#F4F2EC]"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cardinal" aria-hidden="true" />
                      {DATA.questions[s.i].q}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {CHIPS.map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => show(i, 'chip')}
                  aria-pressed={i === question}
                  className={cn(
                    'relative overflow-hidden rounded-full border px-3 py-[7px] text-left text-sm leading-[1.2] transition-colors',
                    i === question
                      ? 'border-cardinal bg-[#FFF7F2] text-cardinal'
                      : 'border-[#DDD9D0] bg-white text-[#3D3B37] hover:border-ink hover:text-ink',
                    // The thin line that fills while autoplay waits to move on.
                    i === question && auto && !still && 'hero-chip-auto'
                  )}
                >
                  {DATA.questions[i].q}
                </button>
              ))}
            </div>
          </form>
          <div className="mt-1 flex flex-wrap gap-2.5">
            <a
              href="#projects"
              className="inline-flex h-[46px] items-center rounded-[10px] bg-ink px-5 text-[15px] font-semibold text-white transition-colors hover:bg-ink-soft"
            >
              See my work
            </a>
            {/* A plain anchor, not next/link: Link prefetches its href as a
                route, and /resume.pdf is a static file, so every homepage
                load fired a 404 for /resume.pdf?_rsc=... */}
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('resume_download', 'hero')}
              className="inline-flex h-[46px] items-center rounded-[10px] border border-[#D6D2C9] bg-white px-5 text-[15px] font-semibold text-ink transition-colors hover:border-ink"
            >
              Resume
            </a>
          </div>
        </div>

        {/* ====== Right: the map of everything on this site ====== */}
        <div ref={mapRef} className="flex min-w-0 scroll-mt-4 flex-col">
          <div className="rounded-[14px] border border-line bg-[#FBFAF7]">
            <div className="flex items-center justify-between gap-3 border-b border-[#ECE9E2] px-4 py-3 text-[13px] text-taupe">
              <span className="font-semibold text-ink">This site, mapped by meaning</span>
              <span className="hidden items-center gap-3.5 sm:flex">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-[7px] w-[7px] rounded-full bg-ink-soft" />
                  passage
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full border-[1.5px] border-ink" />
                  question
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-[7px] w-[7px] rounded-full bg-cardinal" />
                  closest
                </span>
              </span>
            </div>
            <HeroMap
              data={DATA}
              question={question}
              highlight={highlight}
              onHoverChange={(h) => {
                hovering.current = h;
              }}
            />
            <p className="border-t border-[#ECE9E2] px-4 py-2.5 text-[13px] leading-normal text-[#8A867D]">
              Each dot is a passage on this site, embedded with Gemini. Darker is closer to the question.
            </p>
          </div>
          <div className="flex items-baseline justify-between gap-4 pb-1.5 pt-4 text-[13px] text-[#8A867D]">
            <span className="truncate">Closest to “{asked}”</span>
            <Link href={`/ai?q=${encodeURIComponent(asked)}`} className="shrink-0 font-medium text-cardinal hover:underline">
              Get a full answer →
            </Link>
          </div>
          <ol aria-live="polite">
            {top.map((h, k) => {
              const c = DATA.chunks[h.i];
              return (
                <li
                  key={h.i}
                  onPointerEnter={() => setHighlight(h.i)}
                  onPointerLeave={() => setHighlight(-1)}
                  className="group grid grid-cols-[18px_minmax(0,1fr)_64px] items-center gap-3 border-t border-[#ECE9E2] py-[11px] hover:bg-[#FBFAF7]"
                >
                  <span className="text-[13px] font-semibold text-cardinal">{k + 1}</span>
                  <span className="flex min-w-0 flex-col gap-[3px]">
                    <span className="truncate text-sm leading-[1.4] text-ink group-hover:text-cardinal">{c.t}</span>
                    <span className="truncate text-xs text-[#8A867D]">{whereFrom(c.g, c.s)}</span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <span className="text-[13px] font-semibold text-ink">{h.s.toFixed(2)}</span>
                    <span className="h-[3px] w-14 rounded-sm bg-[#ECE9E2]">
                      <span
                        className="block h-[3px] rounded-sm bg-cardinal"
                        style={{ width: `${Math.round(((h.s - lo) / (hi - lo || 1)) * 100)}%` }}
                      />
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
