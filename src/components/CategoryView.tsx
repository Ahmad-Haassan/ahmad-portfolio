import React, { useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  AudioWaveform,
  Briefcase,
  Check,
  Code2,
  Copy,
  Cpu,
  ExternalLink,
  GitBranch,
  Github,
  Globe,
  GraduationCap,
  LayoutDashboard,
  Linkedin,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Printer,
  Radio,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wifi,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import {
  CV_DATA,
  DOORS,
  PROFILE,
  type DoorConfig,
  type ProjectIconKey,
  type ProjectItem,
} from '../data/portfolioData';

export interface CategoryViewProps {
  door: DoorConfig;
  onBackToDoors: () => void;
  onOpenCvModal: () => void;
  onStartProject: () => void;
  theme: 'light' | 'dark';
}

const PROJECT_ICONS: Record<ProjectIconKey, LucideIcon> = {
  cpu: Cpu,
  'audio-waveform': AudioWaveform,
  'message-circle': MessageCircle,
  search: Search,
  'shield-check': ShieldCheck,
  terminal: Terminal,
  'layout-dashboard': LayoutDashboard,
  radio: Radio,
  workflow: Workflow,
};

interface StickyCardShellProps {
  index: number;
  total: number;
  deckProgress: MotionValue<number>;
  isDark: boolean;
  children: React.ReactNode;
}

const StickyCardShell: React.FC<StickyCardShellProps> = ({
  index,
  total,
  deckProgress,
  isDark,
  children,
}) => {
  const isLast = index === total - 1;
  const start = total > 1 ? index / total : 0;
  const end = 1;
  const targetScale = isLast ? 1 : Math.max(0.93, 1 - (total - 1 - index) * 0.025);
  const targetBrightness = isLast ? 1 : isDark ? 0.78 : 0.93;

  const rawScale = useTransform(deckProgress, [start, end], [1, targetScale]);
  const scale = useSpring(rawScale, { stiffness: 190, damping: 28, mass: 0.5 });

  const rawBrightness = useTransform(deckProgress, [start, end], [1, targetBrightness]);
  const filter = useTransform(rawBrightness, (b) => `brightness(${b.toFixed(3)})`);

  return (
    <div
      className="sticky w-full"
      style={{
        top: `calc(80px + ${index * 18}px)`,
        zIndex: index + 10,
        marginBottom: isLast ? 0 : '44px',
      }}
    >
      <motion.article
        style={{
          scale,
          filter,
          transformOrigin: 'top center',
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-subtle)',
          boxShadow: isDark
            ? '0 24px 60px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
            : '0 22px 54px rgba(22, 24, 29, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
        }}
        className="w-full rounded-[22px] border overflow-hidden will-change-transform"
      >
        {children}
      </motion.article>
    </div>
  );
};

/* ==========================================================================
   BESPOKE STYLED FALLBACK & ARCHITECTURE PREVIEWS (ZERO BROKEN IMAGES)
   ========================================================================== */

const ArchitecturePipelineVisual: React.FC<{ project: ProjectItem; isDark: boolean }> = ({
  project,
  isDark,
}) => {
  const stages = [
    {
      step: '01 · EDGE AUDIO',
      title: 'Offline Vosk Wake-Word & FFmpeg 24kHz',
      detail: 'Zero cloud streaming while idle · Local dynaudnorm vocal conditioning',
      badge: '<3% CPU',
      accent: '#38BDF8',
    },
    {
      step: '02 · NEURAL CORE',
      title: 'Quantized Faster-Whisper + F5-TTS Flow Matching',
      detail: 'CPU-optimized DiT synthesis + pre-forward PyTorch cancel hooks',
      badge: '100% Local',
      accent: '#34D399',
    },
    {
      step: '03 · WIN32 & HUD',
      title: 'PyQt6 GPU Shaders + C# Win32 SendInput',
      detail: 'Direct OS audio endpoints (pycaw), process telemetry (psutil) & input injection',
      badge: 'Win32 API',
      accent: '#A78BFA',
    },
  ];

  return (
    <div
      className="relative w-full h-full min-h-[310px] sm:min-h-[340px] rounded-[16px] border p-5 sm:p-6 flex flex-col justify-between overflow-hidden"
      style={{
        background: isDark
          ? 'linear-gradient(145deg, #12161E 0%, #191F29 55%, #12161E 100%)'
          : 'linear-gradient(145deg, #171B22 0%, #202632 55%, #151921 100%)',
        borderColor: 'rgba(255, 255, 255, 0.10)',
      }}
    >
      {/* Subtle Blueprint Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: project.accentColor, boxShadow: `0 0 10px ${project.accentColor}` }}
          />
          <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-slate-300">
            SYSTEMS PIPELINE BLUEPRINT
          </span>
        </div>
        <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-white/10 text-emerald-300">
          OFFLINE RUNTIME
        </span>
      </div>

      <div className="relative z-10 space-y-2.5 my-3">
        {stages.map((stage, idx) => (
          <div key={stage.step} className="relative">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em] font-semibold"
                  style={{ color: stage.accent }}
                >
                  {stage.step}
                </span>
                <span className="font-mono-tech text-[9.5px] px-1.5 py-0.5 rounded bg-white/[0.07] text-slate-200">
                  {stage.badge}
                </span>
              </div>
              <p className="text-[12.5px] font-semibold text-white leading-snug">{stage.title}</p>
              <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">{stage.detail}</p>
            </div>
            {idx < stages.length - 1 && (
              <div className="flex justify-center py-0.5">
                <div className="w-[1px] h-2.5 bg-gradient-to-b from-white/30 to-white/10" />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="relative z-10 flex items-center justify-between text-[10.5px] font-mono-tech text-slate-400 pt-2 border-t border-white/10">
        <span>JARVIS · VOICE STUDIO · GHOST</span>
        <span className="text-emerald-400">● VERIFIED CORE</span>
      </div>
    </div>
  );
};

const StyledUiFallback: React.FC<{ project: ProjectItem }> = ({ project }) => {
  const isCryptoExam =
    project.id === 'exam-management-portal' || project.id === 'web-e-thon';

  if (isCryptoExam) {
    const hashRows =
      project.id === 'web-e-thon'
        ? [
            { seq: '#031', endpoint: 'POST /api/attempts/sync', hash: '8f3c...9a12', status: 'VERIFIED' },
            { seq: '#032', endpoint: 'POST /api/receipts/sign', hash: 'd41e...7c08', status: 'HMAC-OK' },
            { seq: '#033', endpoint: 'GET  /verify/audit-chain', hash: 'a90b...4f51', status: 'SEALED' },
          ]
        : [
            { seq: 'SEQ 14', endpoint: 'IndexedDB Queue → Batch Sync', hash: 'c72a...19e4', status: 'SYNCED' },
            { seq: 'SEQ 15', endpoint: 'SHA-256 Chain Checkpoint', hash: '4b91...f803', status: 'VERIFIED' },
            { seq: 'SEQ 16', endpoint: 'QR-Verified PDF Receipt', hash: '9e12...6d4a', status: 'SIGNED' },
          ];

    return (
      <div className="w-full h-full min-h-[260px] p-5 flex flex-col justify-between bg-gradient-to-br from-[#0F141D] via-[#151C28] to-[#0E131B] text-white">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-sky-400">
              {project.id === 'web-e-thon' ? '33 TYPED ENDPOINTS · SUPABASE RLS' : 'CRYPTOGRAPHIC AUDIT LEDGER'}
            </p>
            <h4 className="text-[15px] font-bold tracking-tight mt-0.5">{project.title}</h4>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-1 font-mono-tech text-[10px] text-emerald-300">
            <Lock className="w-3 h-3" />
            TAMPER-PROOF
          </span>
        </div>

        <div className="space-y-2 my-3">
          {hashRows.map((row) => (
            <div
              key={row.seq}
              className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 font-mono-tech text-[10.5px]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-slate-400 shrink-0">{row.seq}</span>
                <span className="text-slate-200 truncate">{row.endpoint}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline text-slate-500">{row.hash}</span>
                <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 text-[9.5px]">
                  {row.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
          {(project.metrics ?? []).map((m) => (
            <div key={m.label} className="rounded-lg bg-white/[0.03] px-2.5 py-1.5">
              <div className="font-mono-tech text-[12px] font-bold text-white">{m.value}</div>
              <div className="font-mono-tech text-[9px] uppercase tracking-[0.1em] text-slate-400">
                {m.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[250px] p-5 flex flex-col justify-between bg-gradient-to-br from-[#12161E] via-[#1B2230] to-[#11151C] text-white">
      <div className="flex items-center justify-between">
        <span
          className="font-mono-tech text-[10px] uppercase tracking-[0.12em]"
          style={{ color: project.accentColor }}
        >
          {project.categoryBadge}
        </span>
        <span className="font-mono-tech text-[10px] text-slate-400">{project.repoName}</span>
      </div>

      <div className="my-3">
        <h4 className="text-[17px] font-bold tracking-tight">{project.title}</h4>
        <p className="text-[12px] text-slate-300 mt-1 leading-relaxed">{project.subtitle}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 5).map((tech) => (
            <span
              key={tech}
              className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-white/[0.07] border border-white/10 text-slate-200"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-1.5 pt-2 border-t border-white/10">
        {project.highlights.slice(0, 2).map((item) => (
          <p key={item} className="text-[11px] text-slate-400 leading-snug line-clamp-2">
            — {item}
          </p>
        ))}
      </div>
    </div>
  );
};

/* ==========================================================================
   SLEEK DEVICE MOCKUP FRAME (BROWSER / DESKTOP / MOBILE / ARCHITECTURE)
   ========================================================================== */

const DeviceMockup: React.FC<{ project: ProjectItem; isDark: boolean }> = ({ project, isDark }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  if (project.mockupType === 'architecture') {
    return <ArchitecturePipelineVisual project={project} isDark={isDark} />;
  }

  const hasValidImage = Boolean(project.screenshotUrl) && !imgFailed;
  const displayUrl = project.liveUrl
    ? project.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
    : `github.com/Ahmad-Haassan/${project.repoName}`;

  if (project.mockupType === 'mobile') {
    return (
      <div
        className="relative w-full rounded-[18px] p-5 sm:p-7 flex items-center justify-center overflow-hidden border"
        style={{
          background: isDark
            ? `radial-gradient(circle at 50% 35%, ${project.accentColor}22 0%, #151921 72%)`
            : `radial-gradient(circle at 50% 35%, ${project.accentColor}20 0%, #E7E4DC 72%)`,
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Titanium iPhone Frame with Dynamic Island */}
        <div
          className="relative w-[225px] sm:w-[244px] aspect-[9/18.2] rounded-[36px] p-[8px] shadow-[0_24px_48px_rgba(0,0,0,0.45)]"
          style={{
            background: 'linear-gradient(145deg, #4B525E 0%, #232730 50%, #3E4552 100%)',
          }}
        >
          <div className="relative w-full h-full rounded-[29px] overflow-hidden bg-[#0E1218] flex flex-col">
            {/* Dynamic Island Notch */}
            <div className="absolute top-[8px] left-1/2 -translate-x-1/2 z-20 w-[72px] h-[18px] rounded-full bg-black flex items-center justify-end pr-2">
              <span className="w-[6px] h-[6px] rounded-full bg-[#1C2738] border border-white/10" />
            </div>

            {/* Phone Screen Content */}
            <div className="relative flex-1 w-full h-full overflow-hidden">
              {hasValidImage ? (
                <>
                  {!imgLoaded && (
                    <div className="absolute inset-0 bg-[#141922] animate-pulse" />
                  )}
                  <img
                    src={project.screenshotUrl!}
                    alt={`${project.title} mobile interface`}
                    loading="lazy"
                    onLoad={() => setImgLoaded(true)}
                    onError={() => setImgFailed(true)}
                    className={`w-full h-full object-cover object-top transition-opacity duration-500 ${
                      imgLoaded ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </>
              ) : (
                <div className="pt-8 h-full">
                  <StyledUiFallback project={project} />
                </div>
              )}
            </div>

            {/* Home Indicator Bar */}
            <div className="absolute bottom-[6px] left-1/2 -translate-x-1/2 z-20 w-[80px] h-[3.5px] rounded-full bg-white/45" />
          </div>
        </div>
      </div>
    );
  }

  if (project.mockupType === 'desktop') {
    return (
      <div
        className="relative w-full rounded-[18px] p-3.5 sm:p-5 border overflow-hidden"
        style={{
          background: isDark
            ? `radial-gradient(circle at 60% 25%, ${project.accentColor}1E 0%, #151921 75%)`
            : `radial-gradient(circle at 60% 25%, ${project.accentColor}1A 0%, #E7E4DC 75%)`,
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Sleek Anodized Desktop Display Bezel */}
        <div
          className="rounded-[13px] overflow-hidden border shadow-[0_20px_42px_rgba(0,0,0,0.42)]"
          style={{
            backgroundColor: '#12161E',
            borderColor: 'rgba(255, 255, 255, 0.13)',
          }}
        >
          {/* Minimal Studio Window Titlebar */}
          <div className="h-[30px] px-3.5 flex items-center justify-between bg-[#1B2029] border-b border-white/10">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]/85" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]/85" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]/85" />
            </div>
            <span className="font-mono-tech text-[10px] text-slate-400 truncate max-w-[65%]">
              {project.repoName} · desktop
            </span>
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: project.accentColor }}
            />
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0E1218]">
            {hasValidImage ? (
              <>
                {!imgLoaded && <div className="absolute inset-0 bg-[#151A24] animate-pulse" />}
                <img
                  src={project.screenshotUrl!}
                  alt={`${project.title} desktop preview`}
                  loading="lazy"
                  onLoad={() => setImgLoaded(true)}
                  onError={() => setImgFailed(true)}
                  className={`w-full h-full object-cover transition-opacity duration-500 ${
                    imgLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </>
            ) : (
              <StyledUiFallback project={project} />
            )}
          </div>
        </div>
        {/* Subtle Desk Monitor Chin Shadow */}
        <div className="mx-auto mt-2.5 w-[36%] h-[4px] rounded-full bg-black/25 blur-[1px]" />
      </div>
    );
  }

  // Default: 'browser' macOS Safari/Chrome Window Frame
  return (
    <div
      className="relative w-full rounded-[18px] p-3.5 sm:p-5 border overflow-hidden"
      style={{
        background: isDark
          ? `radial-gradient(circle at 40% 25%, ${project.accentColor}20 0%, #151921 76%)`
          : `radial-gradient(circle at 40% 25%, ${project.accentColor}1A 0%, #E7E4DC 76%)`,
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div
        className="rounded-[13px] overflow-hidden border shadow-[0_20px_42px_rgba(0,0,0,0.40)]"
        style={{
          backgroundColor: '#12161E',
          borderColor: 'rgba(255, 255, 255, 0.13)',
        }}
      >
        {/* macOS Browser Chrome */}
        <div className="h-[34px] px-3 flex items-center gap-3 bg-[#1B2029] border-b border-white/10">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]/85" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]/85" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]/85" />
          </div>
          <div className="flex-1 max-w-[320px] mx-auto h-[20px] rounded-md bg-white/[0.06] border border-white/[0.08] px-2.5 flex items-center justify-center gap-1.5">
            <Lock className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
            <span className="font-mono-tech text-[9.5px] text-slate-300 truncate">{displayUrl}</span>
          </div>
          <Wifi className="w-3 h-3 text-slate-500 shrink-0" />
        </div>

        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0E1218]">
          {hasValidImage ? (
            <>
              {!imgLoaded && <div className="absolute inset-0 bg-[#151A24] animate-pulse" />}
              <img
                src={project.screenshotUrl!}
                alt={`${project.title} web preview`}
                loading="lazy"
                onLoad={() => setImgLoaded(true)}
                onError={() => setImgFailed(true)}
                className={`w-full h-full object-cover object-top transition-opacity duration-500 ${
                  imgLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </>
          ) : (
            <StyledUiFallback project={project} />
          )}
        </div>
      </div>
    </div>
  );
};

/* ==========================================================================
   PROJECT SHOWCASE CARD CONTENT
   ========================================================================== */

const ProjectCardBody: React.FC<{
  project: ProjectItem;
  index: number;
  isDark: boolean;
}> = ({ project, index, isDark }) => {
  const IconComp = PROJECT_ICONS[project.iconKey];
  const isEvenCard = index % 2 === 1;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 lg:gap-11 p-6 sm:p-9 lg:p-11 items-center">
      {/* Details Column: Left on Odd Cards (0, 2), Right on Even Cards (1, 3) */}
      <div
        className={`flex flex-col justify-between space-y-5 order-2 ${
          isEvenCard ? 'lg:order-2' : 'lg:order-1'
        }`}
      >
        {/* Top Icon Badge + Uppercase Mono Category */}
        <div className="flex items-center gap-3.5">
          <div
            className="w-[44px] h-[44px] rounded-[11px] flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: `${project.accentColor}1A`,
              borderColor: `${project.accentColor}40`,
              color: project.accentColor,
            }}
          >
            <IconComp className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <span
              className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] block"
              style={{ color: 'var(--text-tertiary)' }}
            >
              {project.categoryBadge}
            </span>
            <span
              className="font-mono-tech text-[11px] block mt-0.5 truncate"
              style={{ color: 'var(--text-secondary)' }}
            >
              {project.repoName}
            </span>
          </div>
        </div>

        {/* Title & Subtitle */}
        <div>
          <h3
            className="font-bold tracking-[-0.025em] leading-[1.12]"
            style={{
              fontSize: 'clamp(1.55rem, 2.3vw, 2.15rem)',
              color: 'var(--text-primary)',
            }}
          >
            {project.title}
          </h3>
          <p
            className="mt-1.5 text-[14.5px] sm:text-[15px] font-medium leading-[1.45]"
            style={{ color: isDark ? '#CBD5E1' : '#3F434D' }}
          >
            {project.subtitle}
          </p>
          <p
            className="mt-3 text-[14px] sm:text-[14.5px] leading-[1.65] max-w-[52ch]"
            style={{ color: 'var(--text-secondary)' }}
          >
            {project.description}
          </p>
        </div>

        {/* 3 Feature Pills */}
        <div className="flex flex-wrap gap-2">
          {project.features.map((feat) => (
            <span
              key={feat}
              className="px-3 py-1.5 rounded-[8px] text-[12px] font-medium border"
              style={{
                backgroundColor: 'var(--bg-card-elevated)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {feat}
            </span>
          ))}
        </div>

        {/* Verified Metrics Strip */}
        {project.metrics && project.metrics.length > 0 && (
          <div
            className="grid grid-cols-3 gap-3 pt-3.5 border-t"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {project.metrics.map((metric) => (
              <div key={metric.label}>
                <div
                  className="font-mono-tech text-[14px] sm:text-[15px] font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {metric.value}
                </div>
                <div
                  className="font-mono-tech text-[10px] uppercase tracking-[0.10em] mt-0.5"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Action Buttons + Bottom Micro-Footnote */}
        <div className="space-y-3.5 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold border transition-transform hover:-translate-y-[1px]"
              style={{
                backgroundColor: project.liveUrl ? 'transparent' : 'var(--btn-primary-bg)',
                color: project.liveUrl ? 'var(--text-primary)' : 'var(--btn-primary-text)',
                borderColor: project.liveUrl ? 'var(--border-strong)' : 'transparent',
              }}
            >
              <Github className="w-3.5 h-3.5" />
              <span>View on GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition-transform hover:-translate-y-[1px]"
                style={{
                  backgroundColor: 'var(--btn-primary-bg)',
                  color: 'var(--btn-primary-text)',
                }}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Live Demo</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <p
            className="font-mono-tech text-[11px] tracking-[0.02em]"
            style={{ color: 'var(--text-tertiary)' }}
          >
            &bull; {project.footnote}
          </p>
        </div>
      </div>

      {/* Mockup Column: Right on Odd Cards (0, 2), Left on Even Cards (1, 3) */}
      <div className={`order-1 ${isEvenCard ? 'lg:order-1' : 'lg:order-2'}`}>
        <DeviceMockup project={project} isDark={isDark} />
      </div>
    </div>
  );
};

/* ==========================================================================
   DOOR 4: 3-CARD STICKY STACKING EDITORIAL CV DECK (100% VERIFIED CV_DATA)
   ========================================================================== */

const CvStickyDeck: React.FC<{
  deckProgress: MotionValue<number>;
  isDark: boolean;
  onOpenCvModal: () => void;
  onStartProject: () => void;
}> = ({ deckProgress, isDark, onOpenCvModal, onStartProject }) => {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(CV_DATA.contacts.email).catch(() => {});
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const flagshipProjects = DOORS.filter((d) => !d.isCvDoor)
    .flatMap((d) => d.projects)
    .filter((p) => p.id !== 'offline-speech-os-architecture');

  const formatMb = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

  return (
    <>
      {/* CARD 1: Experience & Education */}
      <StickyCardShell index={0} total={3} deckProgress={deckProgress} isDark={isDark}>
        <div className="p-6 sm:p-9 lg:p-11">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-7 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-[11px] flex items-center justify-center bg-[#C96B33]/15 border border-[#C96B33]/35 text-[#FDBA74]">
                <Briefcase className="w-5 h-5" strokeWidth={1.75} />
              </span>
              <div>
                <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                  01 / 03 &middot; VERIFIED BACKGROUND
                </p>
                <h3 className="text-[22px] sm:text-[26px] font-bold tracking-[-0.025em] text-[var(--text-primary)]">
                  Experience &amp; Education
                </h3>
              </div>
            </div>
            <span className="font-mono-tech text-[11px] px-3 py-1 rounded-full bg-[var(--bg-card-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
              Synced with LinkedIn
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
            {/* Experience Column */}
            <div className="space-y-5">
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                <Briefcase className="w-3.5 h-3.5" />
                <span>Experience</span>
              </div>

              {CV_DATA.experience.map((exp) => (
                <div
                  key={`${exp.role}-${exp.company}`}
                  className="rounded-2xl p-5 sm:p-6 border space-y-4"
                  style={{
                    backgroundColor: 'var(--bg-card-elevated)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h4 className="text-[18px] font-bold text-[var(--text-primary)]">
                        {exp.role}
                      </h4>
                      <p className="text-[13.5px] text-[var(--text-secondary)] mt-0.5">
                        {exp.company} &middot; {exp.employmentType}
                      </p>
                    </div>
                    <span className="font-mono-tech text-[10.5px] px-2.5 py-1 rounded-md bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                      {exp.dates}
                    </span>
                  </div>

                  <p className="font-mono-tech text-[11px] text-[var(--text-tertiary)] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>
                      {exp.location} ({exp.duration})
                    </span>
                  </p>

                  <ul className="space-y-2">
                    {exp.highlights.map((item) => (
                      <li
                        key={item}
                        className="text-[13.5px] leading-[1.58] text-[var(--text-secondary)] flex gap-2"
                      >
                        <span className="text-[var(--text-tertiary)] shrink-0">&mdash;</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
                    {exp.skills.map((skill) => (
                      <span
                        key={skill}
                        className="font-mono-tech text-[10.5px] px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Education Column */}
            <div className="space-y-5">
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Education</span>
              </div>

              {CV_DATA.education.map((edu) => (
                <div
                  key={edu.institution}
                  className="rounded-2xl p-5 sm:p-6 border space-y-4"
                  style={{
                    backgroundColor: 'var(--bg-card-elevated)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h4 className="text-[18px] font-bold text-[var(--text-primary)] leading-snug">
                        {edu.degree}
                      </h4>
                      <p className="text-[13.5px] text-[var(--text-secondary)] mt-0.5">
                        {edu.institution}
                      </p>
                    </div>
                    <span className="font-mono-tech text-[10.5px] px-2.5 py-1 rounded-md bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                      {edu.dates}
                    </span>
                  </div>

                  <p className="font-mono-tech text-[11px] text-[var(--text-tertiary)] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{edu.location}</span>
                  </p>

                  <p className="text-[13.5px] leading-[1.6] text-[var(--text-secondary)]">
                    {edu.description}
                  </p>

                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--text-tertiary)] mb-2">
                      Core Coursework
                    </p>
                    <ul className="space-y-1.5">
                      {edu.coursework.map((course) => (
                        <li
                          key={course}
                          className="text-[13px] text-[var(--text-secondary)] flex gap-2"
                        >
                          <span className="text-[#FDBA74] shrink-0">&bull;</span>
                          <span>{course}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
                    {edu.skills.map((skill) => (
                      <span
                        key={skill}
                        className="font-mono-tech text-[10.5px] px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </StickyCardShell>

      {/* CARD 2: Verified GitHub Telemetry & 19 LinkedIn Skills */}
      <StickyCardShell index={1} total={3} deckProgress={deckProgress} isDark={isDark}>
        <div className="p-6 sm:p-9 lg:p-11">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-7 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-[11px] flex items-center justify-center bg-[#3178C6]/15 border border-[#3178C6]/35 text-[#60A5FA]">
                <Code2 className="w-5 h-5" strokeWidth={1.75} />
              </span>
              <div>
                <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                  02 / 03 &middot; VERIFIED CODEBASE &amp; SKILLS
                </p>
                <h3 className="text-[22px] sm:text-[26px] font-bold tracking-[-0.025em] text-[var(--text-primary)]">
                  GitHub Telemetry &amp; 19 LinkedIn Skills
                </h3>
              </div>
            </div>
            <span className="font-mono-tech text-[11px] px-3 py-1 rounded-full bg-[var(--bg-card-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
              {CV_DATA.githubStats.totalPublicRepos} Repos &middot;{' '}
              {formatMb(CV_DATA.githubStats.totalCodeBytes)} Code
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
            {/* GitHub Language Telemetry */}
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--text-tertiary)] flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>GitHub Language Breakdown</span>
                </span>
                <span className="font-mono-tech text-[10.5px] text-[var(--text-tertiary)]">
                  {PROFILE.githubHandle}
                </span>
              </div>

              {/* Stacked Proportional Bar */}
              <div className="w-full h-3 rounded-full overflow-hidden flex bg-[var(--bg-card-elevated)] border border-[var(--border-subtle)]">
                {CV_DATA.githubLanguages.map((lang) => (
                  <div
                    key={lang.language}
                    title={`${lang.language}: ${lang.percentage}%`}
                    style={{
                      width: `${Math.max(lang.percentage, 0.8)}%`,
                      backgroundColor: lang.color,
                    }}
                  />
                ))}
              </div>

              {/* Animated Per-Language Proportional Bars */}
              <div className="space-y-3">
                {CV_DATA.githubLanguages.map((lang, idx) => (
                  <div key={lang.language} className="space-y-1">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: lang.color }}
                        />
                        <span>{lang.language}</span>
                      </span>
                      <span className="font-mono-tech text-[11.5px] text-[var(--text-secondary)]">
                        {lang.percentage.toFixed(2)}%
                      </span>
                    </div>
                    <div className="w-full h-[6px] rounded-full bg-[var(--bg-card-elevated)] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${Math.max(lang.percentage, 1.5)}%` }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{
                          duration: 0.75,
                          delay: idx * 0.05,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: lang.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Compact GitHub Summary Metrics */}
              <div className="grid grid-cols-3 gap-2.5 pt-2">
                <div className="rounded-xl p-3 border border-[var(--border-subtle)] bg-[var(--bg-card-elevated)]">
                  <div className="font-mono-tech text-[16px] font-bold text-[var(--text-primary)]">
                    {CV_DATA.githubStats.totalPublicRepos}
                  </div>
                  <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.10em] text-[var(--text-tertiary)]">
                    Public Repos
                  </div>
                </div>
                <div className="rounded-xl p-3 border border-[var(--border-subtle)] bg-[var(--bg-card-elevated)]">
                  <div className="font-mono-tech text-[16px] font-bold text-[var(--text-primary)]">
                    {CV_DATA.githubStats.projectRepos}
                  </div>
                  <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.10em] text-[var(--text-tertiary)]">
                    Original Builds
                  </div>
                </div>
                <div className="rounded-xl p-3 border border-[var(--border-subtle)] bg-[var(--bg-card-elevated)]">
                  <div className="font-mono-tech text-[16px] font-bold text-[var(--text-primary)]">
                    {CV_DATA.githubStats.totalStars} ★
                  </div>
                  <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.10em] text-[var(--text-tertiary)]">
                    GitHub Stars
                  </div>
                </div>
              </div>
            </div>

            {/* 19 Verified LinkedIn Skills + Grouped Matrix */}
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--text-tertiary)] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>19 Verified LinkedIn Skills</span>
                </span>
                <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                  {CV_DATA.linkedinSkills.length} VERIFIED
                </span>
              </div>

              {/* Exact 19 LinkedIn Skills Chip Cloud */}
              <div className="flex flex-wrap gap-1.5">
                {CV_DATA.linkedinSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg text-[12px] font-medium border"
                    style={{
                      backgroundColor: 'var(--bg-card-elevated)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>

              {/* Grouped Domain Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {CV_DATA.skillGroups.map((group) => (
                  <div
                    key={group.category}
                    className="rounded-xl p-3.5 border border-[var(--border-subtle)] bg-[var(--bg-card-elevated)]"
                  >
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.11em] text-[var(--text-tertiary)] mb-1.5">
                      {group.category}
                    </p>
                    <p className="text-[12px] leading-[1.55] text-[var(--text-secondary)]">
                      {group.skills.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </StickyCardShell>

      {/* CARD 3: Complete Resume Snapshot & Direct Actions */}
      <StickyCardShell index={2} total={3} deckProgress={deckProgress} isDark={isDark}>
        <div className="p-6 sm:p-9 lg:p-11">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-7 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-[11px] flex items-center justify-center bg-emerald-500/15 border border-emerald-500/35 text-emerald-400">
                <Printer className="w-5 h-5" strokeWidth={1.75} />
              </span>
              <div>
                <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                  03 / 03 &middot; RESUME SNAPSHOT &amp; ACTIONS
                </p>
                <h3 className="text-[22px] sm:text-[26px] font-bold tracking-[-0.025em] text-[var(--text-primary)]">
                  Ready for Print, PDF &amp; Direct Hiring
                </h3>
              </div>
            </div>
            <span className="inline-flex items-center gap-2 font-mono-tech text-[11px] px-3 py-1 rounded-full bg-[var(--bg-card-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
              <span className="w-2 h-2 rounded-full status-dot-live" />
              <span>{CV_DATA.contacts.openToWork}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Executive Summary & Flagship Projects Index */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[var(--text-tertiary)] mb-2">
                  Executive Summary
                </p>
                <p className="text-[14.5px] leading-[1.68] text-[var(--text-secondary)]">
                  {CV_DATA.summary}
                </p>
              </div>

              <div>
                <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[var(--text-tertiary)] mb-2.5">
                  Flagship Verified Repositories ({flagshipProjects.length})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {flagshipProjects.map((proj) => (
                    <a
                      key={proj.id}
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group rounded-xl p-3 border border-[var(--border-subtle)] bg-[var(--bg-card-elevated)] hover:border-[var(--border-strong)] transition-colors flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                          {proj.title}
                        </p>
                        <p className="font-mono-tech text-[10px] text-[var(--text-tertiary)] truncate mt-0.5">
                          {proj.categoryBadge}
                        </p>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] shrink-0 mt-0.5" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Verified Contact Card + Direct CTA Actions */}
            <div className="lg:col-span-5 space-y-4">
              <div
                className="rounded-2xl p-5 border space-y-3.5"
                style={{
                  backgroundColor: 'var(--bg-card-elevated)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
                  Verified Contact &amp; Profiles
                </p>

                <div className="space-y-2.5 text-[13px]">
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={`mailto:${CV_DATA.contacts.email}`}
                      className="inline-flex items-center gap-2 text-[var(--text-primary)] hover:underline truncate"
                    >
                      <Mail className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
                      <span className="truncate">{CV_DATA.contacts.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="p-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
                      aria-label="Copy email address"
                      title="Copy email"
                    >
                      {copiedEmail ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                    <MapPin className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
                    <span>{CV_DATA.contacts.location}</span>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border-subtle)]">
                    <a
                      href={CV_DATA.contacts.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[12px] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                    <a
                      href={CV_DATA.contacts.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[12px] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                    >
                      <Linkedin className="w-3.5 h-3.5" />
                      <span>LinkedIn</span>
                    </a>
                    <a
                      href={CV_DATA.contacts.livePortfolio}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[12px] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Live Site</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Primary Direct Actions */}
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={onOpenCvModal}
                  className="w-full inline-flex items-center justify-center gap-2.5 rounded-full py-3 px-6 text-[14px] font-semibold transition-transform hover:-translate-y-[1px] active:scale-[0.99] cursor-pointer"
                  style={{
                    backgroundColor: 'var(--btn-primary-bg)',
                    color: 'var(--btn-primary-text)',
                  }}
                >
                  <Printer className="w-4 h-4" />
                  <span>Open Printable CV / PDF</span>
                </button>

                <button
                  type="button"
                  onClick={onStartProject}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full py-3 px-6 text-[14px] font-semibold border transition-colors hover:bg-[var(--bg-card-elevated)] cursor-pointer"
                  style={{
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span>Start a Project</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </StickyCardShell>
    </>
  );
};

/* ==========================================================================
   MAIN CATEGORY VIEW COMPONENT
   ========================================================================== */

export const CategoryView: React.FC<CategoryViewProps> = ({
  door,
  onBackToDoors,
  onOpenCvModal,
  onStartProject,
  theme,
}) => {
  const isDark = theme === 'dark';
  const deckRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress: deckProgress } = useScroll({
    target: deckRef,
    offset: ['start start', 'end end'],
  });

  const statsItems = door.isCvDoor
    ? [
        { label: 'Public Repos', value: `${CV_DATA.githubStats.totalPublicRepos} Verified` },
        { label: 'LinkedIn Skills', value: `${CV_DATA.linkedinSkills.length} Skills` },
        { label: 'Education', value: 'BSCS @ NIIT' },
        { label: 'Availability', value: 'Open to Work' },
      ]
    : [
        { label: 'Featured Work', value: `${door.projects.length} Builds` },
        {
          label: 'Live Deploys',
          value: `${door.projects.filter((p) => Boolean(p.liveUrl)).length || 'Open-Source'}`,
        },
        { label: 'Source', value: '100% GitHub Verified' },
      ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className="relative min-h-[100svh] w-full pb-36"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      {/* Subtle Top Door-Color Ambient Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[460px] opacity-65"
        style={{
          background: isDark
            ? `radial-gradient(ellipse 68% 58% at 22% 0%, ${door.color}30 0%, transparent 72%)`
            : `radial-gradient(ellipse 68% 58% at 22% 0%, ${door.color}1C 0%, transparent 72%)`,
        }}
      />

      {/* Top Editorial Intro Header */}
      <header className="relative z-10 max-w-[1140px] mx-auto px-5 sm:px-8 pt-28 sm:pt-32 pb-12 sm:pb-16">
        {/* Door Badge Row */}
        <div className="inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 border mb-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor: door.color,
              boxShadow: `0 0 10px ${door.color}`,
            }}
          />
          <span
            className="font-mono-tech text-[10.5px] font-semibold uppercase tracking-[0.13em]"
            style={{ color: 'var(--text-primary)' }}
          >
            {door.plaque}
          </span>
          <span className="text-[var(--text-tertiary)]">&middot;</span>
          <span
            className="font-mono-tech text-[10px] uppercase tracking-[0.10em] hidden sm:inline"
            style={{ color: 'var(--text-secondary)' }}
          >
            {door.tagline}
          </span>
        </div>

        {/* Large Display Title */}
        <h1
          className="font-bold tracking-[-0.035em] leading-[1.06]"
          style={{
            fontSize: 'clamp(2.25rem, 4.5vw, 3.85rem)',
            color: 'var(--text-primary)',
          }}
        >
          {door.title}
        </h1>

        {/* Editorial Summary */}
        <p
          className="mt-4 text-[15.5px] sm:text-[17px] leading-[1.65] max-w-[600px]"
          style={{ color: 'var(--text-secondary)' }}
        >
          {door.intro}
        </p>

        {/* Quick Stats Strip */}
        <div
          className="mt-8 pt-6 border-t flex flex-wrap items-center gap-x-8 gap-y-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {statsItems.map((stat) => (
            <div key={stat.label}>
              <div
                className="font-mono-tech text-[14px] sm:text-[15px] font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {stat.value}
              </div>
              <div
                className="font-mono-tech text-[10px] uppercase tracking-[0.12em] mt-0.5"
                style={{ color: 'var(--text-tertiary)' }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </header>

      {/* Scroll-Pinned Sticky Stacking Card Deck */}
      <section ref={deckRef} className="relative z-10 max-w-[1140px] mx-auto px-5 sm:px-8">
        {door.isCvDoor ? (
          <CvStickyDeck
            deckProgress={deckProgress}
            isDark={isDark}
            onOpenCvModal={onOpenCvModal}
            onStartProject={onStartProject}
          />
        ) : (
          door.projects.map((project, index) => (
            <StickyCardShell
              key={project.id}
              index={index}
              total={door.projects.length}
              deckProgress={deckProgress}
              isDark={isDark}
            >
              <ProjectCardBody project={project} index={index} isDark={isDark} />
            </StickyCardShell>
          ))
        )}
      </section>

      {/* Floating Reverse-Portal Pill Button */}
      <motion.button
        type="button"
        data-floating-back="true"
        onClick={onBackToDoors}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        className="group fixed bottom-7 left-7 z-[55] inline-flex items-center gap-2.5 rounded-full px-4 sm:px-5 py-2.5 text-[13px] font-medium backdrop-blur-md border cursor-pointer transition-colors"
        style={{
          backgroundColor: isDark
            ? 'rgba(42, 48, 58, 0.84)'
            : 'rgba(250, 249, 245, 0.88)',
          borderColor: isDark
            ? 'rgba(255, 255, 255, 0.14)'
            : 'rgba(22, 24, 29, 0.14)',
          color: 'var(--text-primary)',
          boxShadow: isDark
            ? '0 14px 32px rgba(0, 0, 0, 0.45)'
            : '0 14px 30px rgba(22, 24, 29, 0.14)',
        }}
      >
        <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
        <span>Back to the doors</span>
      </motion.button>
    </motion.div>
  );
};

export default CategoryView;
