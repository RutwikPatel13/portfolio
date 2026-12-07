import type { Metadata } from 'next';
import type { ComponentProps, ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import { getAllPosts, getPostBySlug } from '@/lib/blog';
import PageBar from '@/components/layout/PageBar';
import Footer from '@/components/layout/Footer';
import { siteConfig } from '@/constants';
import rehypePrettyCode from 'rehype-pretty-code';
import type { Options } from 'rehype-pretty-code';

interface Props {
  params: { slug: string };
}

const rehypePrettyCodeOptions: Options = {
  theme: {
    dark: 'github-dark',
    light: 'github-light',
  },
  keepBackground: true,
};

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const post = getPostBySlug(params.slug);
  if (!post) return {};
  return {
    title: `${post.title} | Rutwik Patel`,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
    },
  };
}

function formatDate(dateStr: string): string {
  return new Date(`${dateStr}T00:00:00`)
    .toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// ===========================================
// Table of contents
// ===========================================

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[`*_]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** The post's ## headings, skipping any inside fenced code blocks. */
function headingsOf(markdown: string): { text: string; id: string }[] {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, '');
  return Array.from(withoutCode.matchAll(/^## (.+)$/gm), (m) => {
    const text = m[1].replace(/[`*_]/g, '').trim();
    return { text, id: slugify(text) };
  });
}

/** Plain text of an MDX heading's children, for its anchor id. */
function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (node && typeof node === 'object' && 'props' in node) {
    return textOf((node as { props: { children?: ReactNode } }).props.children);
  }
  return '';
}

const mdxComponents = {
  h2: ({ children, ...props }: ComponentProps<'h2'>) => (
    <h2 id={slugify(textOf(children))} className="scroll-mt-24" {...props}>
      {children}
    </h2>
  ),
};

export default function BlogPost({ params }: Props) {
  const post = getPostBySlug(params.slug);
  if (!post) notFound();
  const headings = headingsOf(post.content);
  const more = getAllPosts().filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <>
      <PageBar current="Blog" />
      <main id="main-content" className="min-h-screen bg-paper px-4 pb-24 pt-10 sm:px-6">
        <div className="mx-auto max-w-[1320px]">
          <Link href="/blog" className="mb-8 inline-block text-[15px] font-medium text-taupe hover:text-ink">
            ← Field
          </Link>

          {/* Post header */}
          <header className="mb-12 flex max-w-[920px] flex-col gap-5">
            <p className="text-[15px] text-[#8A867D]">
              {formatDate(post.date)} · {post.readTime}
            </p>
            <h1 className="text-[clamp(36px,4.6vw,56px)] font-bold leading-[1.06] tracking-[-0.03em] text-ink">{post.title}</h1>
            {post.description && <p className="text-xl leading-relaxed text-taupe">{post.description}</p>}
            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <span key={tag} className="rounded-md bg-paper-deep px-2.5 py-1 text-[13px] text-ink-soft">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </header>

          <div className="flex flex-wrap items-start gap-12">
            {headings.length > 0 && (
              <nav aria-label="On this page" className="hidden flex-[0_0_220px] flex-col gap-0.5 lg:sticky lg:top-24 lg:flex">
                <span className="pb-2.5 text-[13px] font-medium uppercase tracking-[0.06em] text-[#8A867D]">On this page</span>
                {headings.map((h) => (
                  <a
                    key={h.id}
                    href={`#${h.id}`}
                    className="border-l border-line py-2 pl-3 text-[15px] text-taupe transition-colors hover:border-ink hover:text-ink"
                  >
                    {h.text}
                  </a>
                ))}
              </nav>
            )}

            {/* MDX Content */}
            {/* overflow-wrap:anywhere lets long bare URLs in a post break
                instead of running off a narrow phone. */}
            <article className="prose prose-neutral min-w-0 max-w-[720px] flex-[999_1_560px] text-ink-soft [overflow-wrap:anywhere]
              prose-p:text-lg prose-p:leading-[1.75] prose-li:text-lg
              prose-headings:font-bold prose-headings:tracking-[-0.02em] prose-headings:text-ink
              prose-h2:text-[28px] prose-h2:leading-[1.15]
              prose-a:text-cardinal prose-a:no-underline hover:prose-a:underline
              prose-strong:text-ink
              [&_:not(pre)>code]:text-sm [&_:not(pre)>code]:bg-paper-deep [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:rounded [&_:not(pre)>code]:before:content-none [&_:not(pre)>code]:after:content-none
              [&_pre]:rounded-xl [&_pre]:border [&_pre]:border-line [&_pre]:overflow-x-auto [&_pre]:text-sm
              [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit">
              <MDXRemote
                source={post.content}
                components={mdxComponents}
                options={{
                  mdxOptions: {
                    rehypePlugins: [[rehypePrettyCode, rehypePrettyCodeOptions]],
                  },
                }}
              />
            </article>

            {/* Author */}
            <aside className="flex flex-[0_0_250px] flex-col gap-4 lg:sticky lg:top-24">
              <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                  <Image src="/myimg/me.jpg" alt="" fill sizes="48px" className="object-cover object-[center_25%]" />
                </span>
                <span className="flex flex-col">
                  <span className="text-base font-semibold text-ink">{siteConfig.name}</span>
                  <span className="text-[13px] text-taupe">Software &amp; Infrastructure Engineer</span>
                </span>
              </div>
              <Link
                href={`/ai?q=${encodeURIComponent(`Tell me about your post "${post.title}"`)}`}
                className="group flex flex-col gap-1 rounded-2xl border border-line bg-white p-4 transition-colors hover:border-ink"
              >
                <span className="text-[15px] font-semibold text-ink">Ask about this post</span>
                <span className="text-sm leading-snug text-taupe">My AI has read it, and the rest of my work.</span>
                <span className="mt-1 text-sm font-semibold text-cardinal">Ask my AI →</span>
              </Link>
            </aside>
          </div>

          {more.length > 0 && (
            <section className="mt-24">
              <h2 className="mb-6 text-2xl font-bold tracking-[-0.02em] text-ink">More from Field</h2>
              <div className="grid gap-6 md:grid-cols-2">
                {more.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/blog/${p.slug}`}
                    className="group flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-6 transition-colors hover:border-[#D6D2C8]"
                  >
                    <span className="text-sm text-[#8A867D]">
                      {formatDate(p.date)} · {p.readTime}
                    </span>
                    <span className="text-xl font-semibold leading-snug text-ink group-hover:text-cardinal">{p.title}</span>
                    <span className="line-clamp-2 text-[15px] leading-relaxed text-taupe">{p.description}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
