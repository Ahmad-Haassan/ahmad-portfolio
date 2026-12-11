import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Lenis from 'lenis';
import { DOORS, TIMELINE, type DoorId } from './data/portfolioData';
import { Navbar } from './components/Navbar';
import { PullCordSwitch } from './components/PullCordSwitch';
import { HeroSection } from './components/HeroSection';
import { DoorsShowcase } from './components/DoorsShowcase';
import { CategoryView } from './components/CategoryView';
import { StoryTimeline } from './components/StoryTimeline';
import { FooterCta } from './components/FooterCta';
import { ContactModal } from './components/ContactModal';
import { CvModal } from './components/CvModal';

type ThemeMode = 'light' | 'dark';
type PortalState = 'idle' | 'entering' | 'inside' | 'exiting';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') return attr;
  const saved = window.localStorage.getItem('ahmad-studio-theme');
  if (saved === 'dark' || saved === 'light') return saved;
  return 'light';
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [portalState, setPortalState] = useState<PortalState>('idle');
  const [portalDoorId, setPortalDoorId] = useState<DoorId | null>(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isCvOpen, setIsCvOpen] = useState(false);
  const [isVeilActive, setIsVeilActive] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  // Sync theme to document root & localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem('ahmad-studio-theme', theme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [theme]);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis during modals or 3D portal transition
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isContactOpen || isCvOpen || portalState === 'entering' || portalState === 'exiting') {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isContactOpen, isCvOpen, portalState]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const scrollToElement = useCallback((id: string, immediate = false) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { immediate, offset: 0 });
    } else {
      target.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
    }
  }, []);

  const scrollToTop = useCallback((immediate = false) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate });
    } else {
      window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
    }
  }, []);

  const handleEnterDoor = useCallback(
    (doorId: DoorId) => {
      if (portalState === 'entering' || portalState === 'exiting') return;

      // If already inside another door, switch cleanly to the new door
      if (portalState === 'inside') {
        if (portalDoorId === doorId) {
          scrollToTop();
          return;
        }
        setPortalDoorId(doorId);
        scrollToTop(true);
        return;
      }

      // Ensure the doors hallway is centered before zooming through
      const doorsEl = document.getElementById('doors');
      if (doorsEl) {
        const rect = doorsEl.getBoundingClientRect();
        const isOffScreen = Math.abs(rect.top) > window.innerHeight * 0.35;
        if (isOffScreen) {
          scrollToElement('doors', true);
        }
      }

      setPortalDoorId(doorId);
      setPortalState('entering');
    },
    [portalDoorId, portalState, scrollToElement, scrollToTop],
  );

  const handlePortalEnterComplete = useCallback(() => {
    setPortalState('inside');
    window.requestAnimationFrame(() => {
      scrollToTop(true);
    });
  }, [scrollToTop]);

  const handleBackToDoors = useCallback(() => {
    if (portalState !== 'inside') return;
    setIsVeilActive(true);
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);

    exitTimerRef.current = window.setTimeout(() => {
      setPortalState('exiting');
      window.requestAnimationFrame(() => {
        scrollToElement('doors', true);
        setIsVeilActive(false);
      });
    }, 190);
  }, [portalState, scrollToElement]);

  const handlePortalExitComplete = useCallback(() => {
    setPortalState('idle');
    setPortalDoorId(null);
  }, []);

  const handleNavigateHome = useCallback(() => {
    if (portalState === 'inside') {
      setPortalState('idle');
      setPortalDoorId(null);
      window.requestAnimationFrame(() => scrollToTop(true));
      return;
    }
    scrollToTop();
  }, [portalState, scrollToTop]);

  const handleScrollToSection = useCallback(
    (sectionId: 'doors' | 'story' | 'contact') => {
      if (portalState === 'inside') {
        setPortalState('idle');
        setPortalDoorId(null);
        window.requestAnimationFrame(() => {
          window.setTimeout(() => scrollToElement(sectionId), 60);
        });
        return;
      }
      scrollToElement(sectionId);
    },
    [portalState, scrollToElement],
  );

  const activeDoorConfig = useMemo(
    () => DOORS.find((d) => d.id === portalDoorId) ?? null,
    [portalDoorId],
  );

  const isInsideDoor = portalState === 'inside' && activeDoorConfig !== null;

  return (
    <div className="theme-transition min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[#C69F47]/30 selection:text-[var(--text-primary)]">
      {/* Persistent Top Navigation Chrome */}
      <Navbar
        activeDoor={isInsideDoor ? activeDoorConfig.id : null}
        onNavigateHome={handleNavigateHome}
        onSelectDoor={handleEnterDoor}
        onScrollToSection={handleScrollToSection}
        onOpenCv={() => setIsCvOpen(true)}
        theme={theme}
      />

      {/* Signature Hanging Brass Pull-Cord Light/Dark Switch */}
      <PullCordSwitch theme={theme} onToggleTheme={handleToggleTheme} />

      {/* Main Content or Inside-the-Door Category Showcase */}
      <AnimatePresence mode="wait">
        {isInsideDoor ? (
          <motion.main
            key={`door-view-${activeDoorConfig.id}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="min-h-screen"
          >
            <CategoryView
              door={activeDoorConfig}
              onBackToDoors={handleBackToDoors}
              onOpenCvModal={() => setIsCvOpen(true)}
              onStartProject={() => setIsContactOpen(true)}
              theme={theme}
            />
            <FooterCta
              onStartProject={() => setIsContactOpen(true)}
              onSelectDoor={handleEnterDoor}
              onNavigateHome={handleNavigateHome}
              onScrollToSection={handleScrollToSection}
              onOpenCv={() => setIsCvOpen(true)}
            />
          </motion.main>
        ) : (
          <motion.main
            key="main-portfolio-canvas"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <HeroSection
              theme={theme}
              onStartProject={() => setIsContactOpen(true)}
              onSeeWork={() => handleScrollToSection('doors')}
              onOpenCv={() => setIsCvOpen(true)}
            />

            <div id="doors">
              <DoorsShowcase
                doors={DOORS}
                onEnterDoor={handleEnterDoor}
                portalState={portalState}
                portalDoorId={portalDoorId}
                onPortalEnterComplete={handlePortalEnterComplete}
                onPortalExitComplete={handlePortalExitComplete}
                theme={theme}
              />
            </div>

            <StoryTimeline chapters={TIMELINE} theme={theme} />

            <div id="contact">
              <FooterCta
                onStartProject={() => setIsContactOpen(true)}
                onSelectDoor={handleEnterDoor}
                onNavigateHome={handleNavigateHome}
                onScrollToSection={handleScrollToSection}
                onOpenCv={() => setIsCvOpen(true)}
              />
            </div>
          </motion.main>
        )}
      </AnimatePresence>

      {/* Brief #090B0F Void Veil for Reverse Portal Exit */}
      <AnimatePresence>
        {isVeilActive && (
          <motion.div
            key="portal-exit-veil"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none fixed inset-0 z-[80] bg-[#090B0F]"
          />
        )}
      </AnimatePresence>

      {/* Interactive Contact Drawer / Modal */}
      <ContactModal isOpen={isContactOpen} onClose={() => setIsContactOpen(false)} />

      {/* Verified LinkedIn + GitHub Printable CV Modal */}
      <CvModal isOpen={isCvOpen} onClose={() => setIsCvOpen(false)} />
    </div>
  );
}

export default App;
