import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUp, ArrowUpRight, FileText } from 'lucide-react';
import { DOORS, PROFILE, type DoorId } from '../data/portfolioData';
import { ArcadeGameStrip } from './ArcadeGameStrip';

export interface FooterCtaProps {
  onStartProject: () => void;
  onSelectDoor: (doorId: DoorId) => void;
  onNavigateHome: () => void;
  onScrollToSection: (sectionId: 'doors' | 'story' | 'contact') => void;
  onOpenCv: () => void;
}

function getLahoreTime(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Karachi',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(now);

  const hour = parts.find((p) => p.type === 'hour')?.value ?? '12';
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const period = (parts.find((p) => p.type === 'dayPeriod')?.value ?? 'am').toLowerCase();
  return `${hour}:${minute}${period}`;
}

export function FooterCta({
  onStartProject,
  onSelectDoor,
  onNavigateHome,
  onScrollToSection,
  onOpenCv,
}: FooterCtaProps) {
  const [localTime, setLocalTime] = useState<string>(() => getLahoreTime(new Date()));

  useEffect(() => {
    const update = () => setLocalTime(getLahoreTime(new Date()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="contact"
      className="relative bg-[var(--bg-hero-wall)] border-t border-[var(--border-subtle)] pt-24 md:pt-28 pb-10"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        {/* Top Editorial CTA Block */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Glowing Mint Availability Eyebrow */}
          <div className="inline-flex items-center gap-2.5 mb-5 font-mono-tech text-[11px] uppercase tracking-[0.10em] text-[var(--text-secondary)]">
            <span className="w-2 h-2 rounded-full status-dot-live shrink-0" />
            <span>AVAILABLE FOR NEW WORK</span>
          </div>

          {/* Two-Tone Giant Display Headline */}
          <h2 className="m-0 flex flex-col text-[clamp(2.5rem,5.5vw,5rem)] font-bold tracking-[-0.035em] leading-[1.05]">
            <span className="text-[var(--text-primary)]">Got a project?</span>
            <span className="text-[var(--text-secondary)]">Let&apos;s build it together.</span>
          </h2>

          {/* Human Pitch Paragraph */}
          <p className="mt-5 mb-0 max-w-[52ch] text-[15px] sm:text-[16px] leading-[1.62] text-[var(--text-secondary)]">
            {PROFILE.closingPitch}
          </p>

          {/* Dual CTA Row */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartProject}
              className="group inline-flex items-center gap-3.5 pl-6 pr-1.5 py-1.5 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-[14px] font-semibold tracking-[-0.01em] shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-[1px] cursor-pointer"
            >
              <span>Start a project</span>
              <span className="w-[34px] h-[34px] rounded-full bg-[var(--btn-circle-bg)] text-[var(--btn-circle-icon)] flex items-center justify-center transition-transform duration-200 group-hover:scale-[1.06]">
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-[3px]" />
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCv}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[var(--border-strong)] text-[14px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors duration-200 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[var(--text-secondary)]" />
              <span>Open Full CV</span>
            </button>
          </div>
        </motion.div>

        {/* 1px Hairline Architectural Divider */}
        <div className="no-print mt-14 md:mt-16 mb-8 md:mb-10 border-t border-[var(--border-subtle)]" />

        {/* Full-Width Horizontal Playable Studio Arcade Strip */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="no-print w-full"
        >
          <ArcadeGameStrip />
        </motion.div>

        {/* 1px Hairline Architectural Divider */}
        <div className="mt-8 md:mt-10 mb-10 border-t border-[var(--border-subtle)]" />

        {/* 4-Column Architectural Footer Navigation Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1.2fr_auto] gap-10 lg:gap-8 items-start">
          {/* Column 1: WORK (all 4 doors in 2-col sub-grid) */}
          <div>
            <h3 className="m-0 mb-4 font-mono-tech text-[11px] font-medium uppercase tracking-[0.10em] text-[var(--text-tertiary)]">
              WORK
            </h3>
            <ul className="m-0 p-0 list-none grid grid-cols-2 gap-x-6 gap-y-2.5 max-w-[340px]">
              {DOORS.map((door) => (
                <li key={door.id}>
                  <button
                    type="button"
                    onClick={() => onSelectDoor(door.id)}
                    className="group inline-flex items-center gap-2 text-[14px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full opacity-75 group-hover:opacity-100 transition-opacity"
                      style={{ backgroundColor: door.color }}
                    />
                    <span>{door.navLabel}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: NAVIGATE */}
          <div>
            <h3 className="m-0 mb-4 font-mono-tech text-[11px] font-medium uppercase tracking-[0.10em] text-[var(--text-tertiary)]">
              NAVIGATE
            </h3>
            <ul className="m-0 p-0 list-none flex flex-col gap-2.5">
              <li>
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className="text-[14px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollToSection('story')}
                  className="text-[14px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  My story
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onStartProject}
                  className="text-[14px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
              <li>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[14px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </a>
              </li>
              <li>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[14px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCv}
                  className="text-[14px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  Resume / CV
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: STATUS */}
          <div>
            <h3 className="m-0 mb-4 font-mono-tech text-[11px] font-medium uppercase tracking-[0.10em] text-[var(--text-tertiary)]">
              STATUS
            </h3>
            <ul className="m-0 p-0 list-none flex flex-col gap-2.5 text-[14px] text-[var(--text-secondary)]">
              <li className="inline-flex items-center gap-2 text-[var(--text-primary)] font-medium">
                <span className="w-1.5 h-1.5 rounded-full status-dot-live shrink-0" />
                <span>Available for work</span>
              </li>
              <li>Lahore · Remote &amp; Hybrid</li>
              <li className="font-mono-tech text-[12.5px] text-[var(--text-tertiary)]">
                Local time{' '}
                <span className="text-[var(--text-primary)] font-medium">{localTime}</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Back to top */}
          <div className="lg:justify-self-end">
            <button
              type="button"
              onClick={handleBackToTop}
              className="group inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all duration-200 cursor-pointer"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12px] text-[var(--text-tertiary)]">
          <p className="m-0">© 2026 Ahmad Hassan. Designed &amp; built by Ahmad Hassan.</p>
          <p className="m-0 font-mono-tech text-[11px] tracking-[0.02em]">
            Lahore, Pakistan · Verified via GitHub &amp; LinkedIn
          </p>
        </div>
      </div>
    </footer>
  );
}
