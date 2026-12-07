'use client';

import { ExternalLink } from 'lucide-react';
import { experience, education } from '@/data/content';
import { SectionHeader } from '@/components/ui/SectionHeader';

// Content periods are written "Jan 2026 - May 2026"; site copy uses no dashes.
const period = (p: string) => p.replace(/\s+-\s+/, ' to ');

export default function Experience() {
  return (
    <section id="experience" className="bg-paper px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-[1320px]">
        <SectionHeader eyebrow="02 Experience" title="Where I have worked." />

        <ol>
          {experience.map((role) => {
            const [org, ...place] = role.company.split(', ');
            return (
              <li
                key={`${role.company}-${role.period}`}
                className="grid gap-3 border-t border-line py-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10"
              >
                <div className="flex flex-col gap-1.5">
                  <span className="text-sm font-semibold text-ink">{period(role.period)}</span>
                  {place.length > 0 && <span className="text-sm text-[#8A867D]">{place.join(', ')}</span>}
                </div>
                <div className="flex max-w-[820px] flex-col gap-3.5">
                  <div>
                    <h3 className="text-[22px] font-semibold tracking-[-0.01em] text-ink">{role.title}</h3>
                    <p className="mt-1 text-base text-taupe">{org}</p>
                  </div>
                  <ul className="list-disc space-y-1.5 pl-[18px] text-base leading-relaxed text-ink-soft marker:text-[#B5B0A6]">
                    {role.description.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  {role.stack && role.stack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {role.stack.map((tech) => (
                        <span key={tech} className="rounded-md bg-paper-deep px-2.5 py-1 text-[13px] text-ink-soft">
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                  {role.highlights && role.highlights.length > 0 && (
                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                      {role.highlights.map((link) => (
                        <a
                          key={link.link}
                          href={link.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-cardinal hover:underline"
                        >
                          {link.text}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <h3 className="mt-16 text-sm font-medium uppercase tracking-[0.06em] text-taupe">Education</h3>
        <ul className="mt-4">
          {education.map((school) => {
            const [degree, gpa] = school.degree.split('|').map((part) => part.trim());
            return (
              <li
                key={school.school}
                className="grid gap-2 border-t border-line py-6 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10"
              >
                <span className="text-sm font-semibold text-ink">{period(school.period)}</span>
                <div>
                  <p className="text-lg font-semibold text-ink">{degree}</p>
                  <p className="mt-1 text-base text-taupe">
                    {school.school}
                    {gpa && <span className="text-[#8A867D]"> · {gpa}</span>}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
