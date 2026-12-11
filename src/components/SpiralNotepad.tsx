import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';

export interface SpiralNotepadProps {
  roles: string[];
  onActiveIndexChange?: (index: number) => void;
}

const RING_COUNT = 14;
const AUTO_FLIP_MS = 3200;
const FLIP_DURATION_MS = 580;

function formatCounter(index: number, total: number): string {
  const current = String(index + 1).padStart(2, '0');
  const max = String(total).padStart(2, '0');
  return `${current} / ${max}`;
}

export function SpiralNotepad({ roles, onActiveIndexChange }: SpiralNotepadProps) {
  const uid = useId().replace(/:/g, '');
  const safeRoles = roles.length > 0 ? roles : ['AI Engineer'];
  const total = safeRoles.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [outgoingIndex, setOutgoingIndex] = useState<number | null>(null);
  const [flipKey, setFlipKey] = useState(0);
  const currentIndexRef = useRef(0);
  const onActiveIndexChangeRef = useRef(onActiveIndexChange);
  const flipTimeoutRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    onActiveIndexChangeRef.current = onActiveIndexChange;
  }, [onActiveIndexChange]);

  useEffect(() => {
    onActiveIndexChangeRef.current?.(currentIndexRef.current);
  }, []);

  const triggerFlip = useCallback(() => {
    const prev = currentIndexRef.current % total;
    const next = (prev + 1) % total;
    currentIndexRef.current = next;

    setOutgoingIndex(prev);
    setCurrentIndex(next);
    setFlipKey((k) => k + 1);
    onActiveIndexChangeRef.current?.(next);

    if (flipTimeoutRef.current !== null) {
      window.clearTimeout(flipTimeoutRef.current);
    }
    flipTimeoutRef.current = window.setTimeout(() => {
      setOutgoingIndex(null);
      flipTimeoutRef.current = null;
    }, FLIP_DURATION_MS + 30);
  }, [total]);

  const resetAutoCycle = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
    }
    intervalRef.current = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        triggerFlip();
      }
    }, AUTO_FLIP_MS);
  }, [triggerFlip]);

  useEffect(() => {
    if (total <= 1) return;
    resetAutoCycle();
    return () => {
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
      if (flipTimeoutRef.current !== null) window.clearTimeout(flipTimeoutRef.current);
    };
  }, [resetAutoCycle, total]);

  const handleManualFlip = () => {
    if (total <= 1) return;
    triggerFlip();
    resetAutoCycle();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleManualFlip();
    }
  };

  const rings = Array.from({ length: RING_COUNT }, (_, i) => i);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleManualFlip}
      onKeyDown={handleKeyDown}
      aria-label={`Role: ${safeRoles[currentIndex]}. Click to flip to next role.`}
      className="group relative inline-block select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C69F47] rounded-[12px] pt-3"
      style={{ transform: 'rotate(-2.5deg)' }}
    >
      {/* Main 3D Notepad Body */}
      <div
        className="relative"
        style={{
          width: 'clamp(296px, 43vw, 476px)',
          maxWidth: 'calc(100vw - 44px)',
          height: 'clamp(88px, 9.5vw, 118px)',
          perspective: '950px',
        }}
      >
        {/* Dark Cardboard Backplate Rim (gives crisp contrast in both Light & Dark themes) */}
        <div
          aria-hidden="true"
          className="absolute inset-x-[-2px] top-[2px] bottom-[-6px] rounded-[12px] bg-[#242730]/85 shadow-[0_22px_40px_-14px_rgba(0,0,0,0.42)]"
        />

        {/* Layered Stacked Paper Base + Active Seated Sheet (Always warm ivory #FAF9F5) */}
        <div className="notepad-paper-shadow relative w-full h-full rounded-[10px] bg-[#FAF9F5] border border-[#16181D]/10 overflow-hidden transition-transform duration-200 group-hover:translate-y-[-1px]">
          {/* Subtle top binding crease */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[20px] bg-gradient-to-b from-black/[0.045] to-transparent pointer-events-none"
          />

          {/* Punched Circular Holes Row */}
          <div
            aria-hidden="true"
            className="absolute inset-x-3.5 sm:inset-x-4 top-[7px] flex items-center justify-between pointer-events-none"
          >
            {rings.map((idx) => (
              <span
                key={`hole-base-${idx}`}
                className="w-[7px] h-[7px] rounded-full bg-[#242832] shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.75)]"
              />
            ))}
          </div>

          {/* Under-sheet Cast Shadow while outgoing page lifts */}
          {outgoingIndex !== null && (
            <motion.div
              key={`cast-${flipKey}`}
              initial={{ opacity: 0.24 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-transparent pointer-events-none z-10"
            />
          )}

          {/* Seated Role Copy & Counter */}
          <div className="relative h-full w-full px-4 sm:px-[22px] pt-5 pb-3 flex items-center justify-between">
            <span className="text-[clamp(1.22rem,2.35vw,2.2rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#16181D] whitespace-nowrap">
              {safeRoles[currentIndex]}
            </span>

            <span className="absolute bottom-2.5 right-3.5 font-mono-tech text-[10.5px] sm:text-[11px] tracking-[0.04em] text-[#A39F96]">
              {formatCounter(currentIndex, total)}
            </span>
          </div>
        </div>

        {/* Outgoing 3D Flipping Page Overlay */}
        {outgoingIndex !== null && (
          <motion.div
            key={`flip-sheet-${flipKey}`}
            initial={{ rotateX: 0, opacity: 1 }}
            animate={{
              rotateX: -175,
              opacity: [1, 1, 0.92, 0],
            }}
            transition={{
              duration: FLIP_DURATION_MS / 1000,
              ease: [0.45, 0.05, 0.2, 1],
              opacity: { times: [0, 0.45, 0.68, 0.85], duration: FLIP_DURATION_MS / 1000 },
            }}
            style={{
              transformOrigin: 'top center',
              transformStyle: 'preserve-3d',
              backfaceVisibility: 'hidden',
            }}
            className="pointer-events-none absolute inset-0 z-20 rounded-[10px] bg-[#FAF9F5] border border-[#16181D]/12 shadow-[0_12px_28px_rgba(0,0,0,0.18)] overflow-hidden"
          >
            {/* Punched holes on flipping sheet */}
            <div
              aria-hidden="true"
              className="absolute inset-x-3.5 sm:inset-x-4 top-[7px] flex items-center justify-between"
            >
              {rings.map((idx) => (
                <span
                  key={`hole-flip-${idx}`}
                  className="w-[7px] h-[7px] rounded-full bg-[#242832]"
                />
              ))}
            </div>

            {/* Paper Mid-Flip Shading Sweep */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.24, 0.12] }}
              transition={{ duration: FLIP_DURATION_MS / 1000, ease: 'easeInOut' }}
              className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/15 to-transparent"
            />

            <div className="relative h-full w-full px-4 sm:px-[22px] pt-5 pb-3 flex items-center justify-between">
              <span className="text-[clamp(1.22rem,2.35vw,2.2rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#16181D] whitespace-nowrap">
                {safeRoles[outgoingIndex]}
              </span>
              <span className="absolute bottom-2.5 right-3.5 font-mono-tech text-[10.5px] sm:text-[11px] tracking-[0.04em] text-[#A39F96]">
                {formatCounter(outgoingIndex, total)}
              </span>
            </div>
          </motion.div>
        )}

        {/* 14 Double-Loop Metallic Silver / Chrome Spiral Wire Rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 sm:inset-x-3.5 -top-[14px] z-30 flex items-center justify-between"
        >
          {rings.map((idx) => (
            <svg
              key={`coil-${idx}`}
              width="12"
              height="26"
              viewBox="0 0 12 26"
              className="overflow-visible shrink-0 drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.35)]"
            >
              <defs>
                <linearGradient id={`chrome-${uid}-${idx}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="28%" stopColor="#D6DAE2" />
                  <stop offset="56%" stopColor="#858D9B" />
                  <stop offset="82%" stopColor="#E4E7EE" />
                  <stop offset="100%" stopColor="#5D6472" />
                </linearGradient>
              </defs>
              {/* Back wire loop */}
              <path
                d="M 4.1,21 C 1.1,16.5 1.1,5.5 4.2,2.2 C 5.8,0.6 8.3,1.2 8.7,3.8"
                fill="none"
                stroke="#646C7A"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {/* Front double-loop chrome coil */}
              <path
                d="M 5.4,22.2 C 2.1,17.2 2.2,5.6 5.6,2.1 C 7.6,0.2 10.4,1.6 10.1,5.2 C 9.8,9.8 8.3,16.5 7.4,22.2"
                fill="none"
                stroke={`url(#chrome-${uid}-${idx})`}
                strokeWidth="1.85"
                strokeLinecap="round"
              />
              {/* Second twin wire pass */}
              <path
                d="M 7.1,22.4 C 4.3,17.6 4.4,6.4 7.4,2.8"
                fill="none"
                stroke="#F5F7FA"
                strokeOpacity="0.85"
                strokeWidth="0.9"
                strokeLinecap="round"
              />
            </svg>
          ))}
        </div>
      </div>
    </div>
  );
}
