import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const LINKS = [
  { name: 'About', href: '/#about', wide: true },
  { name: 'Experience', href: '/#experience', wide: true },
  { name: 'Projects', href: '/projects', wide: false },
  { name: 'Publications', href: '/#publications', wide: true },
  { name: 'Blog', href: '/blog', wide: false },
  { name: 'Contact', href: '/#contact', wide: true },
] as const;

type Section = (typeof LINKS)[number]['name'] | 'Home' | 'Ask my AI';

/**
 * The top bar on pages other than home. The home header scrolls to sections
 * on the same page, so these are plain links instead. On a phone only the
 * pages that are not home sections stay, so the row never wraps.
 *
 * It is the same floating glass pill as the home header (see Header.tsx):
 * at the bottom of the screen on a phone or tablet, pinned to the top on
 * desktop with a 76px spacer so the page starts where it did when the bar was
 * in the flow.
 */
export default function PageBar({ current }: { current?: Section }) {
  return (
    <>
      <div className="hidden h-[76px] lg:block" aria-hidden="true" />
      <header className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(16px,env(safe-area-inset-bottom))] sm:px-4 lg:bottom-auto lg:top-0 lg:pb-0 lg:pt-5">
        <div className="pointer-events-auto relative mx-auto w-fit max-w-full rounded-full border border-white/80 bg-gradient-to-b from-white/55 to-white/25 px-2 shadow-[inset_0_1px_0_rgba(255,255,255,1),inset_0_-1px_0_rgba(255,255,255,0.35),0_14px_44px_rgba(22,22,22,0.15),0_2px_6px_rgba(22,22,22,0.05)] ring-1 ring-ink/[0.06] backdrop-blur-2xl backdrop-saturate-[1.8]">
          {/* The diagonal sheen that makes it read as glass on a light page. */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full" aria-hidden="true">
            <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.7)_0%,rgba(255,255,255,0.15)_30%,rgba(255,255,255,0)_55%,rgba(255,255,255,0.25)_100%)]" />
          </div>

          {/* TEMPORARILY HIDDEN (2026-12-06): the name came off the bar to match
              the home header's glass design.
          <Link href="/" aria-label="Home" className="-ml-2 flex min-h-11 items-center px-2 text-[16px] font-semibold tracking-[-0.01em] text-ink hover:opacity-70">
            Rutwik Patel
          </Link> */}
          <nav aria-label="Site" className="relative flex h-14 items-center gap-0.5">
            {LINKS.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                aria-current={current === link.name ? 'page' : undefined}
                className={cn(
                  'h-10 items-center rounded-full px-3.5 text-[15px] transition-colors',
                  link.wide ? 'hidden lg:flex' : 'flex',
                  current === link.name ? 'bg-white/70 font-medium text-cardinal' : 'text-ink hover:bg-white/70'
                )}
              >
                {link.name}
              </Link>
            ))}
            <span className="mx-2 h-6 w-px bg-ink/10" aria-hidden="true" />
            <Link
              href="/ai"
              aria-current={current === 'Ask my AI' ? 'page' : undefined}
              className="flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-ink-soft"
            >
              Ask my AI
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
