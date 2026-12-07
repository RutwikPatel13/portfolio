import Link from 'next/link';
import { PageSuggestions } from '@/components/layout/PageSuggestions';

export default function NotFound() {
  return (
    <main id="main-content" className="flex min-h-screen items-center bg-paper px-4 py-16 sm:px-6">
      <div className="mx-auto w-full max-w-[1320px]">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <p
            aria-hidden="true"
            className="text-[clamp(120px,20vw,260px)] font-bold leading-[0.85] tracking-[-0.06em] text-ink"
          >
            404<span className="text-cardinal">.</span>
          </p>
          <div className="flex max-w-[560px] flex-col gap-5">
            <span className="text-sm font-medium uppercase tracking-[0.06em] text-taupe">404 · Page not found</span>
            <h1 className="text-[clamp(36px,4.4vw,52px)] font-bold leading-[1.05] tracking-[-0.03em] text-ink">
              This page isn&apos;t here.
            </h1>
            <p className="text-lg leading-relaxed text-taupe">
              The page you&apos;re looking for doesn&apos;t exist or has been moved. Everything else on the site still
              works.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/"
                className="inline-flex h-12 items-center rounded-[10px] bg-ink px-5 font-semibold text-white transition-colors hover:bg-ink-soft"
              >
                Back to home
              </Link>
              <Link
                href="/ai"
                className="inline-flex h-12 items-center rounded-[10px] border border-[#D6D2C8] bg-white px-5 font-semibold text-ink transition-colors hover:border-ink"
              >
                Ask my AI
              </Link>
            </div>
          </div>
        </div>
        <PageSuggestions />
      </div>
    </main>
  );
}
