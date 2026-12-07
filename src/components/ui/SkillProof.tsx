'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Briefcase, FolderGit2, GraduationCap } from 'lucide-react';
import { BentoCard, BentoCardHeader, BentoCardTitle, BentoCardDescription, BentoCardContent } from '@/components/ui/BentoGrid';
import { skillCategories } from '@/data/content';
import { proofFor, type Proof } from '@/lib/skill-proof';
import { cn } from '@/lib/utils';

interface Entry {
  name: string;
  category: string;
  zone: string;
  proof: Proof[];
}

// Content is static, so the proof is worked out once rather than per render.
const entries: Entry[] = skillCategories.flatMap((category, i) =>
  category.skills.map((skill) => ({
    name: skill.name,
    category: category.title,
    zone: String.fromCharCode(65 + i),
    proof: proofFor(skill),
  }))
);

// TEMPORARILY HIDDEN (2026-12-06): the UI lists the skills only, not where
// each was used (the chip counts and the "Where I used it" panel). The proof
// data and the chat's knowledge are unchanged. Set this back to true to restore.
const SHOW_WHERE_USED = false;

// Open on the best-evidenced skill so the panel is never empty on arrival.
const mostProven = entries.reduce((best, entry) => (entry.proof.length > best.proof.length ? entry : best));

export default function SkillProof() {
  const [selectedName, setSelectedName] = useState(mostProven.name);
  const selected = useMemo(
    () => entries.find((entry) => entry.name === selectedName) ?? mostProven,
    [selectedName]
  );

  return (
    <BentoCard colSpan={3}>
      <BentoCardHeader>
        <p className="mb-2 text-sm font-medium uppercase tracking-[0.06em] text-taupe">Skills</p>
        <BentoCardTitle className="text-3xl font-bold tracking-[-0.02em] text-ink">Toolkit</BentoCardTitle>
        <BentoCardDescription className="mt-1 text-taupe">
          {SHOW_WHERE_USED
            ? 'Pick a skill to see where I\'ve used it. The number is how many roles and projects on this site use it.'
            : 'The languages, frameworks and tools I work with.'}
        </BentoCardDescription>
      </BentoCardHeader>
      <BentoCardContent>
        <div
          className={cn(
            'grid grid-cols-1 gap-7',
            SHOW_WHERE_USED && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]'
          )}
        >
          <div className={cn('grid grid-cols-1 gap-3.5 sm:grid-cols-2', !SHOW_WHERE_USED && 'lg:grid-cols-3')}>
            {skillCategories.map((category) => {
              const zoneEntries = entries.filter((entry) => entry.category === category.title);
              return (
                <div key={category.title} className="overflow-hidden rounded-[14px] border border-line">
                  <div className="flex items-center justify-between border-b border-line bg-[#FBFAF7] px-4 py-2.5 text-ink">
                    <h4 className="text-[15px] font-semibold">{category.title}</h4>
                    <span className="text-xs text-[#8A867D]">{zoneEntries.length}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 p-3.5">
                    {zoneEntries.map((entry) => (
                      <SkillChip
                        key={entry.name}
                        entry={entry}
                        active={entry.name === selected.name}
                        onSelect={() => setSelectedName(entry.name)}
                      />
                    ))}
                  </div>
                  {/* On a phone the panel opens right under the chip that was
                      tapped; a side panel would be a screen away. */}
                  {SHOW_WHERE_USED && selected.category === category.title && (
                    <div className="p-3.5 pt-0 lg:hidden">
                      <ProofPanel entry={selected} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {SHOW_WHERE_USED && (
            <div className="hidden lg:block">
              <ProofPanel entry={selected} />
            </div>
          )}
        </div>
      </BentoCardContent>
    </BentoCard>
  );
}

function SkillChip({ entry, active, onSelect }: { entry: Entry; active: boolean; onSelect: () => void }) {
  const count = entry.proof.length;

  // Nothing on the site backs this one up, so there is nothing to open.
  if (count === 0) {
    return (
      <span data-unbacked={entry.name} className="rounded-[10px] border border-line px-3 py-2 text-sm text-taupe">
        {entry.name}
      </span>
    );
  }

  // Skills only: a plain label, with nothing to open and no count.
  if (!SHOW_WHERE_USED) {
    return (
      <span
        data-skill={entry.name}
        className="inline-flex min-h-11 items-center rounded-[10px] border border-[#DDD9D0] bg-white px-3.5 text-[15px] font-medium text-ink"
      >
        {entry.name}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      data-skill={entry.name}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-[10px] border pl-3.5 pr-2 text-[15px] font-medium transition-colors duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cardinal focus-visible:ring-offset-2',
        active ? 'border-ink bg-ink text-white' : 'border-[#DDD9D0] bg-white text-ink hover:border-ink'
      )}
    >
      {entry.name}
      <span
        className={cn(
          'flex h-[26px] min-w-[26px] items-center justify-center rounded-md px-1.5 text-xs font-semibold tabular-nums',
          active ? 'bg-cardinal text-white' : 'bg-paper-deep text-ink'
        )}
      >
        {count}
      </span>
    </button>
  );
}

function ProofPanel({ entry }: { entry: Entry }) {
  const count = entry.proof.length;

  return (
    <div aria-live="polite" className="flex flex-col gap-4 rounded-[14px] border border-line bg-[#FBFAF7] p-5 text-ink">
      <span className="text-xs font-semibold uppercase tracking-[0.06em] text-taupe">Where I used it</span>
      <AnimatePresence mode="wait">
        <motion.div
          key={entry.name}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <p className="text-sm text-[#8A867D]">{entry.category}</p>
            <h4 className="text-[32px] font-bold leading-none tracking-[-0.03em]">{entry.name}</h4>
            <p className="text-sm text-taupe">
              Used in {count} {count === 1 ? 'role or project' : 'roles and projects'}
            </p>
          </div>

          <ul className="flex flex-col gap-1">
            {entry.proof.map((proof, i) => (
              <motion.li
                key={`${proof.kind}:${proof.title}`}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: 0.05 + i * 0.05 }}
              >
                <ProofLink proof={proof} />
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function ProofLink({ proof }: { proof: Proof }) {
  // A thumbnail that fails to load falls back to the icon tile, not a broken image.
  const [imageFailed, setImageFailed] = useState(false);
  const Arrow = proof.external ? ArrowUpRight : ArrowRight;
  const KindIcon = { role: Briefcase, education: GraduationCap, project: FolderGit2 }[proof.kind];
  const body = (
    <>
      <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-md border border-line bg-paper-deep">
        {proof.image && !imageFailed ? (
          <Image
            src={proof.image}
            alt=""
            fill
            sizes="64px"
            className="object-cover"
            unoptimized={proof.image.endsWith('.svg')}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-taupe">
            <KindIcon className="h-5 w-5" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink group-hover:text-cardinal">{proof.title}</p>
        <p className="line-clamp-2 text-xs text-taupe">{proof.subtitle}</p>
      </div>
      <Arrow className="h-4 w-4 shrink-0 text-[#8A867D] transition-transform group-hover:translate-x-0.5" />
    </>
  );

  const className =
    'group flex items-center gap-3 rounded-[10px] border border-transparent p-2 transition-colors hover:border-line hover:bg-white';

  if (proof.external) {
    return (
      <a href={proof.href} target="_blank" rel="noopener noreferrer" className={className}>
        {body}
      </a>
    );
  }
  return (
    <Link href={proof.href} className={className}>
      {body}
    </Link>
  );
}
