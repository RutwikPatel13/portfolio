'use client';

import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  title: string;
  /** Set after the title, e.g. "Things I have" + "built." */
  accent?: string;
  /** Small label above the title, e.g. "03 Projects". */
  eyebrow?: string;
  subtitle?: ReactNode;
  className?: string;
  align?: 'left' | 'center';
  /** "ink" for headers on the black sections. */
  tone?: 'paper' | 'ink';
  /** Heading level. Pages use h1, sections h2. */
  as?: 'h1' | 'h2';
}

export function SectionHeader({
  title,
  accent,
  eyebrow,
  subtitle,
  className,
  align = 'left',
  tone = 'paper',
  as: Heading = 'h2',
}: SectionHeaderProps) {
  const onInk = tone === 'ink';
  // "03 Projects": the number is set fainter than the label.
  const [, num, label] = eyebrow?.match(/^(\d+)\s+(.*)$/) ?? [null, null, eyebrow];

  return (
    <motion.div
      // A page title (h1) is there on arrival, so it skips the fade-in: the
      // fade starts at opacity 0 in the server HTML, leaving the title hidden
      // until scripts run.
      initial={Heading === 'h1' ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={cn(
        'mb-12 flex flex-wrap items-end gap-6',
        align === 'center' ? 'flex-col items-center text-center' : 'justify-between',
        className
      )}
    >
      <div className="flex max-w-[820px] flex-col gap-4">
        {eyebrow && (
          <span
            className={cn(
              'text-sm font-medium uppercase tracking-[0.06em]',
              onInk ? 'text-[#CFC9BD]' : 'text-taupe'
            )}
          >
            {num && <span className={cn('mr-3', onInk ? 'text-[#8A867D]' : 'text-[#8A867D]')}>{num}</span>}
            {label}
          </span>
        )}
        <Heading
          className={cn(
            'font-bold tracking-[-0.03em]',
            Heading === 'h1' ? 'text-[clamp(40px,5vw,60px)] leading-[1.02]' : 'text-[clamp(32px,4vw,44px)] leading-[1.08]',
            onInk ? 'text-paper' : 'text-ink'
          )}
        >
          {title}
          {accent && ` ${accent}`}
        </Heading>
      </div>
      {subtitle && (
        <p className={cn('max-w-[520px] text-lg leading-relaxed', onInk ? 'text-[#CFC9BD]' : 'text-[#3D3B37]')}>
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

export default SectionHeader;
