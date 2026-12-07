'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Download } from 'lucide-react';
import { BentoGrid } from '@/components/ui/BentoGrid';
import GitHubActivity from '@/components/ui/GitHubActivity';
import SkillProof from '@/components/ui/SkillProof';
import { education, publications } from '@/data/content';
import { externalLinks, siteConfig, socialLinks } from '@/constants';
import { track } from '@/lib/analytics-client';

// "August 2023 - May 2025" -> "2023 to 2025"
const yearsOf = (period: string) => period.match(/\d{4}/g)?.join(' to ') ?? period;
const [masters, bachelors] = education;
const ieeePapers = publications.filter((p) => p.publisher === 'IEEE').length;

const facts = [
  { title: 'MS Computer Science', detail: `USC, ${yearsOf(masters.period)}` },
  { title: 'B.Tech, IT', detail: bachelors.school.split(',')[0] },
  { title: `${publications.length} publications`, detail: `${ieeePapers} in IEEE` },
];

export default function About() {
  return (
    <section id="about" className="scroll-mt-20 bg-paper px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-[1320px]">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] lg:gap-[72px]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative h-[440px] overflow-hidden rounded-[18px] bg-paper-deep sm:h-[600px]"
          >
            <Image
              src="/myimg/me.jpg"
              alt={`${siteConfig.name} at his USC graduation`}
              fill
              sizes="(min-width: 1024px) 480px, 100vw"
              className="object-cover object-[50%_20%]"
            />
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 text-sm font-medium text-ink">
              <span className="h-[7px] w-[7px] rounded-full bg-live" aria-hidden="true" />
              {siteConfig.author.location}
            </span>
          </motion.div>

          <div className="flex min-w-0 flex-col gap-6 lg:pt-2">
            <span className="text-sm font-medium uppercase tracking-[0.06em] text-taupe">
              <span className="mr-3 text-[#8A867D]">01</span>About
            </span>
            <h2 className="text-[clamp(32px,4vw,44px)] font-bold leading-[1.08] tracking-[-0.03em] text-ink">
              I work across backend, cloud infrastructure and applied AI.
            </h2>
            <p className="text-lg leading-relaxed text-[#3D3B37]">
              I&apos;ve shipped React features used by 60+ enterprise organizations at Sigma Computing, launched the
              events platform behind 130+ events at World Salon, and built RAG search over sustainability disclosures
              at USC Marshall.
            </p>
            <dl className="my-2 grid grid-cols-1 gap-px overflow-hidden rounded-[14px] border border-line bg-line sm:grid-cols-3">
              {facts.map((fact) => (
                <div key={fact.title} className="bg-white p-[18px]">
                  <dt className="text-[15px] font-semibold text-ink">{fact.title}</dt>
                  <dd className="mt-1 text-sm text-[#8A867D]">{fact.detail}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={externalLinks.resume}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('resume_download', 'about')}
                className="inline-flex h-[46px] items-center gap-2 rounded-[10px] bg-ink px-5 text-[15px] font-semibold text-white transition-colors hover:bg-ink-soft"
              >
                Download resume
                <Download className="h-4 w-4" />
              </a>
              <a
                href={socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('outbound_click', 'LinkedIn')}
                className="inline-flex h-[46px] items-center rounded-[10px] border border-[#D6D2C9] bg-white px-5 text-[15px] font-semibold text-ink transition-colors hover:border-ink"
              >
                LinkedIn
              </a>
              <a
                href={socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('outbound_click', 'GitHub')}
                className="inline-flex h-[46px] items-center rounded-[10px] border border-[#D6D2C9] bg-white px-5 text-[15px] font-semibold text-ink transition-colors hover:border-ink"
              >
                GitHub
              </a>
            </div>
            <p className="text-sm text-[#8A867D]">
              Everything here is also what my AI assistant answers from.{' '}
              <Link href="/ai" className="font-semibold text-cardinal hover:underline">
                Ask it →
              </Link>
            </p>
          </div>
        </div>

        {/* Skills, with where each was used, and live GitHub activity */}
        <BentoGrid className="mt-16 gap-6">
          <SkillProof />
          <GitHubActivity />
        </BentoGrid>
      </div>
    </section>
  );
}
