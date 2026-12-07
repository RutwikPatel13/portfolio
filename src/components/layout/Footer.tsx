'use client';

import { useCurrentYear } from '@/hooks/useCurrentYear';

const links = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/rutwikpatel13' },
  { label: 'GitHub', href: 'https://github.com/RutwikPatel13' },
  { label: 'Email', href: 'mailto:me.rutwik@gmail.com' },
];

export default function Footer() {
  // Read after mount: the footer is prerendered, so a render-time year would
  // be the build year and mismatch on hydration once the year turns.
  const currentYear = useCurrentYear();

  return (
    <footer className="mx-auto max-w-[1368px] px-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pb-28 pt-7 lg:pb-9 text-sm text-taupe">
        <span>© {currentYear && `${currentYear} `}Rutwik Patel</span>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.href.startsWith('http') ? '_blank' : undefined}
              rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="flex min-h-11 items-center transition-colors hover:text-ink"
            >
              {link.label}
            </a>
          ))}
          <a
            href="https://status.rutwik.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center gap-2 transition-colors hover:text-ink"
          >
            <span className="h-[7px] w-[7px] rounded-full bg-live" aria-hidden="true" />
            Served from a Mac mini at home · status
          </a>
        </div>
      </div>
    </footer>
  );
}
