'use client';

import Link from 'next/link';
import { projects } from '@/data/content';
import { SectionHeader, ProjectCard } from '@/components/ui';
import type { Project } from '@/types';

// The three the home page leads with: TalkToData, then the App Store app and
// the Chrome extension. The full list is on /projects.
const PICKS = ['talk-to-data', 'restore-wellness', 'PR Lens'];
const pick = (key: string) => projects.find((p) => p.slug === key || p.title.startsWith(key));
const shown = PICKS.map(pick).filter((p): p is Project => !!p);
const [featured, ...rest] = shown.length === 3 ? shown : projects.slice(0, 3);

export default function Projects() {
  return (
    <section id="projects" className="bg-paper px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-[1320px]">
        <div className="flex flex-wrap items-end justify-between gap-x-6">
          <SectionHeader eyebrow="03 Projects" title="Things I have built and shipped." />
          <Link
            href="/projects"
            className="mb-12 inline-flex h-11 items-center rounded-[10px] border border-[#D6D2C8] bg-white px-5 text-[15px] font-semibold text-ink transition-colors hover:border-ink"
          >
            All {projects.length} projects →
          </Link>
        </div>

        <ProjectCard project={featured} featured />
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {rest.map((project, index) => (
            <ProjectCard key={project.title} project={project} index={index + 1} />
          ))}
        </div>
      </div>
    </section>
  );
}
