import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  AudioWaveform,
  BarChart3,
  Bot,
  Briefcase,
  Calendar,
  Code2,
  Cpu,
  Database,
  GraduationCap,
  Keyboard,
  Layers,
  Lock,
  MessageSquare,
  Mic,
  MonitorSmartphone,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  WifiOff,
  type LucideIcon,
} from 'lucide-react';
import type { CapabilityIconKey, DoorConfig, DoorId } from '../data/portfolioData';

export interface DoorsShowcaseProps {
  doors: DoorConfig[];
  onEnterDoor: (doorId: DoorId) => void;
  portalState: 'idle' | 'entering' | 'inside' | 'exiting';
  portalDoorId: DoorId | null;
  onPortalEnterComplete: () => void;
  onPortalExitComplete: () => void;
  theme: 'light' | 'dark';
}

const CAPABILITY_ICONS: Record<CapabilityIconKey, LucideIcon> = {
  mic: Mic,
  'audio-waveform': AudioWaveform,
  bot: Bot,
  'message-square': MessageSquare,
  calendar: Calendar,
  layers: Layers,
  'shield-check': ShieldCheck,
  database: Database,
  'wifi-off': WifiOff,
  sparkles: Sparkles,
  'monitor-smartphone': MonitorSmartphone,
  keyboard: Keyboard,
  'qr-code': QrCode,
  cpu: Cpu,
  lock: Lock,
  briefcase: Briefcase,
  'graduation-cap': GraduationCap,
  'code-2': Code2,
  'bar-chart-3': BarChart3,
  printer: Printer,
};

type PortalVisualPhase =
  | 'idle'
  | 'enter-press'
  | 'enter-swing'
  | 'enter-zoom'
  | 'inside-void'
  | 'exit-void'
  | 'exit-pullback'
  | 'exit-close';

/**
 * Computes the untransformed center percentage of `child` relative to `ancestor`
 * using offsetParent traversal so active CSS scale transforms never skew measurements.
 */
function computeRelativeOrigin(child: HTMLElement | null, ancestor: HTMLElement | null): string {
  if (!child || !ancestor) return '50% 58%';

  let offsetX = 0;
  let offsetY = 0;
  let node: HTMLElement | null = child;

  while (node && node !== ancestor) {
    offsetX += node.offsetLeft;
    offsetY += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }

  // Fallback if offsetParent chain did not hit ancestor directly
  if (node !== ancestor) {
    const childRect = child.getBoundingClientRect();
    const ancestorRect = ancestor.getBoundingClientRect();
    if (ancestorRect.width > 0 && ancestorRect.height > 0) {
      const cx = ((childRect.left - ancestorRect.left + childRect.width * 0.5) / ancestorRect.width) * 100;
      const cy = ((childRect.top - ancestorRect.top + childRect.height * 0.54) / ancestorRect.height) * 100;
      return `${cx.toFixed(2)}% ${cy.toFixed(2)}%`;
    }
    return '50% 58%';
  }

  const stageWidth = ancestor.offsetWidth || 1;
  const stageHeight = ancestor.offsetHeight || 1;
  const cx = ((offsetX + child.offsetWidth * 0.5) / stageWidth) * 100;
  const cy = ((offsetY + child.offsetHeight * 0.54) / stageHeight) * 100;
  return `${cx.toFixed(2)}% ${cy.toFixed(2)}%`;
}

export const DoorsShowcase: React.FC<DoorsShowcaseProps> = ({
  doors,
  onEnterDoor,
  portalState,
  portalDoorId,
  onPortalEnterComplete,
  onPortalExitComplete,
  theme,
}) => {
  const isDark = theme === 'dark';

  const stageRef = useRef<HTMLDivElement | null>(null);
  const rowRef = useRef<HTMLDivElement | null>(null);
  const doorRefs = useRef<Partial<Record<DoorId, HTMLButtonElement | null>>>({});

  const [hoveredDoorId, setHoveredDoorId] = useState<DoorId | null>(null);
  const [selectedMobileDoorId, setSelectedMobileDoorId] = useState<DoorId | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  // Portal choreography state
  const [visualPhase, setVisualPhase] = useState<PortalVisualPhase>(() =>
    portalState === 'exiting' ? 'exit-void' : portalState === 'inside' ? 'inside-void' : 'idle'
  );
  const [zoomOrigin, setZoomOrigin] = useState<string>('50% 58%');

  // Panel horizontal anchor calculated directly against the hovered door on desktop
  const [panelPlacement, setPanelPlacement] = useState<{
    side: 'left' | 'right';
    offsetPx: number;
    maxWidthPx: number;
  } | null>(null);

  const onEnterCompleteRef = useRef(onPortalEnterComplete);
  const onExitCompleteRef = useRef(onPortalExitComplete);
  useEffect(() => {
    onEnterCompleteRef.current = onPortalEnterComplete;
    onExitCompleteRef.current = onPortalExitComplete;
  }, [onPortalEnterComplete, onPortalExitComplete]);

  // Track desktop breakpoint for spotlight choreography vs mobile tap preview
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handleChange = () => setIsDesktop(mq.matches);
    handleChange();
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Measure ideal panel placement beside the hovered door in the desktop hallway
  const updatePanelPlacement = useCallback(
    (doorId: DoorId | null) => {
      if (!doorId || !isDesktop || !rowRef.current) {
        setPanelPlacement(null);
        return;
      }

      const index = doors.findIndex((d) => d.id === doorId);
      const doorEl = doorRefs.current[doorId];
      if (index === -1 || !doorEl) {
        setPanelPlacement(null);
        return;
      }

      const rowWidth = rowRef.current.offsetWidth;
      const doorLeft = doorEl.offsetLeft;
      const doorWidth = doorEl.offsetWidth;
      const clearance = Math.min(48, Math.max(28, rowWidth * 0.035));

      if (index < 2) {
        // Doors 0 & 1 -> panel appears to the RIGHT
        const leftPx = doorLeft + doorWidth + clearance;
        const available = Math.max(260, rowWidth - leftPx - 8);
        setPanelPlacement({
          side: 'right',
          offsetPx: leftPx,
          maxWidthPx: Math.min(430, available),
        });
      } else {
        // Doors 2 & 3 -> panel appears to the LEFT
        const rightGapFromRightEdge = rowWidth - doorLeft + clearance;
        const available = Math.max(260, doorLeft - clearance - 8);
        setPanelPlacement({
          side: 'left',
          offsetPx: rightGapFromRightEdge,
          maxWidthPx: Math.min(430, available),
        });
      }
    },
    [doors, isDesktop]
  );

  useEffect(() => {
    updatePanelPlacement(hoveredDoorId);
    if (!hoveredDoorId) return;
    const onResize = () => updatePanelPlacement(hoveredDoorId);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [hoveredDoorId, updatePanelPlacement]);

  // Drive the 3D Portal Enter & Reverse Portal Exit choreography
  useLayoutEffect(() => {
    const timers: number[] = [];

    if (portalState === 'entering' && portalDoorId) {
      setHoveredDoorId(null);
      const origin = computeRelativeOrigin(doorRefs.current[portalDoorId] ?? null, stageRef.current);
      setZoomOrigin(origin);

      // Phase 1: Restore sibling doors & depress brass handle
      setVisualPhase('enter-press');

      // Phase 2: Swing clicked door leaf inward into #090B0F void
      timers.push(
        window.setTimeout(() => {
          setVisualPhase('enter-swing');
        }, 140)
      );

      // Phase 3: Camera dolly zoom centered directly on the open doorway
      timers.push(
        window.setTimeout(() => {
          setVisualPhase('enter-zoom');
        }, 320)
      );

      // Phase 4: Void settles & notify parent to mount CategoryView
      timers.push(
        window.setTimeout(() => {
          setVisualPhase('inside-void');
          onEnterCompleteRef.current();
        }, 900)
      );
    } else if (portalState === 'exiting' && portalDoorId) {
      setHoveredDoorId(null);
      const origin = computeRelativeOrigin(doorRefs.current[portalDoorId] ?? null, stageRef.current);
      setZoomOrigin(origin);

      // Mount immediately zoomed inside the open doorway with void curtain up
      setVisualPhase('exit-void');

      // Pull camera smoothly backward out through the doorway
      timers.push(
        window.setTimeout(() => {
          setVisualPhase('exit-pullback');
        }, 45)
      );

      // Swing door leaf shut as camera settles back in the hallway
      timers.push(
        window.setTimeout(() => {
          setVisualPhase('exit-close');
        }, 470)
      );

      // Complete exit transition back to interactive idle hallway
      timers.push(
        window.setTimeout(() => {
          setVisualPhase('idle');
          onExitCompleteRef.current();
        }, 910)
      );
    } else if (portalState === 'inside') {
      setHoveredDoorId(null);
      setVisualPhase('inside-void');
    } else {
      setVisualPhase('idle');
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [portalState, portalDoorId]);

  const isPortalBusy = portalState !== 'idle';
  const activeHoveredDoor =
    !isPortalBusy && isDesktop && hoveredDoorId
      ? doors.find((d) => d.id === hoveredDoorId) ?? null
      : null;

  const activeMobileDoor =
    !isPortalBusy && !isDesktop && selectedMobileDoorId
      ? doors.find((d) => d.id === selectedMobileDoorId) ?? null
      : null;

  // Derived camera scale & timing from visualPhase
  const isZoomedIn =
    visualPhase === 'enter-zoom' || visualPhase === 'inside-void' || visualPhase === 'exit-void';

  const cameraTransition =
    visualPhase === 'enter-zoom'
      ? { duration: 0.56, ease: [0.65, 0, 0.35, 1] as const }
      : visualPhase === 'exit-pullback'
        ? { duration: 0.56, ease: [0.22, 1, 0.36, 1] as const }
        : visualPhase === 'exit-void' || visualPhase === 'inside-void'
          ? { duration: 0 }
          : { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const };

  const showVoidCurtain =
    visualPhase === 'enter-zoom' || visualPhase === 'inside-void' || visualPhase === 'exit-void';

  const handleDoorClick = (doorId: DoorId) => {
    if (isPortalBusy) return;

    if (!isDesktop) {
      if (selectedMobileDoorId === doorId) {
        onEnterDoor(doorId);
      } else {
        setSelectedMobileDoorId(doorId);
      }
      return;
    }

    onEnterDoor(doorId);
  };

  const wallBg = isDark ? '#21262D' : '#DDD9CE';
  const baseboardTop = isDark ? '#2A303A' : '#CFCAC0';
  const baseboardBody = isDark ? '#1C2128' : '#C6C0B4';
  const floorBg = isDark ? '#171B20' : '#B9B3A5';
  const headingColor = isDark ? '#F4F5F7' : '#16181D';
  const subTextColor = isDark ? '#9AA2AE' : '#5D5951';
  const mutedTextColor = isDark ? '#6B7280' : '#7A756B';

  return (
    <section
      id="doors"
      aria-label="Interactive architectural doors showcase"
      className="relative min-h-[100svh] w-full overflow-hidden flex flex-col justify-between select-none"
      style={{ backgroundColor: wallBg }}
    >
      {/* Subtle architectural gallery ceiling wash & studio depth lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 72% 48% at 50% 8%, rgba(255, 255, 255, 0.055) 0%, transparent 72%), linear-gradient(180deg, rgba(12, 15, 20, 0.24) 0%, transparent 22%, rgba(9, 11, 15, 0.38) 100%)'
            : 'radial-gradient(ellipse 72% 48% at 50% 8%, rgba(255, 252, 244, 0.55) 0%, transparent 72%), linear-gradient(180deg, rgba(22, 24, 29, 0.04) 0%, transparent 25%, rgba(22, 24, 29, 0.09) 100%)',
        }}
      />

      {/* Camera Dolly Stage Wrapper — transforms seamlessly toward the opened doorway */}
      <motion.div
        ref={stageRef}
        className="relative z-10 flex-1 flex flex-col justify-between w-full will-change-transform"
        style={{ transformOrigin: zoomOrigin }}
        animate={{
          scale: isZoomedIn ? 6.5 : 1,
        }}
        transition={cameraTransition}
      >
        {/* Top Centered Editorial Headline */}
        <motion.div
          className="relative z-20 max-w-[1280px] w-full mx-auto px-5 sm:px-8 pt-24 sm:pt-28 lg:pt-24 pb-8 sm:pb-10 text-center"
          animate={{
            opacity: visualPhase === 'enter-zoom' || visualPhase === 'inside-void' ? 0 : 1,
          }}
          transition={{ duration: 0.25 }}
        >
          <p
            className="font-mono-tech text-[11px] uppercase tracking-[0.14em] mb-3"
            style={{ color: mutedTextColor }}
          >
            Four disciplines · One studio
          </p>
          <h2
            className="font-bold tracking-[-0.03em] leading-[1.08] mx-auto max-w-[740px]"
            style={{
              fontSize: 'clamp(2rem, 3.8vw, 3.5rem)',
              color: headingColor,
            }}
          >
            Magic happens behind the doors
          </h2>
          <p
            className="mt-3 text-[13px] sm:text-[14px] tracking-[-0.005em]"
            style={{ color: subTextColor }}
          >
            <span className="hidden lg:inline">
              Hover a door to preview &middot; Click to step inside
            </span>
            <span className="lg:hidden">
              Tap a door to inspect &middot; Open door to step inside
            </span>
          </p>
        </motion.div>

        {/* Architectural Doors Row + Hover Spotlight Capability Overlay */}
        <div className="relative z-20 flex-1 flex flex-col justify-end w-full">
          <div
            ref={rowRef}
            className="relative w-full max-w-[1180px] mx-auto px-5 sm:px-8"
            onMouseLeave={() => {
              if (isDesktop && !isPortalBusy) setHoveredDoorId(null);
            }}
          >
            {/* Doors Flex Row on Desktop / 2x2 Architectural Grid on Mobile & Tablet */}
            <div
              className="grid grid-cols-2 gap-x-5 gap-y-6 max-w-[440px] mx-auto lg:max-w-none lg:flex lg:items-end lg:justify-center lg:gap-[clamp(18px,3vw,44px)]"
            >
              {doors.map((door) => {
                const isPortalTarget = portalDoorId === door.id && isPortalBusy;
                const isHovered = !isPortalBusy && isDesktop && hoveredDoorId === door.id;
                const isSiblingDimmed =
                  !isPortalBusy && isDesktop && hoveredDoorId !== null && hoveredDoorId !== door.id;
                const isMobileSelected = !isDesktop && selectedMobileDoorId === door.id;

                // Determine 3D door leaf swing angle
                const isDoorOpen =
                  isPortalTarget &&
                  (visualPhase === 'enter-swing' ||
                    visualPhase === 'enter-zoom' ||
                    visualPhase === 'inside-void' ||
                    visualPhase === 'exit-void' ||
                    visualPhase === 'exit-pullback');

                // Determine brass lever depression angle
                const isHandlePressed =
                  isPortalTarget &&
                  (visualPhase === 'enter-press' ||
                    visualPhase === 'enter-swing' ||
                    visualPhase === 'enter-zoom');

                const handleAngle = isHandlePressed ? -14 : isHovered || isMobileSelected ? -8 : 0;

                const doorSwingTransition =
                  visualPhase === 'exit-void' || visualPhase === 'inside-void'
                    ? { duration: 0 }
                    : visualPhase === 'exit-close'
                      ? { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const }
                      : { duration: 0.46, ease: [0.32, 0.72, 0, 1] as const };

                return (
                  <motion.button
                    key={door.id}
                    ref={(el) => {
                      doorRefs.current[door.id] = el;
                    }}
                    type="button"
                    aria-label={`Open ${door.title} door`}
                    aria-pressed={isMobileSelected}
                    onMouseEnter={() => {
                      if (isDesktop && !isPortalBusy) setHoveredDoorId(door.id);
                    }}
                    onFocus={() => {
                      if (isDesktop && !isPortalBusy) setHoveredDoorId(door.id);
                    }}
                    onClick={() => handleDoorClick(door.id)}
                    animate={{
                      opacity: isSiblingDimmed ? 0 : 1,
                      scale: isSiblingDimmed ? 0.97 : 1,
                    }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className={`group relative w-full lg:w-[clamp(148px,15.5vw,216px)] aspect-[1/2.05] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E9CD7B] focus-visible:ring-offset-4 focus-visible:ring-offset-transparent rounded-t-[999px] rounded-b-[4px] ${
                      isSiblingDimmed ? 'pointer-events-none' : 'cursor-pointer'
                    }`}
                    style={{ zIndex: isPortalTarget ? 30 : isHovered ? 25 : 10 }}
                  >
                    {/* Ambient Spotlight Halo Behind Hovered / Selected Door */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-x-5 -inset-y-4 rounded-t-[999px] transition-opacity duration-300"
                      style={{
                        opacity: isHovered || isMobileSelected ? 1 : 0,
                        background: `radial-gradient(ellipse 68% 62% at 50% 45%, ${door.color}44 0%, transparent 74%)`,
                      }}
                    />

                    {/* Soft Floor Contact Occlusion Shadow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-[3px] left-[-6%] right-[-6%] h-[10px] rounded-full blur-[4px]"
                      style={{
                        background: isDark
                          ? 'rgba(0, 0, 0, 0.68)'
                          : 'rgba(22, 24, 29, 0.28)',
                      }}
                    />

                    {/* Outer Recessed Arched Doorframe Casing */}
                    <div
                      className="relative w-full h-full rounded-t-[999px] rounded-b-[3px] pt-[9px] px-[9px] pb-0 overflow-hidden"
                      style={{
                        background: isDark
                          ? 'linear-gradient(180deg, #434B56 0%, #343B44 55%, #2A3038 100%)'
                          : 'linear-gradient(180deg, #525760 0%, #3E434C 55%, #30343C 100%)',
                        boxShadow: isDark
                          ? 'inset 0 2px 3px rgba(255, 255, 255, 0.10), inset 0 -2px 6px rgba(0, 0, 0, 0.5), 0 18px 36px rgba(0, 0, 0, 0.44)'
                          : 'inset 0 2px 3px rgba(255, 255, 255, 0.14), inset 0 -2px 6px rgba(0, 0, 0, 0.35), 0 18px 34px rgba(22, 24, 29, 0.22)',
                      }}
                    >
                      {/* Inner Arched Step Molding Bevel */}
                      <div
                        className="relative w-full h-full rounded-t-[999px] rounded-b-[2px] pt-[4px] px-[4px] pb-0"
                        style={{
                          background: '#1E232A',
                          boxShadow: 'inset 0 3px 8px rgba(0, 0, 0, 0.65)',
                        }}
                      >
                        {/* 3D Perspective Doorway Cavity + Pitch-Black Room Interior (#090B0F) */}
                        <div
                          className="relative w-full h-full rounded-t-[999px] rounded-b-[1px] overflow-hidden"
                          style={{
                            perspective: '1200px',
                            background:
                              'radial-gradient(ellipse 80% 70% at 50% 42%, #11151D 0%, #090B0F 62%, #050609 100%)',
                            boxShadow:
                              'inset 4px 0 14px rgba(0, 0, 0, 0.88), inset -4px 0 14px rgba(0, 0, 0, 0.88), inset 0 8px 18px rgba(0, 0, 0, 0.9)',
                          }}
                        >
                          {/* Subtle Architectural Threshold Light Inside Dark Room */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-[18%] opacity-40"
                            style={{
                              background:
                                'linear-gradient(180deg, transparent 0%, rgba(255, 255, 255, 0.05) 100%)',
                            }}
                          />

                          {/* Hinged 3D Arched Beadboard Wooden Door Leaf */}
                          <motion.div
                            className="relative w-full h-full rounded-t-[999px] rounded-b-[1px] door-beadboard will-change-transform"
                            style={{
                              backgroundColor: door.color,
                              transformOrigin: 'left center',
                              transformStyle: 'preserve-3d',
                              backgroundImage: `
                                repeating-linear-gradient(
                                  90deg,
                                  rgba(255, 255, 255, 0.06) 0px,
                                  rgba(255, 255, 255, 0.06) 1px,
                                  transparent 1px,
                                  transparent 15px,
                                  ${door.grooveColor} 15px,
                                  ${door.grooveColor} 17px
                                ),
                                linear-gradient(
                                  180deg,
                                  rgba(255, 255, 255, 0.10) 0%,
                                  transparent 26%,
                                  rgba(0, 0, 0, 0.18) 100%
                                )
                              `,
                              boxShadow:
                                'inset 1px 1px 0 rgba(255, 255, 255, 0.18), inset -2px 0 4px rgba(0, 0, 0, 0.28)',
                            }}
                            animate={{
                              rotateY: isDoorOpen ? 78 : 0,
                              filter: isDoorOpen ? 'brightness(0.72)' : 'brightness(1)',
                            }}
                            transition={doorSwingTransition}
                          >
                            {/* Arched Inner Recessed Architectural Panel Trim */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-[11%] top-[8%] bottom-[9%] rounded-t-[999px] rounded-b-[2px]"
                              style={{
                                border: '1px solid rgba(0, 0, 0, 0.22)',
                                boxShadow:
                                  'inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 1px 0 rgba(255, 255, 255, 0.08)',
                              }}
                            />

                            {/* Lower Architectural Kick-Panel Rail Line */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-[11%] bottom-[24%] h-[1px]"
                              style={{
                                background: 'rgba(0, 0, 0, 0.24)',
                                boxShadow: '0 1px 0 rgba(255, 255, 255, 0.10)',
                              }}
                            />

                            {/* Left Edge Brass Hinge Knuckles */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute left-[1px] top-[34%] w-[4px] h-[16px] rounded-r-[2px] brass-surface opacity-85"
                            />
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute left-[1px] bottom-[20%] w-[4px] h-[16px] rounded-r-[2px] brass-surface opacity-85"
                            />

                            {/* Brushed-Brass Engraved Nameplate Plaque */}
                            <div
                              className="brass-plaque absolute left-1/2 -translate-x-1/2 top-[26%] w-[70%] min-h-[30px] sm:min-h-[34px] px-2 py-1 rounded-[3px] flex items-center justify-center"
                            >
                              {/* 4 Corner Brass Pin Dots */}
                              <span
                                aria-hidden="true"
                                className="absolute top-[3px] left-[3px] w-[2.5px] h-[2.5px] rounded-full bg-[#4A3812]/80 shadow-[0_0.5px_0_rgba(255,244,204,0.6)]"
                              />
                              <span
                                aria-hidden="true"
                                className="absolute top-[3px] right-[3px] w-[2.5px] h-[2.5px] rounded-full bg-[#4A3812]/80 shadow-[0_0.5px_0_rgba(255,244,204,0.6)]"
                              />
                              <span
                                aria-hidden="true"
                                className="absolute bottom-[3px] left-[3px] w-[2.5px] h-[2.5px] rounded-full bg-[#4A3812]/80 shadow-[0_0.5px_0_rgba(255,244,204,0.6)]"
                              />
                              <span
                                aria-hidden="true"
                                className="absolute bottom-[3px] right-[3px] w-[2.5px] h-[2.5px] rounded-full bg-[#4A3812]/80 shadow-[0_0.5px_0_rgba(255,244,204,0.6)]"
                              />

                              <span className="font-mono-tech text-[8.5px] sm:text-[9.5px] lg:text-[10px] font-bold uppercase tracking-[0.11em] text-center leading-[1.15] truncate">
                                {door.plaque}
                              </span>
                            </div>

                            {/* 3D Brushed-Brass Lever Handle + Keyhole Escutcheon */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute right-[10%] top-[57%] flex flex-col items-center"
                            >
                              {/* Vertical Brass Escutcheon Backplate */}
                              <div className="relative w-[12px] sm:w-[14px] h-[36px] sm:h-[42px] rounded-full brass-surface flex flex-col items-center justify-between py-[4px]">
                                {/* Top Pin */}
                                <span className="w-[2px] h-[2px] rounded-full bg-[#4A3812]/70" />
                                {/* Keyhole Slot */}
                                <div className="flex flex-col items-center mb-[3px]">
                                  <span className="w-[3.5px] h-[3.5px] rounded-full bg-[#241B07]" />
                                  <span className="w-[2px] h-[5px] -mt-[1px] rounded-b-[1px] bg-[#241B07]" />
                                </div>
                              </div>

                              {/* Pivoting 3D Brass Lever */}
                              <motion.div
                                className="absolute top-[7px] right-[3px] w-[24px] sm:w-[28px] h-[6px] sm:h-[7px] rounded-full brass-handle"
                                style={{ transformOrigin: '85% 50%' }}
                                animate={{ rotate: handleAngle }}
                                transition={{
                                  type: 'spring',
                                  stiffness: 380,
                                  damping: 20,
                                }}
                              >
                                {/* Rose Cap Highlight */}
                                <span className="absolute right-[1px] top-1/2 -translate-y-1/2 w-[8px] h-[8px] rounded-full brass-surface border border-[#FFF4CC]/60" />
                              </motion.div>
                            </div>
                          </motion.div>
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Desktop Hover Spotlight Service Breakdown Panel */}
            <AnimatePresence mode="wait">
              {activeHoveredDoor && panelPlacement && (
                <motion.div
                  key={activeHoveredDoor.id}
                  initial={{
                    opacity: 0,
                    x: panelPlacement.side === 'right' ? 22 : -22,
                  }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{
                    opacity: 0,
                    x: panelPlacement.side === 'right' ? 14 : -14,
                    transition: { duration: 0.18 },
                  }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none hidden lg:flex flex-col justify-center absolute top-1/2 -translate-y-1/2 z-30"
                  style={
                    panelPlacement.side === 'right'
                      ? {
                          left: `${panelPlacement.offsetPx}px`,
                          width: `${panelPlacement.maxWidthPx}px`,
                        }
                      : {
                          right: `${panelPlacement.offsetPx}px`,
                          width: `${panelPlacement.maxWidthPx}px`,
                        }
                  }
                >
                  <div className="space-y-4">
                    {/* Door Color Dot + Category Title + Mono Tagline */}
                    <div>
                      <div className="flex items-center gap-2.5 mb-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{
                            backgroundColor: activeHoveredDoor.color,
                            boxShadow: `0 0 12px ${activeHoveredDoor.color}`,
                          }}
                        />
                        <span
                          className="font-mono-tech text-[10.5px] uppercase tracking-[0.13em]"
                          style={{ color: mutedTextColor }}
                        >
                          {activeHoveredDoor.tagline}
                        </span>
                      </div>
                      <h3
                        className="text-[26px] xl:text-[30px] font-bold tracking-[-0.025em] leading-[1.12]"
                        style={{ color: headingColor }}
                      >
                        {activeHoveredDoor.title}
                      </h3>
                    </div>

                    {/* 5 Staggered Capability Rows */}
                    <ul className="space-y-2.5 pt-1">
                      {activeHoveredDoor.capabilities.map((cap, idx) => {
                        const IconComp = CAPABILITY_ICONS[cap.icon];
                        return (
                          <motion.li
                            key={cap.label}
                            initial={{ opacity: 0, x: panelPlacement.side === 'right' ? 12 : -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              delay: 0.04 + idx * 0.045,
                              duration: 0.3,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="flex items-center gap-3"
                          >
                            <span
                              className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 border"
                              style={{
                                borderColor: isDark
                                  ? 'rgba(255, 255, 255, 0.16)'
                                  : 'rgba(22, 24, 29, 0.16)',
                                backgroundColor: isDark
                                  ? 'rgba(255, 255, 255, 0.04)'
                                  : 'rgba(255, 255, 255, 0.45)',
                                color: isDark ? '#E5E7EB' : '#16181D',
                              }}
                            >
                              <IconComp className="w-3.5 h-3.5" strokeWidth={1.65} />
                            </span>
                            <span
                              className="text-[14px] leading-[1.35] font-medium"
                              style={{ color: isDark ? '#D1D5DB' : '#2C2F36' }}
                            >
                              {cap.label}
                            </span>
                          </motion.li>
                        );
                      })}
                    </ul>

                    {/* Subtle Step Inside Cue */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.28, duration: 0.25 }}
                      className="pt-2 inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em]"
                      style={{ color: isDark ? '#E9CD7B' : '#855F16' }}
                    >
                      <span>Step inside</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                    </motion.div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile / Tablet Tap Preview Sheet Below the 2x2 Door Grid */}
          <AnimatePresence mode="wait">
            {activeMobileDoor && (
              <motion.div
                key={activeMobileDoor.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="lg:hidden relative z-30 max-w-[460px] w-full mx-auto px-5 mt-6 mb-5"
              >
                <div
                  className="rounded-2xl p-5 border backdrop-blur-md"
                  style={{
                    backgroundColor: isDark
                      ? 'rgba(26, 30, 38, 0.92)'
                      : 'rgba(250, 249, 245, 0.92)',
                    borderColor: isDark
                      ? 'rgba(255, 255, 255, 0.12)'
                      : 'rgba(22, 24, 29, 0.12)',
                    boxShadow: isDark
                      ? '0 18px 40px rgba(0, 0, 0, 0.45)'
                      : '0 18px 36px rgba(22, 24, 29, 0.12)',
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p
                        className="font-mono-tech text-[10px] uppercase tracking-[0.12em] mb-1"
                        style={{ color: mutedTextColor }}
                      >
                        {activeMobileDoor.tagline}
                      </p>
                      <h3
                        className="text-[20px] font-bold tracking-[-0.02em]"
                        style={{ color: headingColor }}
                      >
                        {activeMobileDoor.title}
                      </h3>
                    </div>
                    <span
                      className="w-3 h-3 rounded-full mt-1.5 shrink-0"
                      style={{ backgroundColor: activeMobileDoor.color }}
                    />
                  </div>

                  <ul className="mt-3.5 space-y-2">
                    {activeMobileDoor.capabilities.map((cap) => {
                      const IconComp = CAPABILITY_ICONS[cap.icon];
                      return (
                        <li key={cap.label} className="flex items-center gap-2.5">
                          <span
                            className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 border"
                            style={{
                              borderColor: isDark
                                ? 'rgba(255, 255, 255, 0.14)'
                                : 'rgba(22, 24, 29, 0.14)',
                              color: headingColor,
                            }}
                          >
                            <IconComp className="w-3 h-3" strokeWidth={1.7} />
                          </span>
                          <span
                            className="text-[13px] leading-[1.35]"
                            style={{ color: subTextColor }}
                          >
                            {cap.label}
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  <button
                    type="button"
                    onClick={() => onEnterDoor(activeMobileDoor.id)}
                    className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-full py-2.5 px-5 text-[13px] font-semibold transition-transform active:scale-[0.98] cursor-pointer"
                    style={{
                      backgroundColor: isDark ? '#F4F5F7' : '#181B20',
                      color: isDark ? '#14171D' : '#FAF9F5',
                    }}
                  >
                    <span>Open Door</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Realistic Horizontal Architectural Skirting / Baseboard Molding + Floor Strip */}
          <div aria-hidden="true" className="relative w-full pointer-events-none -mt-[2px]">
            {/* Top Molding Lip */}
            <div
              className="w-full h-[6px]"
              style={{
                backgroundColor: baseboardTop,
                boxShadow: isDark
                  ? 'inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 -2px 8px rgba(0, 0, 0, 0.25)'
                  : 'inset 0 1px 0 rgba(255, 255, 255, 0.55), 0 -2px 6px rgba(22, 24, 29, 0.08)',
              }}
            />
            {/* Main Skirting Board */}
            <div
              className="w-full h-[22px] sm:h-[26px]"
              style={{
                background: `linear-gradient(180deg, ${baseboardBody} 0%, ${floorBg} 100%)`,
                borderBottom: isDark
                  ? '1px solid rgba(0, 0, 0, 0.65)'
                  : '1px solid rgba(22, 24, 29, 0.14)',
              }}
            />
            {/* Subtle Floor Plane Strip */}
            <div
              className="w-full h-[30px] sm:h-[38px]"
              style={{
                background: isDark
                  ? 'linear-gradient(180deg, #171B20 0%, #12151A 100%)'
                  : 'linear-gradient(180deg, #B9B3A5 0%, #AEA798 100%)',
                boxShadow: 'inset 0 6px 14px rgba(0, 0, 0, 0.22)',
              }}
            />
          </div>
        </div>
      </motion.div>

      {/* Pitch-Black #090B0F Portal Void Overlay for Seamless Entry / Exit Handoff */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40"
        style={{ backgroundColor: '#090B0F' }}
        initial={false}
        animate={{ opacity: showVoidCurtain ? 1 : 0 }}
        transition={
          visualPhase === 'enter-zoom'
            ? { duration: 0.26, delay: 0.3, ease: 'easeInOut' }
            : visualPhase === 'exit-void' || visualPhase === 'inside-void'
              ? { duration: 0 }
              : { duration: 0.24, ease: 'easeOut' }
        }
      />
    </section>
  );
};

export default DoorsShowcase;
