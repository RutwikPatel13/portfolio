'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { VideoLightbox } from '@/components/ui/VideoLightbox';
import { ArrowUpRight, Play } from 'lucide-react';
import { track } from '@/lib/analytics-client';
import { cn } from '@/lib/utils';
import type { Project } from '@/types';

interface ProjectCardProps {
  project: Project;
  index?: number;
  /** The wide layout: media on the left, text on the right. */
  featured?: boolean;
}

// Generate live screenshot URL using Microlink API
function getLiveScreenshotUrl(url: string): string {
  const params = new URLSearchParams({
    url,
    screenshot: 'true',
    meta: 'false',
    embed: 'screenshot.url',
    waitForTimeout: '3000',
  });
  return `https://api.microlink.io/?${params.toString()}`;
}

function formatDuration(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;
}

// Where the project lives, from its link, for the small status line.
function liveLabel(project: Project): string | null {
  if (!project.isLive && !project.hasLiveDemo) return null;
  const link = project.link ?? '';
  if (link.includes('apps.apple.com')) return 'Live on the App Store';
  if (link.includes('chromewebstore.google.com')) return 'Live on the Chrome Web Store';
  return 'Live demo';
}

export function ProjectCard({ project, index = 0, featured = false }: ProjectCardProps) {
  const { video } = project;
  const useLiveScreenshot = !video && project.hasLiveDemo && !!project.link;

  // A video's poster wins over the live screenshot; otherwise use the live
  // screenshot for projects with hasLiveDemo and a valid link.
  const imageSrc = video
    ? video.poster
    : useLiveScreenshot
      ? getLiveScreenshotUrl(project.link!)
      : project.image;

  // SVGs (e.g. the miniredis thumbnail) and live microlink screenshots bypass
  // the Next.js image optimizer, since SVGs can't be re-encoded by it.
  const isUnoptimized = useLiveScreenshot || imageSrc.endsWith('.svg');

  // Not every project has a case-study slug, so the title is the fallback
  // dimension; the ingest route lowercases and slugifies whatever arrives.
  const trackingId = project.slug || project.title;

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const closeLightbox = useCallback(() => setLightboxOpen(false), []);

  // The preview loop plays whenever the card is on screen, and pauses off it
  // so a page of cards is not decoding video nobody can see. Reduced motion
  // keeps the poster still: the element stays, but the effect never plays it.
  const previewRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const reduceMotion = useReducedMotion();
  const previewEnabled = !!video && !reduceMotion;

  useEffect(() => {
    const preview = previewRef.current;
    if (!previewEnabled || !preview || !cardRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // play() rejects if a pause lands before it resolves, which is
        // expected when a card is scrolled straight past.
        if (entry.isIntersecting) preview.play().catch(() => {});
        else preview.pause();
      },
      { threshold: 0.25 }
    );
    observer.observe(cardRef.current);
    return () => {
      observer.disconnect();
      preview.pause();
    };
  }, [previewEnabled]);

  // Titles carry a subtitle after a colon ("TalkToData: Natural Language SQL").
  const [name, ...rest] = project.title.split(':');
  const subtitle = rest.join(':').trim();
  const live = liveLabel(project);
  const caseHref = project.caseStudy && project.slug ? `/projects/${project.slug}` : null;

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.08 }}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-[border-color,box-shadow] duration-300 hover:border-[#D6D2C8] hover:shadow-[0_20px_40px_rgba(22,22,22,0.08)]',
        featured && 'lg:grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]'
      )}
    >
      {/* The video's own 16:9 frame, so nothing in it is cropped */}
      <div className={cn('relative aspect-video overflow-hidden bg-paper-deep', featured && 'lg:aspect-auto lg:min-h-[440px]')}>
        <Image
          src={imageSrc}
          alt={project.imageAlt || `${project.title} - ${project.category} project by Rutwik Patel`}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          sizes={featured ? '(max-width: 1024px) 100vw, 60vw' : '(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw'}
          loading="lazy"
          quality={80}
          unoptimized={isUnoptimized}
        />
        {/* Rendered even under reduced motion, where it just never plays:
            useReducedMotion is null on the server, so dropping the element
            on the client would break hydration. */}
        {video && (
          <video
            ref={previewRef}
            src={video.preview}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            onPlaying={() => setPreviewPlaying(true)}
            onPause={() => setPreviewPlaying(false)}
            className={cn(
              'absolute inset-0 h-full w-full object-cover transition-opacity duration-300',
              previewPlaying ? 'opacity-100' : 'opacity-0'
            )}
          />
        )}
        {video && (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Watch the ${project.title} video, ${formatDuration(video.duration)}`}
            className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-[13px] font-semibold text-ink shadow-sm transition-colors hover:bg-white"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Watch
            <span className="font-normal tabular-nums text-taupe">{formatDuration(video.duration)}</span>
          </button>
        )}
      </div>

      {video && (
        <VideoLightbox
          open={lightboxOpen}
          onClose={closeLightbox}
          video={video}
          title={project.title}
          trackingId={trackingId}
        />
      )}

      <div className={cn('flex flex-1 flex-col gap-2.5 px-[22px] pb-[22px] pt-5', featured && 'lg:justify-center lg:gap-4 lg:p-10')}>
        {featured && live && (
          <span className="inline-flex items-center gap-2 text-sm font-medium text-live">
            <span className="h-2 w-2 rounded-full bg-live" />
            {live}
          </span>
        )}
        <div className={cn('flex items-baseline justify-between gap-3', featured && 'flex-col gap-1.5')}>
          <h3 className={cn('font-semibold text-ink', featured ? 'text-[32px] font-bold leading-[1.1] tracking-[-0.02em]' : 'text-xl')}>
            {caseHref ? (
              <Link href={caseHref} onClick={() => track('project_open', trackingId)} className="hover:text-cardinal">
                {name}
              </Link>
            ) : (
              name
            )}
          </h3>
          {featured
            ? subtitle && <p className="text-[17px] text-taupe">{subtitle}</p>
            : live && <span className="shrink-0 text-[13px] text-[#8A867D]">{live}</span>}
        </div>
        <p className={cn('leading-relaxed text-ink-soft', featured ? 'text-base' : 'line-clamp-3 text-[15px]')}>
          {project.description || project.category}
        </p>

        {project.tech && project.tech.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {project.tech.slice(0, featured ? 6 : 4).map((tech) => (
              <span key={tech} className="rounded-md bg-paper-deep px-2.5 py-1 text-[13px] text-ink-soft">
                {tech}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-2">
          {caseHref && (
            <Link
              href={caseHref}
              onClick={() => track('project_open', trackingId)}
              className="inline-flex min-h-10 items-center text-[15px] font-semibold text-cardinal hover:underline"
            >
              Read the case study →
            </Link>
          )}
          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('project_external', trackingId)}
              className="inline-flex min-h-10 items-center gap-1 text-[15px] font-medium text-ink hover:text-cardinal"
            >
              {caseHref ? 'Visit' : 'View project'}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default ProjectCard;
