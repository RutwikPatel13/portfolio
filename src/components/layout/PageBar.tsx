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
 */
export default function PageBar({ current }: { current?: Section }) {
  return (
    <header className="mx-auto flex h-[76px] max-w-[1368px] items-center justify-between gap-4 px-4 sm:px-6">
      <Link href="/" aria-label="Home" className="-ml-2 flex min-h-11 items-center px-2 text-[16px] font-semibold tracking-[-0.01em] text-ink hover:opacity-70">
        Rutwik Patel
      </Link>
      <nav aria-label="Site" className="flex items-center gap-4 sm:gap-7">
        {LINKS.map((link) => (
          <Link
            key={link.name}
            href={link.href}
            aria-current={current === link.name ? 'page' : undefined}
            className={cn(
              'min-h-11 items-center text-[15px] transition-colors',
              link.wide ? 'hidden lg:flex' : 'flex',
              current === link.name ? 'font-medium text-cardinal' : 'text-ink hover:text-taupe'
            )}
          >
            {link.name}
          </Link>
        ))}
        <Link
          href="/ai"
          aria-current={current === 'Ask my AI' ? 'page' : undefined}
          className="flex h-11 items-center gap-2 rounded-[10px] bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-ink-soft"
        >
          <span className="hidden sm:inline">Ask my AI</span>
          <span className="sm:hidden">Ask</span>
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
        </Link>
      </nav>
    </header>
  );
}
