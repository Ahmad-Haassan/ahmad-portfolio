import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Linkedin,
  Mail,
  Send,
  X,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

export interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PROJECT_TYPES = [
  'AI Voice Agent',
  'Full-Stack Web App',
  'Automation / Bot',
  'Internship / Role',
] as const;

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['AI Voice Agent']);
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const toggleProjectType = (chip: string) => {
    setSelectedTypes((prev) =>
      prev.includes(chip) ? prev.filter((item) => item !== chip) : [...prev, chip]
    );
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Fallback copy via temporary input
      const input = document.createElement('input');
      input.value = PROFILE.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const scopeLabel =
      selectedTypes.length > 0 ? selectedTypes.join(', ') : 'Project / Collaboration';
    const subject = `[Portfolio Inquiry] ${scopeLabel}${name.trim() ? ` — ${name.trim()}` : ''}`;
    const bodyLines = [
      `Hi Ahmad,`,
      '',
      `Scope: ${scopeLabel}`,
      name.trim() ? `Name: ${name.trim()}` : '',
      senderEmail.trim() ? `Reply Email: ${senderEmail.trim()}` : '',
      '',
      message.trim() || 'I would love to discuss working together.',
    ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''));

    const mailtoUrl = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

    window.location.href = mailtoUrl;
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          className="no-print fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-md"
          />

          {/* Modal Surface */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[560px] max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_32px_80px_rgba(0,0,0,0.45)]"
          >
            {/* Header */}
            <div className="px-6 pt-6 pb-5 border-b border-[var(--border-subtle)] flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.10em] text-[var(--text-secondary)] mb-2">
                  <span className="w-1.5 h-1.5 rounded-full status-dot-live" />
                  <span>AVAILABLE FOR WORK · LAHORE, PK</span>
                </div>
                <h2
                  id="contact-modal-title"
                  className="m-0 text-[22px] sm:text-[26px] font-bold tracking-[-0.03em] text-[var(--text-primary)]"
                >
                  Start a project
                </h2>
                <p className="m-0 mt-1 text-[13.5px] text-[var(--text-secondary)]">
                  Reach out directly or pick a scope below to open a pre-filled email.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close contact dialog"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Direct Email Copy Strip + Social Links */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/60">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] shrink-0">
                    <Mail className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                      Direct Email
                    </div>
                    <div className="font-mono-tech text-[12.5px] font-medium text-[var(--text-primary)] truncate">
                      {PROFILE.email}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer shrink-0"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#4ADE80]" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>

              {/* Direct GitHub & LinkedIn Links */}
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-muted)]/50 transition-all"
                >
                  <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--text-primary)]">
                    <Github className="w-4 h-4 text-[var(--text-secondary)]" />
                    <span>GitHub</span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] transition-colors" />
                </a>

                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-muted)]/50 transition-all"
                >
                  <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--text-primary)]">
                    <Linkedin className="w-4 h-4 text-[var(--text-secondary)]" />
                    <span>LinkedIn</span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] transition-colors" />
                </a>
              </div>

              {/* Mailto-Wired Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Project Type Chips */}
                <div>
                  <span className="block font-mono-tech text-[10.5px] uppercase tracking-[0.09em] text-[var(--text-tertiary)] mb-2.5">
                    What are we building?
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {PROJECT_TYPES.map((chip) => {
                      const active = selectedTypes.includes(chip);
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => toggleProjectType(chip)}
                          aria-pressed={active}
                          className={[
                            'px-3.5 py-1.5 rounded-full text-[12.5px] font-medium border transition-all duration-150 cursor-pointer',
                            active
                              ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-transparent shadow-sm'
                              : 'bg-transparent text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
                          ].join(' ')}
                        >
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name & Email Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                      Your name
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] focus:border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none transition-colors"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                      Your email
                    </span>
                    <input
                      type="email"
                      required
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="alex@company.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] focus:border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none transition-colors"
                    />
                  </label>
                </div>

                {/* Message */}
                <label className="block">
                  <span className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                    Project details or role overview
                  </span>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me about the problem, stack, timeline, or opportunity..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] focus:border-[var(--border-strong)] bg-[var(--bg-canvas)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none resize-none transition-colors"
                  />
                </label>

                {/* Submit Row */}
                <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[12px] text-[var(--text-tertiary)] inline-flex items-center gap-1.5">
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {submitted
                        ? 'Opening your email app...'
                        : 'Opens pre-filled draft in your mail app'}
                    </span>
                  </span>

                  <button
                    type="submit"
                    className="group inline-flex items-center gap-3 pl-5 pr-1.5 py-1.5 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-[13.5px] font-semibold shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-[1px] cursor-pointer"
                  >
                    <span>Send Message</span>
                    <span className="w-8 h-8 rounded-full bg-[var(--btn-circle-bg)] text-[var(--btn-circle-icon)] flex items-center justify-center transition-transform duration-200 group-hover:scale-[1.06]">
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-[2px]" />
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
