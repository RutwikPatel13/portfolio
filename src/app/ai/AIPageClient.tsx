'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ChatInterface from '@/components/chat/ChatInterface';
// TEMPORARILY HIDDEN (2026-10-06): the theme toggle is off while the site uses
// one light palette (see PINNED_THEME in ThemeProvider).
// import ThemeToggle from '@/components/ui/ThemeToggle';
import { useVisualViewport } from '@/hooks';
import { siteConfig } from '@/constants';
import type { PostMeta } from '@/lib/blog';

export default function AIPageClient({ posts }: { posts: PostMeta[] }) {
  const viewport = useVisualViewport();

  return (
    // Sized against the visual viewport rather than `inset-0`, so the composer
    // at the bottom stays above the on-screen keyboard instead of behind it.
    // 100dvh is the fallback before the first measurement and on browsers
    // without the API.
    <div
      className="fixed inset-x-0 top-0 flex bg-background"
      style={{
        height: viewport ? `${viewport.height}px` : '100dvh',
        transform: viewport ? `translateY(${viewport.offsetTop}px)` : undefined,
      }}
    >
      {/* About the assistant, on screens wide enough for it */}
      <aside className="hidden w-[340px] shrink-0 flex-col gap-6 overflow-y-auto border-r border-line bg-paper px-7 pb-8 pt-6 lg:flex">
        <Link href="/" className="flex min-h-11 items-center self-start text-[17px] font-semibold text-ink">
          Rutwik Patel
        </Link>
        <div className="flex flex-col gap-3">
          <h1 className="text-[32px] font-bold leading-[1.08] tracking-[-0.03em] text-ink">Ask about my work.</h1>
          <p className="text-base leading-relaxed text-taupe">
            It answers from my portfolio: roles, projects, papers and blog posts, plus live GitHub activity, and shows
            role and project cards as it goes.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
            <Image src="/myimg/me.jpg" alt="" fill sizes="48px" className="object-cover object-[center_25%]" />
          </span>
          <span className="flex flex-col">
            <span className="text-base font-semibold text-ink">{siteConfig.name.split(' ')[0]}&apos;s AI</span>
            <span className="inline-flex items-center gap-1.5 text-[13px] text-taupe">
              <span className="h-2 w-2 rounded-full bg-live" />
              Answers from this site
            </span>
          </span>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="z-50 h-14 w-full flex-shrink-0 border-b border-border bg-background">
          <div className="mx-auto flex h-full max-w-3xl items-center justify-between px-3 sm:px-4">
            <Link
              href="/"
              aria-label="Back to portfolio"
              className="-ml-2 flex min-h-11 items-center gap-1.5 px-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to portfolio</span>
            </Link>
            <span className="hidden text-base font-semibold text-foreground sm:inline lg:hidden">Ask about my work</span>
            {/* <ThemeToggle /> */}
          </div>
        </header>

        {/* Chat Interface */}
        <ChatInterface posts={posts} />
      </div>
    </div>
  );
}
