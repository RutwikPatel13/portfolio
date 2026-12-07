import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { PostMeta } from '@/lib/blog';

interface BlogCardProps {
  post: PostMeta;
  /** The newest post: a larger card with a "New" tag. */
  featured?: boolean;
}

function formatDate(dateStr: string) {
  // Front matter dates are YYYY-MM-DD; read them as calendar dates, not UTC
  // midnight, so the day does not slip back in western time zones.
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/** A post on the blog index: the newest as a card, the rest as rows. */
export default function BlogCard({ post, featured = false }: BlogCardProps) {
  const date = formatDate(post.date);

  if (featured) {
    return (
      <Link
        href={`/blog/${post.slug}`}
        className="group flex flex-col gap-4 rounded-2xl border border-line bg-white p-7 transition-colors hover:border-[#D6D2C8] sm:p-10"
      >
        <span className="flex flex-wrap items-center gap-3 text-sm text-[#8A867D]">
          <span className="rounded-md bg-[#FFF1E8] px-2 py-0.5 text-[13px] font-semibold text-cardinal">New</span>
          {date} · {post.readTime}
        </span>
        <span className="max-w-[900px] text-[clamp(28px,3.2vw,40px)] font-bold leading-[1.1] tracking-[-0.025em] text-ink group-hover:text-cardinal">
          {post.title}
        </span>
        <span className="max-w-[760px] text-lg leading-relaxed text-ink-soft">{post.description}</span>
        <Tags tags={post.tags} />
        <span className="mt-1 text-[15px] font-semibold text-cardinal">Read the post →</span>
      </Link>
    );
  }

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group grid gap-2 border-t border-line py-8 md:grid-cols-[160px_minmax(0,1fr)_120px] md:gap-8"
    >
      <span className="text-[15px] text-[#8A867D]">{date}</span>
      <span className="flex min-w-0 flex-col gap-2.5">
        <span className="text-[22px] font-semibold leading-snug tracking-[-0.01em] text-ink group-hover:text-cardinal">{post.title}</span>
        <span className="max-w-[720px] text-base leading-relaxed text-taupe">{post.description}</span>
        <Tags tags={post.tags} />
      </span>
      <span className={cn('text-sm text-[#8A867D] md:text-right')}>{post.readTime}</span>
    </Link>
  );
}

function Tags({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <span className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span key={tag} className="rounded-md bg-paper-deep px-2.5 py-1 text-[13px] text-ink-soft">
          {tag}
        </span>
      ))}
    </span>
  );
}
