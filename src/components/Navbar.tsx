import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Menu, X } from 'lucide-react';
import { DOORS, type DoorId } from '../data/portfolioData';

export interface NavbarProps {
  activeDoor: DoorId | null;
  onNavigateHome: () => void;
  onSelectDoor: (doorId: DoorId) => void;
  onScrollToSection: (sectionId: 'doors' | 'story' | 'contact') => void;
  onOpenCv: () => void;
  theme: 'light' | 'dark';
}

interface LahoreClock {
  time: string;
  date: string;
}

function getLahoreClock(now: Date): LahoreClock {
  const timeParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Karachi',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(now);

  const hour = timeParts.find((p) => p.type === 'hour')?.value ?? '12';
  const minute = timeParts.find((p) => p.type === 'minute')?.value ?? '00';
  const dayPeriod = (timeParts.find((p) => p.type === 'dayPeriod')?.value ?? 'am').toLowerCase();

  const dateParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Karachi',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).formatToParts(now);

  const day = dateParts.find((p) => p.type === 'day')?.value ?? '1';
  const month = dateParts.find((p) => p.type === 'month')?.value ?? 'January';
  const year = dateParts.find((p) => p.type === 'year')?.value ?? '2026';

  return {
    time: `${hour}:${minute}${dayPeriod}`,
    date: `${day} ${month}, ${year}`,
  };
}

export function Navbar({
  activeDoor,
  onNavigateHome,
  onSelectDoor,
  onScrollToSection,
  onOpenCv,
  theme,
}: NavbarProps) {
  const [clock, setClock] = useState<LahoreClock>(() => getLahoreClock(new Date()));
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const update = () => setClock(getLahoreClock(new Date()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleMobileAction = (action: () => void) => {
    setMobileOpen(false);
    action();
  };

  const navLinkClass = (isActive: boolean) =>
    [
      'relative text-[13px] font-medium tracking-[-0.01em] leading-none transition-opacity duration-200 cursor-pointer whitespace-nowrap',
      isActive
        ? 'text-[var(--text-primary)] opacity-100 underline decoration-2 underline-offset-[6px]'
        : 'text-[var(--text-primary)] opacity-65 hover:opacity-100',
    ].join(' ');

  return (
    <>
      <nav
        aria-label="Primary navigation"
        data-nav-theme={theme}
        className="no-print fixed top-0 inset-x-0 z-50 h-[56px] border-b border-[var(--border-subtle)] backdrop-blur-[14px]"
        style={{ backgroundColor: 'var(--nav-backdrop)' }}
      >
        <div className="h-full max-w-[1280px] mx-auto px-5 md:px-10 pr-12 md:pr-16 flex items-center justify-between gap-4">
          {/* Left: Desktop Links + Mobile Trigger */}
          <div className="flex items-center gap-4 lg:gap-6 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onNavigateHome}
              className="lg:hidden text-[13px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] cursor-pointer truncate"
            >
              Ahmad.
            </button>

            <div className="hidden lg:flex items-center gap-5 xl:gap-6">
              <button
                type="button"
                onClick={onNavigateHome}
                className={navLinkClass(activeDoor === null)}
                aria-current={activeDoor === null ? 'page' : undefined}
              >
                Home
              </button>

              {DOORS.map((door) => {
                const isActive = activeDoor === door.id;
                return (
                  <button
                    key={door.id}
                    type="button"
                    onClick={() => onSelectDoor(door.id)}
                    className={navLinkClass(isActive)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {door.navLabel}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => onScrollToSection('story')}
                className={navLinkClass(false)}
              >
                My story
              </button>

              <button
                type="button"
                onClick={() => onScrollToSection('contact')}
                className={navLinkClass(false)}
              >
                Contact
              </button>
            </div>
          </div>

          {/* Right: Live Local Time & Date Pill (Lahore, Asia/Karachi) */}
          <div
            className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full border border-[var(--border-subtle)] font-mono-tech text-[10.5px] sm:text-[11px] tracking-[0.01em] text-[var(--text-secondary)] shrink-0"
            style={{
              backgroundColor:
                theme === 'dark' ? 'rgba(31, 36, 45, 0.72)' : 'rgba(227, 224, 215, 0.65)',
            }}
            title="Live local time in Lahore, Pakistan (PKT · Asia/Karachi)"
          >
            <span className="text-[var(--text-tertiary)] hidden xs:inline sm:inline">
              Local time
            </span>
            <span className="font-medium text-[var(--text-primary)]">{clock.time}</span>
            <span className="hidden sm:inline text-[var(--border-strong)]" aria-hidden="true">
              |
            </span>
            <span className="hidden sm:inline text-[var(--text-secondary)]">{clock.date}</span>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="mobile-nav-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="no-print fixed inset-0 top-[56px] z-40 bg-black/40 backdrop-blur-[4px] lg:hidden"
            />
            <motion.div
              key="mobile-nav-panel"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="no-print fixed top-[56px] inset-x-0 z-50 lg:hidden border-b border-[var(--border-subtle)] backdrop-blur-[18px] shadow-xl"
              style={{ backgroundColor: 'var(--nav-backdrop)' }}
            >
              <div className="px-5 py-5 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => handleMobileAction(onNavigateHome)}
                  className={[
                    'w-full text-left px-3 py-2.5 rounded-lg text-[14px] font-medium transition-colors cursor-pointer flex items-center justify-between',
                    activeDoor === null
                      ? 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]/60',
                  ].join(' ')}
                >
                  <span>Home</span>
                  {activeDoor === null && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-primary)]" />
                  )}
                </button>

                <div className="pt-2 pb-1 px-3 text-[10px] font-mono-tech uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                  Doors
                </div>
                {DOORS.map((door) => {
                  const isActive = activeDoor === door.id;
                  return (
                    <button
                      key={door.id}
                      type="button"
                      onClick={() => handleMobileAction(() => onSelectDoor(door.id))}
                      className={[
                        'w-full text-left px-3 py-2.5 rounded-lg text-[14px] font-medium transition-colors cursor-pointer flex items-center justify-between',
                        isActive
                          ? 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]/60',
                      ].join(' ')}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: door.color }}
                        />
                        <span>{door.navLabel}</span>
                      </span>
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-primary)]" />
                      )}
                    </button>
                  );
                })}

                <div className="my-2 border-t border-[var(--border-subtle)]" />

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleMobileAction(() => onScrollToSection('story'))}
                    className="px-3 py-2.5 rounded-lg text-[13px] font-medium text-[var(--text-primary)] bg-[var(--bg-surface-muted)]/60 hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer text-left"
                  >
                    My story
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMobileAction(() => onScrollToSection('contact'))}
                    className="px-3 py-2.5 rounded-lg text-[13px] font-medium text-[var(--text-primary)] bg-[var(--bg-surface-muted)]/60 hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer text-left"
                  >
                    Contact
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleMobileAction(onOpenCv)}
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-[var(--border-strong)] text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Open Verified CV</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
