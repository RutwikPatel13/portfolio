// ===========================================
// Navigation Configuration
// ===========================================

export interface NavItem {
  name: string;
  href: string;
  /** A small tag beside the name, to point people at something just added. */
  badge?: string;
}

export const navItems: NavItem[] = [
  { name: 'About', href: '#about' },
  { name: 'Experience', href: '#experience' },
  { name: 'Projects', href: '#projects' },
  // { name: 'Testimonials', href: '#testimonials' },
  { name: 'Publications', href: '#publications' },
  { name: 'Blog', href: '/blog', badge: 'New' },
  { name: 'Contact', href: '#contact' },
];

// ===========================================
// External Links
// ===========================================

// The ?v= fingerprint comes from next.config.js and changes with the file, so
// a new resume is never served from a stale cache. Link to the resume through
// this, not a bare '/resume.pdf'.
const resumeVersion = process.env.NEXT_PUBLIC_RESUME_VERSION;

export const externalLinks = {
  resume: resumeVersion ? `/resume.pdf?v=${resumeVersion}` : '/resume.pdf',
  aiChat: '/ai',
} as const;

