'use client';

import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CopyButton } from '@/components/ui/CopyButton';
import { CheckCircle, XCircle, X } from 'lucide-react';
import { socialLinks as socialConfig, siteConfig } from '@/constants';
import { track } from '@/lib/analytics-client';

// Shown as the address itself, without the protocol.
const socialLinks = [
  { label: 'LinkedIn', href: socialConfig.linkedin },
  { label: 'GitHub', href: socialConfig.github },
].map((link) => ({ ...link, text: link.href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') }));

type ToastType = 'success' | 'error' | null;

const fieldClass =
  'w-full rounded-[10px] border border-[#DDD9D0] bg-white px-4 py-3 text-base text-ink placeholder:text-[#8A867D] transition-colors focus:border-ink focus:outline-none';
const labelClass = 'text-sm font-medium text-ink';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: ToastType; message: string } | null>(null);

  const showToast = (type: ToastType, message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        showToast('success', 'Message sent successfully! I\'ll get back to you soon.');
        setFormData({ name: '', email: '', message: '' });
      } else {
        showToast('error', data.error || 'Failed to send message. Please try again.');
      }
    } catch {
      showToast('error', 'Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="bg-paper px-4 py-24 sm:px-6">
      <div className="mx-auto grid max-w-[1320px] items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] lg:gap-[72px]">
        <div className="flex flex-col gap-5">
          <p className="text-sm font-medium uppercase tracking-[0.06em] text-taupe">
            <span className="mr-3 text-[#8A867D]">05</span>Contact
          </p>
          <h2 className="text-[clamp(44px,6vw,64px)] font-bold leading-none tracking-[-0.03em] text-ink">Let&apos;s talk.</h2>
          <p className="text-lg text-taupe">Send a message and it goes straight to my inbox.</p>
          <div className="mt-3 flex flex-col gap-3 text-[17px]">
            <span className="flex flex-wrap items-center gap-2">
              <a href={`mailto:${siteConfig.author.email}`} className="font-semibold text-ink hover:text-cardinal">
                {siteConfig.author.email}
              </a>
              <CopyButton text={siteConfig.author.email} label="Copy" className="px-2 py-1 text-xs" />
            </span>
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('outbound_click', link.label)}
                className="text-taupe hover:text-cardinal"
              >
                {link.text}
              </a>
            ))}
            <span className="text-[15px] text-[#8A867D]">{siteConfig.author.location}</span>
          </div>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-6 sm:p-7"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label htmlFor="contact-name" className={labelClass}>
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                name="name"
                placeholder="Your name"
                value={formData.name}
                onChange={handleChange}
                className={fieldClass}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="contact-email" className={labelClass}>
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                name="email"
                placeholder="you@company.com"
                value={formData.email}
                onChange={handleChange}
                className={fieldClass}
                required
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="contact-message" className={labelClass}>
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              placeholder="What would you like to talk about?"
              value={formData.message}
              onChange={handleChange}
              rows={6}
              className={`${fieldClass} resize-none`}
              required
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-12 items-center justify-center rounded-[10px] bg-ink px-6 text-base font-semibold text-white transition-colors hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Sending...' : 'Send message'}
          </button>
        </motion.form>
      </div>

      {/* Toast Notification - responsive positioning */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className={`fixed bottom-24 lg:bottom-6 left-1/2 z-50 flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg shadow-lg max-w-[90vw] sm:max-w-md ${
              toast.type === 'success'
                ? 'bg-green-600 text-white'
                : 'bg-red-600 text-white'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
            )}
            <span className="text-xs sm:text-sm font-medium line-clamp-2">{toast.message}</span>
            <button
              onClick={() => setToast(null)}
              aria-label="Dismiss"
              className="ml-1 sm:ml-2 p-1 hover:bg-white/20 rounded transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
