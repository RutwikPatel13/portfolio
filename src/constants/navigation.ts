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

export const externalLinks = {
  resume: '/resume.pdf',
  aiChat: '/ai',
} as const;

