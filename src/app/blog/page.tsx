import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllPosts } from '@/lib/blog';
import BlogCard from '@/components/ui/BlogCard';
import PageBar from '@/components/layout/PageBar';
import Footer from '@/components/layout/Footer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { publications } from '@/data/content';

export const metadata: Metadata = {
  title: 'Blog | Rutwik Patel',
  description: 'Technical writing on AI, full-stack engineering, and software systems by Rutwik Patel.',
};

export default function BlogPage() {
  const posts = getAllPosts();
  const ieeeCount = publications.filter((p) => p.publisher === 'IEEE').length;

  return (
    <>
      <PageBar current="Blog" />
      <main id="main-content" className="min-h-screen bg-paper px-4 pb-24 pt-10 sm:px-6">
        <div className="mx-auto flex max-w-[1320px] flex-col">
          <SectionHeader
            as="h1"
            title="Field"
            subtitle="Write-ups of what I built, what broke and what I'd do differently."
          />

          {posts.length === 0 ? (
            <p className="text-taupe">No posts yet. Check back soon.</p>
          ) : (
            <>
              <BlogCard post={posts[0]} featured />
              <div className="mt-12">
                {posts.slice(1).map((post) => (
                  <BlogCard key={post.slug} post={post} />
                ))}
              </div>
            </>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-white px-6 py-5">
            <span className="text-base text-ink-soft">
              Looking for the peer-reviewed versions? {publications.length} papers, {ieeeCount} in IEEE.
            </span>
            <Link href="/#publications" className="font-semibold text-cardinal hover:underline">
              See the papers →
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
