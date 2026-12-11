import { useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { ArrowRight, FileText } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { SpiralNotepad } from './SpiralNotepad';

export interface HeroSectionProps {
  theme: 'light' | 'dark';
  onStartProject: () => void;
  onSeeWork: () => void;
  onOpenCv: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: EASE_OUT_EXPO,
    },
  },
};

function getIndefiniteArticle(role: string): 'a' | 'an' {
  return /^[aeiou]/i.test(role.trim()) ? 'an' : 'a';
}

export function HeroSection({
  theme,
  onStartProject,
  onSeeWork,
  onOpenCv,
}: HeroSectionProps) {
  const [portraitSrc, setPortraitSrc] = useState('/avatar-hd.png?v=real-ahmad');
  const [activeRoleIndex, setActiveRoleIndex] = useState(0);

  const activeRole = PROFILE.notepadRoles[activeRoleIndex] ?? PROFILE.notepadRoles[0] ?? 'AI Engineer';
  const article = getIndefiniteArticle(activeRole);

  return (
    <section
      id="hero"
      className="relative min-h-[100svh] pt-[56px] flex flex-col justify-between bg-[var(--bg-hero-wall)] overflow-x-clip"
    >
      {/* Main Asymmetric 2-Column Editorial Grid */}
      <div className="flex-1 w-full max-w-[1280px] mx-auto px-5 md:px-10 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] items-center gap-10 lg:gap-6">
        {/* Left Column: Intro + Spiral Notepad + CTAs */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="pt-10 pb-4 lg:py-14 flex flex-col items-start justify-center"
        >
          {/* Eyebrow */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2.5 text-[12px] font-medium tracking-[0.015em] text-[var(--text-secondary)] mb-5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-primary)] opacity-70" />
            <span>{PROFILE.eyebrow}</span>
          </motion.div>

          {/* Two-Tone Display Headline */}
          <motion.h1 variants={itemVariants} className="m-0 flex flex-col">
            <span className="text-[clamp(2.5rem,4.5vw,4.25rem)] font-bold tracking-[-0.035em] leading-[1.06] text-[var(--text-primary)]">
              Hi, I&apos;m {PROFILE.firstName}.
            </span>
            <span className="text-[clamp(2.25rem,4vw,3.75rem)] font-medium tracking-[-0.03em] leading-[1.14] text-[var(--text-secondary)] mt-0.5">
              I am{' '}
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={article}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                  className="inline-block"
                >
                  {article}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.h1>

          {/* Signature 3D Spiral-Bound Flip Notepad */}
          <motion.div variants={itemVariants} className="mt-4 sm:mt-5 mb-2">
            <SpiralNotepad
              roles={PROFILE.notepadRoles}
              onActiveIndexChange={setActiveRoleIndex}
            />
          </motion.div>

          {/* CTA Row */}
          <motion.div
            variants={itemVariants}
            className="mt-7 sm:mt-8 flex flex-wrap items-center gap-4 sm:gap-5"
          >
            {/* Primary High-Contrast Pill CTA */}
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

            {/* Secondary See My Work Link */}
            <button
              type="button"
              onClick={onSeeWork}
              className="group inline-flex items-center gap-1.5 px-1 py-2 text-[14px] font-medium text-[var(--text-primary)] hover:text-[var(--text-secondary)] transition-colors cursor-pointer"
            >
              <span className="underline decoration-transparent group-hover:decoration-current underline-offset-[5px] transition-all duration-200">
                See my work
              </span>
            </button>

            {/* Subtle View CV Button */}
            <button
              type="button"
              onClick={onOpenCv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[var(--border-subtle)] hover:border-[var(--border-strong)] bg-[var(--bg-surface)]/40 hover:bg-[var(--bg-surface-muted)] text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all duration-200 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>View CV</span>
            </button>
          </motion.div>
        </motion.div>

        {/* Right Column: Editorial Studio Portrait anchored flush to bottom hairline */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.22, ease: EASE_OUT_EXPO }}
          className="self-end flex justify-center lg:justify-end items-end w-full pt-2 lg:pt-8"
        >
          <div className="group/portrait relative w-[clamp(255px,65vw,360px)] lg:w-[clamp(290px,29vw,385px)]">
            {/* Soft Dark-Mode Ambient Rim Backlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-6 -top-8 bottom-0 rounded-t-[999px] transition-opacity duration-500"
              style={{
                opacity: theme === 'dark' ? 0.9 : 0.35,
                background:
                  theme === 'dark'
                    ? 'radial-gradient(ellipse at 50% 35%, rgba(198, 159, 71, 0.14) 0%, rgba(148, 163, 184, 0.08) 45%, transparent 72%)'
                    : 'radial-gradient(ellipse at 50% 40%, rgba(198, 159, 71, 0.10) 0%, transparent 68%)',
              }}
            />

            {/* Architectural Arched Gallery Plinth Frame (echoes the 4 arched doors) */}
            <div
              className="relative rounded-t-[999px] rounded-b-none p-[8px] pb-0 border border-b-0 transition-colors duration-400"
              style={{
                borderColor:
                  theme === 'dark'
                    ? 'rgba(233, 205, 123, 0.28)'
                    : 'rgba(22, 24, 29, 0.14)',
                background:
                  theme === 'dark'
                    ? 'linear-gradient(180deg, rgba(45, 52, 64, 0.9) 0%, rgba(28, 33, 42, 0.96) 100%)'
                    : 'linear-gradient(180deg, rgba(227, 224, 215, 0.95) 0%, rgba(214, 210, 199, 0.9) 100%)',
                boxShadow:
                  theme === 'dark'
                    ? '0 24px 60px -12px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 244, 204, 0.16)'
                    : '0 24px 54px -18px rgba(22, 24, 29, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
              }}
            >
              {/* Inner Brushed-Brass Hairline Arch */}
              <div
                className="relative aspect-[3/4] w-full rounded-t-[999px] rounded-b-none overflow-hidden border border-b-0"
                style={{
                  borderColor:
                    theme === 'dark'
                      ? 'rgba(233, 205, 123, 0.36)'
                      : 'rgba(198, 159, 71, 0.45)',
                  background:
                    theme === 'dark'
                      ? 'radial-gradient(circle at 50% 24%, #2B323F 0%, #1B2028 65%, #14171D 100%)'
                      : 'radial-gradient(circle at 50% 22%, #F5F2EA 0%, #E4E0D4 72%, #D7D2C5 100%)',
                }}
              >
                <img
                  src={portraitSrc}
                  alt={`${PROFILE.fullName} — Studio Portrait`}
                  decoding="async"
                  fetchPriority="high"
                  draggable={false}
                  onError={(e) => {
                    if (portraitSrc !== PROFILE.avatar) {
                      setPortraitSrc(PROFILE.avatar);
                    } else {
                      e.currentTarget.onerror = null;
                    }
                  }}
                  className="block w-full h-full object-cover object-top select-none"
                />

                {/* Soft Studio Rim Vignette for Dark Mode Integration */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  style={{
                    opacity: theme === 'dark' ? 1 : 0.18,
                    background:
                      theme === 'dark'
                        ? 'radial-gradient(circle at 50% 34%, transparent 52%, rgba(12, 15, 20, 0.52) 100%), linear-gradient(180deg, transparent 82%, rgba(14, 17, 23, 0.34) 100%)'
                        : 'linear-gradient(180deg, transparent 86%, rgba(22, 24, 29, 0.06) 100%)',
                  }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Hero Bottom Status Bar */}
      <div className="w-full border-t border-[var(--border-subtle)]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 h-11 flex items-center justify-between gap-4 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.10em] text-[var(--text-secondary)]">
          {/* Left: Availability */}
          <div className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full status-dot-live shrink-0" />
            <span>{PROFILE.availability}</span>
          </div>

          {/* Center: Work Mode & Location */}
          <div className="hidden sm:block text-center text-[var(--text-tertiary)]">
            {PROFILE.workMode}
          </div>

          {/* Right: Scroll To Explore */}
          <button
            type="button"
            onClick={onSeeWork}
            className="inline-flex items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <span>SCROLL TO EXPLORE</span>
            <motion.span
              aria-hidden="true"
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-block"
            >
              ↓
            </motion.span>
          </button>
        </div>
      </div>
    </section>
  );
}
