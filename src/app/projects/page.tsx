import type { Metadata } from 'next';
import PageBar from '@/components/layout/PageBar';
import Footer from '@/components/layout/Footer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import ProjectsIndex from './ProjectsIndex';

export const metadata: Metadata = {
  title: 'Projects | Rutwik Patel',
  description:
    'Everything Rutwik Patel has built: App Store apps, RAG pipelines, backend APIs and web apps, each with a launch video and case studies.',
};

export default function ProjectsPage() {
  return (
    <>
      <PageBar current="Projects" />
      <main id="main-content" className="min-h-screen bg-paper px-4 pb-24 pt-10 sm:px-6">
        <div className="mx-auto max-w-[1320px]">
          <SectionHeader
            as="h1"
            title="Projects"
            subtitle="Apps, APIs and research I have built and shipped. The ones with a case study go into how they work and what I learned."
          />
          <ProjectsIndex />
        </div>
      </main>
      <Footer />
    </>
  );
}
