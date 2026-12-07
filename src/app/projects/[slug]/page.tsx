import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { projects } from '@/data/content';
import PageBar from '@/components/layout/PageBar';
import Footer from '@/components/layout/Footer';
import { CaseStudyVideo } from './CaseStudyVideo';

interface Props {
  params: { slug: string };
}

function getProject(slug: string) {
  return projects.find((p) => p.slug === slug && p.caseStudy);
}

function getHeroImage(project: NonNullable<ReturnType<typeof getProject>>): string {
  if (project.hasLiveDemo && project.link) {
    const params = new URLSearchParams({
      url: project.link,
      screenshot: 'true',
      meta: 'false',
      embed: 'screenshot.url',
      waitForTimeout: '3000',
    });
    return `https://api.microlink.io/?${params.toString()}`;
  }
  return project.image;
}

export function generateStaticParams() {
  return projects
    .filter((p) => p.caseStudy && p.slug)
    .map((p) => ({ slug: p.slug as string }));
}

export function generateMetadata({ params }: Props): Metadata {
  const project = getProject(params.slug);
  if (!project) return {};
  return {
    title: `${project.title} | Case Study | Rutwik Patel`,
    description: project.challenge,
    openGraph: {
      title: `${project.title} | Case Study`,
      description: project.challenge,
      images: [{ url: `https://rutwik.dev${project.image}` }],
    },
  };
}

const CATEGORY_LABELS: Record<string, string> = {
  'data science': 'Data science',
  'web development': 'Web',
  ios: 'iOS',
  systems: 'Systems',
};

// Where the project lives, from its link.
function liveLabel(link?: string): string {
  if (link?.includes('apps.apple.com')) return 'Live on the App Store';
  if (link?.includes('chromewebstore.google.com')) return 'Live on the Chrome Web Store';
  return 'Live';
}

export default function ProjectCaseStudy({ params }: Props) {
  const project = getProject(params.slug);
  if (!project) notFound();

  // Titles carry a subtitle after a colon: "TalkToData: Natural Language SQL".
  const [name, ...rest] = project.title.split(':');
  const subtitle = rest.join(':').trim();
  const caseStudies = projects.filter((p) => p.caseStudy && p.slug);
  const next = caseStudies[(caseStudies.indexOf(project) + 1) % caseStudies.length];
  const isLive = project.hasLiveDemo || project.isLive;

  const liveBadge = isLive && (
    <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-live">
      <span className="h-2 w-2 rounded-full bg-live" />
      Live
    </div>
  );

  // The case study fields, in reading order.
  const steps = [
    { title: 'The challenge', body: project.challenge },
    { title: 'What I built', body: project.solution },
    { title: 'Architecture', body: project.architecture },
  ].filter((s): s is { title: string; body: string } => !!s.body);

  const facts = [
    { label: 'Type', value: CATEGORY_LABELS[project.category] ?? project.category },
    { label: 'Stack', value: project.tech.slice(0, 4).join(', ') },
    { label: 'Status', value: isLive ? liveLabel(project.link) : 'Built' },
  ];

  return (
    <>
      <PageBar current="Projects" />
      <main id="main-content" className="min-h-screen bg-paper px-4 pb-24 pt-10 sm:px-6">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-14">
          {/* Title, facts and links */}
          <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="flex min-w-0 flex-col gap-4">
              <Link href="/projects" className="self-start text-[15px] font-medium text-taupe hover:text-ink">
                ← All projects
              </Link>
              {isLive && (
                <span className="inline-flex items-center gap-2 text-sm font-medium text-live">
                  <span className="h-2 w-2 rounded-full bg-live" />
                  {liveLabel(project.link)}
                </span>
              )}
              {/* break-words: one-word names like "RoomReserve" are wider than a 320px phone. */}
              <h1 className="break-words text-[clamp(40px,6vw,72px)] font-bold leading-[1.02] tracking-[-0.035em] text-ink">
                {name}
              </h1>
              {subtitle && <p className="text-[clamp(20px,2vw,24px)] text-taupe">{subtitle}</p>}
              <p className="max-w-[720px] text-lg leading-relaxed text-ink-soft">{project.description}</p>
              <div className="mt-2 flex flex-wrap gap-2.5">
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-[10px] bg-ink px-5 font-semibold text-white transition-colors hover:bg-ink-soft"
                  >
                    View live project
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                <Link
                  href={`/ai?q=${encodeURIComponent(`Tell me about ${name}`)}`}
                  className="inline-flex h-12 items-center rounded-[10px] border border-[#D6D2C8] bg-white px-5 font-semibold text-ink transition-colors hover:border-ink"
                >
                  Ask my AI about it
                </Link>
              </div>
            </div>

            <dl className="rounded-2xl border border-line bg-white px-6 py-2">
              {facts.map((fact, i) => (
                <div key={fact.label} className={i > 0 ? 'border-t border-line py-4' : 'py-4'}>
                  <dt className="text-[13px] font-medium uppercase tracking-[0.06em] text-[#8A867D]">{fact.label}</dt>
                  <dd className="mt-1 text-base font-medium text-ink">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* The video, or the screenshot */}
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-paper-deep">
            {project.video ? (
              <CaseStudyVideo
                video={project.video}
                alt={project.imageAlt || project.title}
                trackingId={project.slug || project.title}
                badge={liveBadge}
              />
            ) : (
              <>
                <Image
                  src={getHeroImage(project)}
                  alt={project.imageAlt || project.title}
                  fill
                  className="object-cover"
                  priority
                  unoptimized={(project.hasLiveDemo && !!project.link) || project.image.endsWith('.svg')}
                />
                {liveBadge}
              </>
            )}
          </div>

          {steps.map((step) => (
            <section key={step.title} className="grid gap-4 border-t border-line pt-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink">{step.title}</h2>
              <p className="max-w-[760px] text-[17px] leading-[1.7] text-ink-soft">{step.body}</p>
            </section>
          ))}

          {project.impact && project.impact.length > 0 && (
            <section className="grid gap-4 border-t border-line pt-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink">Impact</h2>
              <ol className="max-w-[760px]">
                {project.impact.map((item, i) => (
                  <li key={item} className="flex gap-5 border-b border-line py-4 first:pt-0">
                    <span className="w-6 shrink-0 text-[15px] font-semibold tabular-nums text-cardinal">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-base leading-relaxed text-ink-soft">{item}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {project.lessons && project.lessons.length > 0 && (
            <section className="grid gap-4 border-t border-line pt-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink">What I learned</h2>
              <ul className="max-w-[760px] space-y-3 text-base leading-relaxed text-ink-soft">
                {project.lessons.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}

          <section className="grid gap-4 border-t border-line pt-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-ink">Stack</h2>
            <div className="flex flex-wrap gap-1.5">
              {project.tech.map((t) => (
                <span key={t} className="rounded-md bg-paper-deep px-3 py-1.5 text-sm text-ink-soft">
                  {t}
                </span>
              ))}
            </div>
          </section>

          {next && next !== project && (
            <Link
              href={`/projects/${next.slug}`}
              className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-white px-7 py-6 transition-colors hover:border-ink"
            >
              <span className="flex flex-col gap-1">
                <span className="text-sm font-medium uppercase tracking-[0.06em] text-[#8A867D]">Next case study</span>
                <span className="text-[clamp(24px,2.6vw,32px)] font-bold tracking-[-0.02em] text-ink">{next.title.split(':')[0]}</span>
              </span>
              <span className="text-[15px] font-semibold text-cardinal transition-transform group-hover:translate-x-1">Read it →</span>
            </Link>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
