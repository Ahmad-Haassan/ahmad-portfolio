import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export interface PullCordSwitchProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const SVG_WIDTH = 96;
const SVG_HEIGHT = 240;
const ANCHOR_X = 48;
const REST_LENGTH = 132;
const PULL_THRESHOLD = 22;
const MAX_STRETCH = 56;

interface CordRenderState {
  tipX: number;
  tipY: number;
  cx: number;
  cy: number;
  bobAngle: number;
  isPulling: boolean;
  armed: boolean;
}

export function PullCordSwitch({ theme, onToggleTheme }: PullCordSwitchProps) {
  const uid = useId().replace(/:/g, '');
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const [renderState, setRenderState] = useState<CordRenderState>({
    tipX: ANCHOR_X,
    tipY: REST_LENGTH,
    cx: ANCHOR_X,
    cy: REST_LENGTH * 0.55,
    bobAngle: 0,
    isPulling: false,
    armed: false,
  });

  // Mutable physics state for 60fps damped pendulum + elastic spring loop
  const phys = useRef({
    stretch: 0,
    vy: 0,
    sway: 0,
    vx: 0,
    bend: 0,
    vb: 0,
    dragging: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    maxMove: 0,
    toggledDuringDrag: false,
    rafId: 0,
    lastTime: 0,
  });

  const onToggleRef = useRef(onToggleTheme);
  useEffect(() => {
    onToggleRef.current = onToggleTheme;
  }, [onToggleTheme]);

  const computeRender = useCallback((): CordRenderState => {
    const p = phys.current;
    const tipX = ANCHOR_X + p.sway;
    const tipY = REST_LENGTH + p.stretch;
    const cx = ANCHOR_X + p.sway * 0.44 + p.bend;
    const cy = tipY * 0.54;
    const dx = tipX - cx;
    const dy = Math.max(20, tipY - cy);
    const bobAngle = Math.atan2(dx, dy) * (-180 / Math.PI) * 0.72;

    return {
      tipX,
      tipY,
      cx,
      cy,
      bobAngle,
      isPulling: p.dragging,
      armed: p.stretch >= PULL_THRESHOLD,
    };
  }, []);

  const ensureLoop = useCallback(() => {
    const p = phys.current;
    if (p.rafId !== 0) return;

    p.lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - p.lastTime) / 1000));
      p.lastTime = now;

      if (!p.dragging) {
        // Vertical spring snap-back
        const kY = 360;
        const cY = 17;
        const ay = -kY * p.stretch - cY * p.vy;
        p.vy += ay * dt;
        p.stretch += p.vy * dt;

        // Horizontal pendulum harmonic oscillator (~950ms natural decay)
        const kX = 128;
        const cX = 4.6;
        const ax = -kX * p.sway - cX * p.vx;
        p.vx += ax * dt;
        p.sway += p.vx * dt;

        // Mid-cord whip curvature coupled to horizontal velocity
        const targetBend = -p.vx * 0.055;
        const kB = 220;
        const cB = 11;
        const ab = kB * (targetBend - p.bend) - cB * p.vb;
        p.vb += ab * dt;
        p.bend += p.vb * dt;
      } else {
        // Gentle whip settling while dragging
        p.bend += (0 - p.bend) * Math.min(1, dt * 14);
      }

      setRenderState(computeRender());

      const energy =
        Math.abs(p.stretch) +
        Math.abs(p.vy) * 0.05 +
        Math.abs(p.sway) +
        Math.abs(p.vx) * 0.05 +
        Math.abs(p.bend) +
        Math.abs(p.vb) * 0.05;

      if (!p.dragging && energy < 0.08) {
        p.stretch = 0;
        p.vy = 0;
        p.sway = 0;
        p.vx = 0;
        p.bend = 0;
        p.vb = 0;
        p.rafId = 0;
        setRenderState(computeRender());
        return;
      }

      p.rafId = window.requestAnimationFrame(step);
    };

    p.rafId = window.requestAnimationFrame(step);
  }, [computeRender]);

  // Subtle scroll-velocity inertia sway
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let lastTs = performance.now();

    const onScroll = () => {
      const p = phys.current;
      if (p.dragging) return;
      const now = performance.now();
      const dt = Math.max(8, now - lastTs);
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      lastTs = now;

      const vel = dy / dt; // px per ms
      const impulse = Math.max(-22, Math.min(22, vel * 9.5));
      if (Math.abs(impulse) > 0.6) {
        p.vx += impulse;
        ensureLoop();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (phys.current.rafId !== 0) {
        window.cancelAnimationFrame(phys.current.rafId);
      }
    };
  }, [ensureLoop]);

  const triggerClickPull = useCallback(() => {
    const p = phys.current;
    // Animate quick downward tug + crisp pendulum release
    p.stretch = 30;
    p.vy = 110;
    p.vx += (Math.random() > 0.5 ? 1 : -1) * 185;
    p.vb += (Math.random() > 0.5 ? -1 : 1) * 95;
    ensureLoop();

    window.setTimeout(() => {
      onToggleRef.current();
    }, 95);
  }, [ensureLoop]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const p = phys.current;
    p.dragging = true;
    p.pointerId = e.pointerId;
    p.startX = e.clientX;
    p.startY = e.clientY;
    p.maxMove = 0;
    p.toggledDuringDrag = false;
    p.vy = 0;
    p.vx = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    ensureLoop();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const p = phys.current;
    if (!p.dragging || e.pointerId !== p.pointerId) return;

    const dx = e.clientX - p.startX;
    const dy = e.clientY - p.startY;
    p.maxMove = Math.max(p.maxMove, Math.hypot(dx, dy));

    // Elastic rubber-band resistance for downward pull
    const rawStretch = Math.max(-6, dy);
    const elasticStretch =
      rawStretch <= PULL_THRESHOLD
        ? rawStretch
        : PULL_THRESHOLD + (rawStretch - PULL_THRESHOLD) * 0.55;
    p.stretch = Math.min(MAX_STRETCH, elasticStretch);
    p.sway = Math.max(-30, Math.min(30, dx * 0.42));
  };

  const finishPointer = (e: React.PointerEvent<HTMLButtonElement>, cancelled = false) => {
    const p = phys.current;
    if (!p.dragging || e.pointerId !== p.pointerId) return;

    p.dragging = false;
    p.pointerId = -1;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (cancelled) {
      ensureLoop();
      return;
    }

    const wasClick = p.maxMove < 8;
    const pulledEnough = p.stretch >= PULL_THRESHOLD;

    if (wasClick) {
      triggerClickPull();
    } else if (pulledEnough) {
      // Snap back with realistic horizontal pendulum whip
      const whipDir = p.sway >= 0 ? -1 : 1;
      p.vx = whipDir * (190 + Math.min(100, Math.abs(p.sway) * 4));
      p.vb = -whipDir * 110;
      p.vy = -120;
      onToggleRef.current();
      ensureLoop();
    } else {
      // Short tug below threshold: small playful sway without toggling
      p.vx += (p.sway >= 0 ? -1 : 1) * 65;
      ensureLoop();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerClickPull();
    }
  };

  const pathD = `M ${ANCHOR_X},0 Q ${renderState.cx.toFixed(2)},${renderState.cy.toFixed(2)} ${renderState.tipX.toFixed(2)},${renderState.tipY.toFixed(2)}`;
  const tooltipLabel = theme === 'light' ? 'Pull for dark mode' : 'Pull for light mode';

  return (
    <div
      data-pull-cord="true"
      className="no-print fixed top-[56px] right-5 md:right-8 z-[60] pointer-events-none select-none"
      style={{ width: 0, height: 0 }}
    >
      <div
        className="relative"
        style={{ width: SVG_WIDTH, height: SVG_HEIGHT, transform: `translateX(-${ANCHOR_X}px)` }}
      >
      {/* Interactive SVG Cord & Brushed Brass Teardrop Bob */}
      <svg
        width={SVG_WIDTH}
        height={SVG_HEIGHT}
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        className="overflow-visible block pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`brass-bob-${uid}`} x1="18%" y1="8%" x2="88%" y2="92%">
            <stop offset="0%" stopColor="#FFF4CC" />
            <stop offset="28%" stopColor="#E9CD7B" />
            <stop offset="68%" stopColor="#C69F47" />
            <stop offset="100%" stopColor="#977428" />
          </linearGradient>

          <linearGradient id={`brass-collar-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#977428" />
            <stop offset="35%" stopColor="#FFF4CC" />
            <stop offset="65%" stopColor="#E9CD7B" />
            <stop offset="100%" stopColor="#85621E" />
          </linearGradient>

          <filter id={`bob-shadow-${uid}`} x="-60%" y="-40%" width="220%" height="220%">
            <feDropShadow
              dx="0"
              dy="4"
              stdDeviation="3.2"
              floodColor="#000000"
              floodOpacity={theme === 'dark' ? 0.55 : 0.28}
            />
          </filter>
        </defs>

        {/* Ceiling / Navbar Brass Anchor Grommet */}
        <rect
          x={ANCHOR_X - 5}
          y={0}
          width={10}
          height={4}
          rx={1.5}
          fill={`url(#brass-collar-${uid})`}
        />

        {/* Flexible Quadratic Bézier Metallic Cord */}
        <path
          d={pathD}
          fill="none"
          stroke="var(--cord-stroke)"
          strokeWidth={1.7}
          strokeLinecap="round"
        />
        {/* Subtle beaded chain specular texture */}
        <path
          d={pathD}
          fill="none"
          stroke={theme === 'dark' ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.65)'}
          strokeWidth={1.2}
          strokeDasharray="1.4 3.4"
          strokeLinecap="round"
        />

        {/* Brushed Brass Acorn / Teardrop Pull Weight */}
        <g
          transform={`translate(${renderState.tipX.toFixed(2)}, ${renderState.tipY.toFixed(2)}) rotate(${renderState.bobAngle.toFixed(2)})`}
          filter={`url(#bob-shadow-${uid})`}
        >
          {/* Small top eyelet ring */}
          <circle
            cx={0}
            cy={1}
            r={2.3}
            fill="none"
            stroke={`url(#brass-collar-${uid})`}
            strokeWidth={1.5}
          />
          {/* Turned brass neck collar */}
          <rect
            x={-3.4}
            y={3}
            width={6.8}
            height={3.2}
            rx={1.4}
            fill={`url(#brass-collar-${uid})`}
          />
          {/* Contoured brushed-brass acorn / teardrop body */}
          <path
            d="M -4.2,6.2 C -6.2,10.2 -6.4,17.2 -4.2,21.5 C -2.8,24.2 -1.2,25.5 0,25.8 C 1.2,25.5 2.8,24.2 4.2,21.5 C 6.4,17.2 6.2,10.2 4.2,6.2 Z"
            fill={`url(#brass-bob-${uid})`}
            stroke={renderState.armed ? '#FFF4CC' : 'rgba(120, 88, 22, 0.45)'}
            strokeWidth={renderState.armed ? 0.9 : 0.6}
          />
          {/* Crisp machined specular highlight */}
          <path
            d="M -2.5,8.5 C -3.6,12.2 -3.6,16.8 -2.1,20.2"
            fill="none"
            stroke="#FFF8DC"
            strokeOpacity={0.72}
            strokeWidth={1.15}
            strokeLinecap="round"
          />
          {/* Turned equatorial groove */}
          <path
            d="M -4.8,9.8 Q 0,11.1 4.8,9.8"
            fill="none"
            stroke="#7A5A1B"
            strokeOpacity={0.42}
            strokeWidth={0.75}
          />
          {/* Bottom brass finial dot */}
          <circle cx={0} cy={26.2} r={1.4} fill="#C69F47" />
        </g>
      </svg>

      {/* Accessible Interactive Hit Target tracking the brass bob */}
      <button
        type="button"
        role="switch"
        aria-checked={theme === 'dark'}
        aria-label={theme === 'light' ? 'Pull cord to enable dark mode' : 'Pull cord to enable light mode'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishPointer(e, false)}
        onPointerCancel={(e) => finishPointer(e, true)}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={[
          'pointer-events-auto absolute -translate-x-1/2 w-12 h-14 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C69F47]/70 touch-none',
          renderState.isPulling ? 'cursor-grabbing' : 'cursor-grab',
        ].join(' ')}
        style={{
          left: `${renderState.tipX}px`,
          top: `${renderState.tipY - 10}px`,
        }}
      >
        <span className="sr-only">{tooltipLabel}</span>

        {/* Hover / Focus Tooltip Pill */}
        <AnimatePresence>
          {(hovered || focused) && !renderState.isPulling && (
            <motion.span
              initial={{ opacity: 0, x: 6, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 4, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute right-full mr-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-mono-tech text-[10.5px] tracking-[0.02em] whitespace-nowrap shadow-md"
            >
              {tooltipLabel}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      </div>
    </div>
  );
}
