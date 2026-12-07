import { ArrowUpRight } from 'lucide-react';
import { publications } from '@/data/content';
import { SectionHeader } from '@/components/ui/SectionHeader';

const yearOf = (date: string) => date.match(/\d{4}/)?.[0] ?? date;

export default function Publications() {
  const ieeeCount = publications.filter((p) => p.publisher === 'IEEE').length;

  return (
    <section id="publications" className="bg-paper px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-[1320px]">
        <SectionHeader
          eyebrow="04 Publications"
          title="Research, mostly on explainable AI."
          subtitle={`${publications.length} peer-reviewed papers on explainable AI, privacy and learning tools. ${ieeeCount} are in IEEE.`}
        />

        <ul>
          {publications.map((pub) => (
            <li key={pub.title}>
              <a
                href={pub.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid grid-cols-[minmax(0,1fr)_24px] items-baseline gap-x-6 gap-y-1 border-t border-line py-[22px] md:grid-cols-[80px_minmax(0,1fr)_120px_24px]"
              >
                <span className="text-[15px] text-[#8A867D] max-md:col-span-2">{yearOf(pub.date)}</span>
                <span>
                  <span className="block text-lg font-semibold leading-snug text-ink group-hover:text-cardinal">{pub.title}</span>
                  <span className="mt-1 block text-sm text-taupe">{pub.publishedIn}</span>
                </span>
                <span className="text-sm font-semibold text-ink max-md:hidden">{pub.publisher}</span>
                <ArrowUpRight className="h-4 w-4 text-cardinal transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
