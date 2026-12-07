'use client';

import { useState } from 'react';
import { projects } from '@/data/content';
import { ProjectCard } from '@/components/ui/ProjectCard';
import { cn } from '@/lib/utils';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'web development', label: 'Web' },
  { id: 'ios', label: 'iOS' },
  { id: 'data science', label: 'Data science' },
] as const;

type FilterId = (typeof FILTERS)[number]['id'];

/** Every project as a card, filterable by category. */
export default function ProjectsIndex() {
  const [filter, setFilter] = useState<FilterId>('all');
  // The index keeps each card's entrance delay tied to its place in the full list.
  const numbered = projects.map((project, index) => ({ project, index }));
  const shown = filter === 'all' ? numbered : numbered.filter(({ project }) => project.category === filter);

  return (
    <>
      <div role="group" aria-label="Filter projects" className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const count = f.id === 'all' ? projects.length : projects.filter((p) => p.category === f.id).length;
          if (count === 0) return null;
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={active}
              className={cn(
                'inline-flex h-11 items-center gap-2 rounded-[10px] border pl-4 pr-3 text-[15px] font-medium transition-colors',
                active ? 'border-ink bg-ink text-white' : 'border-[#DDD9D0] bg-white text-ink hover:border-ink'
              )}
            >
              {f.label}
              <span className={cn('text-[13px] tabular-nums', active ? 'text-white/70' : 'text-[#8A867D]')}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mb-5 text-sm text-[#8A867D]">Showing {shown.length}</p>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {shown.map(({ project, index }) => (
          <ProjectCard key={project.title} project={project} index={index} />
        ))}
      </div>
    </>
  );
}
