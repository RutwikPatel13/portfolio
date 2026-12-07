'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { PageSuggestions } from '@/components/layout/PageSuggestions';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Page error:', error);
  }, [error]);

  return (
    <main id="main-content" className="flex min-h-screen items-center bg-paper px-4 py-16 sm:px-6">
      <div className="mx-auto w-full max-w-[1320px]">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <p
            aria-hidden="true"
            className="text-[clamp(110px,17vw,220px)] font-bold leading-[0.85] tracking-[-0.06em] text-ink"
          >
            Oops<span className="text-cardinal">.</span>
          </p>
          <div className="flex max-w-[560px] flex-col gap-5">
            <span className="text-sm font-medium uppercase tracking-[0.06em] text-taupe">Error</span>
            <h1 className="text-[clamp(36px,4.4vw,52px)] font-bold leading-[1.05] tracking-[-0.03em] text-ink">
              Something went wrong.
            </h1>
            <p className="text-lg leading-relaxed text-taupe">
              We hit an unexpected error. You can try again or go back to the homepage. If it keeps happening, the Mac
              mini this site runs on may be down.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-12 items-center rounded-[10px] bg-ink px-5 font-semibold text-white transition-colors hover:bg-ink-soft"
              >
                Try again
              </button>
              <Link
                href="/"
                className="inline-flex h-12 items-center rounded-[10px] border border-[#D6D2C8] bg-white px-5 font-semibold text-ink transition-colors hover:border-ink"
              >
                Go home
              </Link>
              <a
                href="https://status.rutwik.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center px-2 font-semibold text-cardinal hover:underline"
              >
                Check status ↗
              </a>
            </div>
            {process.env.NODE_ENV === 'development' && (
              <pre className="mt-2 whitespace-pre-wrap break-all rounded-xl bg-paper-deep p-4 text-xs text-taupe">
                {error.message}
                {error.digest && `\nDigest: ${error.digest}`}
              </pre>
            )}
          </div>
        </div>
        <PageSuggestions />
      </div>
    </main>
  );
}
