'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useScroll, useTransform } from 'motion/react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Menu, X, Download, MessageCircle, Search } from 'lucide-react';
// TEMPORARILY HIDDEN (2026-10-06): the theme toggle is off while the site uses
// the ID badge design (see PINNED_THEME in ThemeProvider). Restore the import
// and the two <ThemeToggle /> spots below.
// import ThemeToggle from '@/components/ui/ThemeToggle';
import { VisitorStats } from '@/components/ui/VisitorStats';
import { navItems, externalLinks } from '@/constants';
import { useScrollToSection, useScrolled } from '@/hooks';
import { useCommandPalette } from '@/providers/CommandPaletteProvider';
import { useSmoothScrollControls } from '@/providers/SmoothScrollProvider';
import { track } from '@/lib/analytics-client';

/** The post the "Live from my Mac mini" link opens. */
const MAC_MINI_POST = '/blog/leaving-vercel-for-my-own-mac-mini';

/** The "New" tag on a nav item. */
function NavBadge({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-[#FFF1E8] px-2 py-1 text-[11px] font-semibold leading-none text-cardinal">
      {label}
    </span>
  );
}

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isScrolled = useScrolled(50);
  const scrollToSection = useScrollToSection();
  const { toggle: togglePalette } = useCommandPalette();
  const { stop: stopScroll, start: startScroll } = useSmoothScrollControls();
  const router = useRouter();
  const { scrollYProgress } = useScroll();

  // Transform scroll progress to width percentage
  const progressWidth = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  // The menu is a panel over the page, not a layer the page slides behind:
  // without this, a drag anywhere outside it scrolls the content underneath and
  // leaves the menu floating over whatever ended up there. Both halves are
  // needed — pausing Lenis alone leaves native scrolling on the routes where it
  // is not running, and hidden overflow alone does not stop Lenis, which
  // scrolls from script and so is not subject to it.
  useEffect(() => {
    if (!isMenuOpen) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    stopScroll();
    return () => {
      root.style.overflow = previous;
      startScroll();
    };
  }, [isMenuOpen, stopScroll, startScroll]);

  const handleNavClick = (href: string) => {
    setIsMenuOpen(false);
    if (href.startsWith('/')) {
      router.push(href);
    } else {
      scrollToSection(href);
    }
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(16px,env(safe-area-inset-bottom))] sm:px-4 lg:bottom-auto lg:top-0 lg:pb-0 lg:pt-5">
      {/* A floating glass pill, only as wide as what is in it and centered.
          On a phone or tablet it sits at the bottom of the screen, in thumb
          reach, clear of the iPhone home bar. On desktop it is at the top:
          20px of gap plus the 56px pill keeps the 76px the hero offsets by. */}
      <nav
        className={cn(
          'pointer-events-auto relative mx-auto w-fit max-w-full rounded-full border border-white/80 bg-gradient-to-b from-white/55 to-white/25 px-2 ring-1 ring-ink/[0.06] backdrop-blur-2xl backdrop-saturate-[1.8] transition-shadow duration-300',
          isScrolled || isMenuOpen
            ? 'shadow-[inset_0_1px_0_rgba(255,255,255,1),inset_0_-1px_0_rgba(255,255,255,0.35),0_18px_50px_rgba(22,22,22,0.18),0_2px_8px_rgba(22,22,22,0.06)]'
            : 'shadow-[inset_0_1px_0_rgba(255,255,255,1),inset_0_-1px_0_rgba(255,255,255,0.35),0_10px_36px_rgba(22,22,22,0.12),0_2px_6px_rgba(22,22,22,0.05)]'
        )}
      >
        {/* Sheen and progress bar, clipped to the bar's rounded corners. The
            diagonal highlight is what makes it read as glass on a light page,
            where there is little color behind it for the blur to show. */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full" aria-hidden="true">
          <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.7)_0%,rgba(255,255,255,0.15)_30%,rgba(255,255,255,0)_55%,rgba(255,255,255,0.25)_100%)]" />
          <motion.div className="absolute bottom-0 left-0 h-[2px] bg-cardinal" style={{ width: progressWidth }} />
        </div>

        <div className="relative flex h-14 items-center gap-1">
          {/* TEMPORARILY HIDDEN (2026-12-06): the name came off the header for
              the glass design.
          <Link
            href="/"
            className="-ml-2 flex min-h-11 items-center px-2 text-[16px] font-semibold tracking-[-0.01em] text-ink transition-opacity hover:opacity-70"
            aria-label="Home"
          >
            Rutwik Patel
          </Link> */}

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-0.5">
            {navItems.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNavClick(item.href)}
                className="flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[15px] text-ink transition-colors hover:bg-white/70"
              >
                {item.name}
                {item.badge && <NavBadge label={item.badge} />}
              </button>
            ))}
            <Link
              href={MAC_MINI_POST}
              className="hidden xl:inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[15px] text-taupe transition-colors hover:bg-white/70 hover:text-ink"
            >
              <span className="h-[7px] w-[7px] rounded-full bg-live" aria-hidden="true" />
              Live from my Mac mini
            </Link>
          </div>

          {/* Desktop CTA Buttons. Search and Resume only fit beside the nav
              from xl up; below that they are in the menu and the palette. */}
          <span className="mx-2 hidden h-6 w-px bg-ink/10 lg:block" aria-hidden="true" />
          <div className="hidden lg:flex items-center gap-2">
            <button
              onClick={togglePalette}
              className="hidden 2xl:flex h-10 items-center gap-1.5 rounded-full border border-ink/10 bg-white/50 px-3.5 text-xs text-taupe transition-colors hover:border-ink hover:text-ink"
              aria-label="Open command palette"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Search</span>
              <kbd className="rounded bg-paper-deep px-1 py-0.5 font-mono text-[10px]">⌘K</kbd>
            </button>
            <span className="hidden 2xl:inline-flex">
              <VisitorStats variant="minimal" />
            </span>
            {/* <ThemeToggle /> */}
            <Link
              href={externalLinks.aiChat}
              className="flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-ink-soft"
            >
              Ask my AI
              <MessageCircle className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden flex h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold text-ink transition-colors hover:bg-white/70"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            Menu
          </button>
          <Link
            href={externalLinks.aiChat}
            className="lg:hidden flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-ink-soft"
          >
            Ask my AI
            <MessageCircle className="h-4 w-4" />
          </Link>
        </div>
      </nav>

      {/* Mobile Menu. A sibling of the bar, not a child: a blurred element
          inside another blurred one only blurs its parent, not the page. It
          opens upward from the bottom bar and scrolls on a short screen. The
          scrolling is on the inner box: Chrome paints the links blank when the
          blur and the scroll are on the same element. */}
      {isMenuOpen && (
        <motion.div
          id="mobile-menu"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className="lg:hidden pointer-events-auto absolute bottom-full inset-x-3 mx-auto mb-2 max-w-md rounded-3xl border border-white/80 bg-gradient-to-b from-white/75 to-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_20px_56px_rgba(22,22,22,0.2),0_2px_8px_rgba(22,22,22,0.06)] ring-1 ring-ink/[0.06] backdrop-blur-2xl backdrop-saturate-[1.8]"
        >
          <div className="flex max-h-[calc(100svh-120px)] flex-col gap-1 overflow-y-auto overscroll-contain rounded-3xl p-4">
            {navItems.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNavClick(item.href)}
                className="flex items-center gap-2 rounded-[10px] px-4 py-3 text-left text-lg font-semibold text-ink transition-colors hover:bg-paper-deep"
              >
                {item.name}
                {item.badge && <NavBadge label={item.badge} />}
              </button>
            ))}
            <Link
              href={MAC_MINI_POST}
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-2 rounded-[10px] px-4 py-3 text-taupe transition-colors hover:bg-paper-deep hover:text-ink"
            >
              <span className="h-[7px] w-[7px] rounded-full bg-live" aria-hidden="true" />
              Live from my Mac mini
            </Link>
            {/* The palette's only other trigger is the desktop Search button
                and Cmd-K, so without this it is unreachable on a phone. */}
            <button
              onClick={() => {
                setIsMenuOpen(false);
                togglePalette();
              }}
              className="flex items-center gap-2 rounded-[10px] px-4 py-3 text-left text-taupe transition-colors hover:bg-paper-deep hover:text-ink"
            >
              <Search className="h-4 w-4" />
              Search
            </button>
            {/* TEMPORARILY HIDDEN (2026-10-06): theme row, see the import above.
            <div className="flex items-center justify-between mt-4 px-4 pt-4 border-t border-border">
              <span className="text-sm text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div> */}
            {/* Ask my AI is not repeated here: it sits in the pill above. */}
            <div className="mt-3 flex gap-2 border-t border-line px-1 pt-4">
              <a
                href={externalLinks.resume}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  track('resume_download', 'mobile_menu');
                  setIsMenuOpen(false);
                }}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-[10px] border border-line bg-white px-4 text-sm font-semibold text-ink"
              >
                <Download className="h-4 w-4" />
                Resume
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </header>
  );
}
