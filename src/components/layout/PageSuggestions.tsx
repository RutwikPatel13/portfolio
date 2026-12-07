import Link from 'next/link';

const SUGGESTIONS = [
  { href: '/projects', title: 'Projects', body: 'Apps, APIs and research I have built and shipped.' },
  { href: '/blog', title: 'Field', body: 'Write-ups of what I built and what broke.' },
  { href: '/ai', title: 'Ask my AI', body: 'Questions about my work, answered with sources.' },
  { href: '/#contact', title: 'Contact', body: 'Send a message straight to my inbox.' },
];

/** Where to go next, for the 404 and error pages. */
export function PageSuggestions() {
  return (
    <section className="mt-16 w-full">
      <h2 className="mb-4 text-sm font-medium uppercase tracking-[0.06em] text-taupe">Or try one of these</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SUGGESTIONS.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="group flex flex-col gap-1.5 rounded-2xl border border-line bg-white p-5 transition-colors hover:border-ink"
          >
            <span className="text-lg font-semibold text-ink">{s.title}</span>
            <span className="text-[15px] leading-snug text-taupe">{s.body}</span>
            <span className="mt-2 text-sm font-semibold text-cardinal">Go →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
