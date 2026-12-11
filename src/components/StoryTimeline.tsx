import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import type { TimelineChapter } from '../data/portfolioData';

export interface StoryTimelineProps {
  chapters: TimelineChapter[];
  theme: 'light' | 'dark';
}

export const StoryTimeline: React.FC<StoryTimelineProps> = ({ chapters, theme }) => {
  const isDark = theme === 'dark';
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const prevIndexRef = useRef(0);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);

  const totalCount = chapters.length;
  const safeIndex = Math.min(activeIndex, Math.max(0, totalCount - 1));
  const activeChapter = chapters[safeIndex];

  // Track active chapter with IntersectionObserver centered in the viewport band
  useEffect(() => {
    if (chapters.length === 0) return;

    const visibleRatios = new Map<number, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idxAttr = entry.target.getAttribute('data-chapter-index');
          if (idxAttr === null) return;
          const idx = Number(idxAttr);
          if (entry.isIntersecting) {
            visibleRatios.set(idx, entry.intersectionRatio);
          } else {
            visibleRatios.delete(idx);
          }
        });

        if (visibleRatios.size > 0) {
          // Pick the intersecting milestone with the highest ratio (ties go to lower index)
          let bestIdx = prevIndexRef.current;
          let bestRatio = -1;
          visibleRatios.forEach((ratio, idx) => {
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestIdx = idx;
            }
          });

          if (bestIdx !== prevIndexRef.current) {
            setDirection(bestIdx > prevIndexRef.current ? 1 : -1);
            prevIndexRef.current = bestIdx;
            setActiveIndex(bestIdx);
          }
        }
      },
      {
        rootMargin: '-35% 0px -45% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 0.85],
      }
    );

    itemRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, [chapters]);

  if (!activeChapter) return null;

  const progressPercent = ((safeIndex + 1) / totalCount) * 100;
  const formattedTotal = String(totalCount).padStart(2, '0');

  const handleChapterClick = (idx: number) => {
    if (idx !== prevIndexRef.current) {
      setDirection(idx > prevIndexRef.current ? 1 : -1);
      prevIndexRef.current = idx;
      setActiveIndex(idx);
    }
    const targetEl = itemRefs.current[idx];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section
      id="story"
      aria-label="Career and engineering story timeline"
      className="relative w-full border-t"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Dynamic Per-Chapter Ambient Radial Spotlights (Smooth 700ms GPU Opacity Cross-Fade) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="sticky top-[56px] h-[calc(100vh-56px)] w-full">
          {chapters.map((chapter, idx) => {
            const isCurrent = idx === safeIndex;
            return (
              <div
                key={chapter.id}
                className="absolute inset-0 transition-opacity duration-700 ease-in-out"
                style={{
                  opacity: isCurrent ? (isDark ? 1 : 0.72) : 0,
                  background: `radial-gradient(circle at 28% 48%, ${chapter.glowColor} 0%, transparent 62%)`,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Mobile / Tablet Intro Heading */}
      <div className="lg:hidden relative z-10 max-w-[1280px] mx-auto px-5 sm:px-8 pt-16 pb-6">
        <div className="inline-flex items-center gap-2 mb-3">
          <span
            className="w-2 h-2 rounded-full transition-all duration-500"
            style={{
              backgroundColor: activeChapter.dotColor,
              boxShadow: `0 0 12px ${activeChapter.dotColor}`,
            }}
          />
          <span
            className="font-mono-tech text-[11px] uppercase tracking-[0.12em]"
            style={{ color: 'var(--text-secondary)' }}
          >
            My story
          </span>
        </div>
        <h2
          className="font-bold tracking-[-0.03em] leading-[1.1]"
          style={{
            fontSize: 'clamp(1.85rem, 6vw, 2.5rem)',
            color: 'var(--text-primary)',
          }}
        >
          Let&apos;s go back in time.
        </h2>
      </div>

      {/* Mobile / Tablet Compact Sticky Top Year & Progress Bar */}
      <div
        className="lg:hidden sticky top-[56px] z-20 w-full backdrop-blur-md border-y"
        style={{
          backgroundColor: isDark
            ? 'rgba(20, 23, 29, 0.86)'
            : 'rgba(237, 235, 228, 0.88)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-3 min-w-0">
            <div className="relative h-[32px] overflow-hidden flex items-center">
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                <motion.span
                  key={activeChapter.year}
                  custom={direction}
                  initial={{ y: direction * 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: direction * -20, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                  className="font-extrabold tracking-[-0.03em] text-[24px] tabular-nums leading-none"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {activeChapter.year}
                </motion.span>
              </AnimatePresence>
            </div>
            <span
              className="font-mono-tech text-[10.5px] uppercase tracking-[0.11em] truncate"
              style={{ color: 'var(--text-secondary)' }}
            >
              {activeChapter.dateRange}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Clock
              className="w-3.5 h-3.5"
              style={{ color: 'var(--text-tertiary)' }}
              strokeWidth={1.7}
            />
            <span
              className="font-mono-tech text-[11px] font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              {activeChapter.index} / {formattedTotal}
            </span>
          </div>
        </div>

        {/* Animated Progress Track Along Bottom Edge */}
        <div
          className="w-full h-[2px] overflow-hidden"
          style={{
            backgroundColor: isDark
              ? 'rgba(255, 255, 255, 0.08)'
              : 'rgba(22, 24, 29, 0.08)',
          }}
        >
          <motion.div
            className="h-full"
            style={{ backgroundColor: activeChapter.dotColor }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ type: 'spring', stiffness: 240, damping: 28 }}
          />
        </div>
      </div>

      {/* Main Split-Screen Container (45% Left Sticky Panel / 55% Right Scrolling Spine) */}
      <div className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-8 lg:pl-12 lg:pr-20">
        <div className="lg:grid lg:grid-cols-[45%_55%] lg:gap-10">
          {/* Desktop Sticky Left Editorial Rail */}
          <aside className="hidden lg:flex lg:sticky lg:top-[56px] lg:h-[calc(100vh-56px)] flex-col justify-center pr-8">
            {/* Eyebrow: Glowing Era Dot + My story */}
            <div className="inline-flex items-center gap-2.5 mb-4">
              <span
                className="w-2.5 h-2.5 rounded-full transition-all duration-700"
                style={{
                  backgroundColor: activeChapter.dotColor,
                  boxShadow: `0 0 0 4px ${activeChapter.glowColor}, 0 0 14px ${activeChapter.dotColor}`,
                }}
              />
              <span
                className="text-[12.5px] font-medium tracking-[0.02em]"
                style={{ color: 'var(--text-secondary)' }}
              >
                My story
              </span>
            </div>

            {/* Section Heading */}
            <h2
              className="font-bold tracking-[-0.03em] leading-[1.12] mb-6"
              style={{
                fontSize: 'clamp(1.75rem, 2.7vw, 2.5rem)',
                color: 'var(--text-primary)',
              }}
            >
              Let&apos;s go back in time.
            </h2>

            {/* Giant Tabular Morphing Year Numeral */}
            <div
              className="relative overflow-hidden flex items-center"
              style={{ height: 'clamp(4.8rem, 9vw, 7.9rem)' }}
            >
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                <motion.div
                  key={activeChapter.year}
                  custom={direction}
                  initial={{ y: direction * 36, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: direction * -36, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="font-extrabold tracking-[-0.04em] leading-[0.95] tabular-nums select-none"
                  style={{
                    fontSize: 'clamp(4.5rem, 8.5vw, 7.5rem)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {activeChapter.year}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Active Uppercase Mono Date Range */}
            <div className="h-[24px] mt-3 overflow-hidden flex items-center">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={activeChapter.id}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="font-mono-tech text-[12px] font-medium uppercase tracking-[0.14em]"
                  style={{ color: isDark ? activeChapter.dotColor : 'var(--text-secondary)' }}
                >
                  {activeChapter.dateRange}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Progress Meter Row: Clock Icon + Tabular Counter + Spring Fill Track */}
            <div className="mt-7 flex items-center gap-3.5">
              <Clock
                className="w-3.5 h-3.5 shrink-0"
                style={{ color: 'var(--text-tertiary)' }}
                strokeWidth={1.7}
              />
              <span
                className="font-mono-tech text-[12px] font-medium shrink-0"
                style={{ color: 'var(--text-secondary)' }}
              >
                {activeChapter.index} / {formattedTotal}
              </span>
              <div
                className="relative w-[150px] h-[2px] rounded-full overflow-hidden"
                style={{
                  backgroundColor: isDark
                    ? 'rgba(255, 255, 255, 0.16)'
                    : 'rgba(22, 24, 29, 0.14)',
                }}
              >
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    backgroundColor: isDark ? '#F4F5F7' : '#16181D',
                  }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                />
              </div>
            </div>
          </aside>

          {/* Right Scrolling Narrative Column with Continuous 1px Vertical Spine */}
          <div
            className="relative border-l pl-7 sm:pl-10 lg:pl-12 py-12 lg:py-[18vh]"
            style={{
              borderColor: isDark
                ? 'rgba(255, 255, 255, 0.15)'
                : 'rgba(22, 24, 29, 0.14)',
            }}
          >
            {chapters.map((chapter, idx) => {
              const isActive = idx === safeIndex;

              return (
                <article
                  key={chapter.id}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  data-chapter-index={idx}
                  onClick={() => handleChapterClick(idx)}
                  className="relative min-h-[38vh] lg:min-h-[44vh] py-10 lg:py-16 flex flex-col justify-center cursor-pointer group"
                >
                  {/* Spine Node Dot Positioned Directly on the 1px Left Vertical Line */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-[28.5px] sm:-left-[40.5px] lg:-left-[48.5px] top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500"
                    style={{
                      width: isActive ? '13px' : '9px',
                      height: isActive ? '13px' : '9px',
                      backgroundColor: isActive
                        ? chapter.dotColor
                        : isDark
                          ? '#4B5563'
                          : '#A39F96',
                      boxShadow: isActive
                        ? `0 0 0 6px ${chapter.glowColor}, 0 0 18px ${chapter.dotColor}`
                        : 'none',
                    }}
                  />

                  {/* Milestone Content Card */}
                  <div
                    className="transition-opacity duration-500 ease-out"
                    style={{ opacity: isActive ? 1 : 0.42 }}
                  >
                    {/* Mono Date Range */}
                    <p
                      className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.13em] mb-2.5 transition-colors duration-500"
                      style={{
                        color: isActive
                          ? isDark
                            ? chapter.dotColor
                            : 'var(--text-primary)'
                          : 'var(--text-tertiary)',
                      }}
                    >
                      {chapter.dateRange}
                    </p>

                    {/* Role / Milestone Heading */}
                    <h3
                      className="font-semibold tracking-[-0.02em] leading-[1.2] text-[22px] sm:text-[26px]"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {chapter.role}
                    </h3>

                    {/* Organization Subtitle */}
                    <p
                      className="mt-1.5 text-[14px] sm:text-[15px] font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {chapter.organization}
                    </p>

                    {/* Verified Highlight Bullets */}
                    <ul className="mt-5 space-y-2.5 max-w-[56ch]">
                      {chapter.highlights.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2.5 text-[14.5px] sm:text-[15px] leading-[1.66]"
                          style={{
                            color: isDark ? '#CBD5E1' : '#3E424B',
                          }}
                        >
                          <span
                            className="shrink-0 select-none mt-[1px]"
                            style={{ color: isActive ? chapter.dotColor : 'var(--text-tertiary)' }}
                          >
                            &mdash;
                          </span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default StoryTimeline;
