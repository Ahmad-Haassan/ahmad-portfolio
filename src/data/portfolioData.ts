export type DoorId = 'ai-voice' | 'web-apps' | 'systems' | 'cv-skills';

export type CapabilityIconKey =
  | 'mic'
  | 'audio-waveform'
  | 'bot'
  | 'message-square'
  | 'calendar'
  | 'layers'
  | 'shield-check'
  | 'database'
  | 'wifi-off'
  | 'sparkles'
  | 'monitor-smartphone'
  | 'keyboard'
  | 'qr-code'
  | 'cpu'
  | 'lock'
  | 'briefcase'
  | 'graduation-cap'
  | 'code-2'
  | 'bar-chart-3'
  | 'printer';

export type ProjectIconKey =
  | 'cpu'
  | 'audio-waveform'
  | 'message-circle'
  | 'search'
  | 'shield-check'
  | 'terminal'
  | 'layout-dashboard'
  | 'radio'
  | 'workflow';

export type MockupType = 'desktop' | 'browser' | 'mobile' | 'architecture';

export type TimelineEraKey = 'amber' | 'olive' | 'emerald' | 'steel' | 'copper';

export interface ProfileData {
  fullName: string;
  firstName: string;
  headline: string;
  eyebrow: string;
  affiliation: string;
  location: string;
  availability: string;
  workMode: string;
  email: string;
  altEmail: string;
  github: string;
  githubHandle: string;
  linkedin: string;
  livePortfolio: string;
  avatar: string;
  portraitCaption: string;
  aboutParagraphs: string[];
  notepadRoles: string[];
  closingPitch: string;
}

export interface DoorCapability {
  icon: CapabilityIconKey;
  label: string;
}

export interface ProjectItem {
  id: string;
  repoName: string;
  title: string;
  categoryBadge: string;
  subtitle: string;
  description: string;
  features: [string, string, string];
  techStack: string[];
  highlights: string[];
  githubUrl: string;
  liveUrl: string | null;
  screenshotUrl: string | null;
  secondaryScreenshotUrl?: string | null;
  mockupType: MockupType;
  iconKey: ProjectIconKey;
  accentColor: string;
  footnote: string;
  metrics?: { label: string; value: string }[];
}

export interface DoorConfig {
  id: DoorId;
  navLabel: string;
  plaque: string;
  title: string;
  tagline: string;
  color: string;
  grooveColor: string;
  accentColor: string;
  capabilities: DoorCapability[];
  intro: string;
  projects: ProjectItem[];
  isCvDoor?: boolean;
}

export interface TimelineChapter {
  id: string;
  index: string;
  year: string;
  dateRange: string;
  era: TimelineEraKey;
  glowColor: string;
  dotColor: string;
  role: string;
  organization: string;
  highlights: string[];
}

export interface CvExperienceItem {
  role: string;
  company: string;
  employmentType: string;
  dates: string;
  duration: string;
  location: string;
  highlights: string[];
  skills: string[];
}

export interface CvEducationItem {
  institution: string;
  degree: string;
  dates: string;
  location: string;
  description: string;
  coursework: string[];
  skills: string[];
}

export interface GitHubLanguageStat {
  language: string;
  bytes: number;
  percentage: number;
  color: string;
}

export interface CvSkillGroup {
  category: string;
  skills: string[];
}

export interface CvData {
  summary: string;
  experience: CvExperienceItem[];
  education: CvEducationItem[];
  linkedinSkills: string[];
  skillGroups: CvSkillGroup[];
  githubStats: {
    totalPublicRepos: number;
    originalRepos: number;
    projectRepos: number;
    totalStars: number;
    totalForks: number;
    totalCodeBytes: number;
    fetchedAt: string;
  };
  githubLanguages: GitHubLanguageStat[];
  engineeringStack: {
    webAndBackend: string[];
    aiAndAudio: string[];
    desktopAndOs: string[];
    databasesAndIntegrations: string[];
    devopsAndTesting: string[];
  };
  contacts: {
    email: string;
    altEmail: string;
    github: string;
    linkedin: string;
    livePortfolio: string;
    location: string;
    openToWork: string;
  };
}

export const PROFILE: ProfileData = {
  fullName: 'Ahmad Hassan',
  firstName: 'Ahmad',
  headline: 'BSCS @ NIIT (2025-2029) | AI Engineer | Web Developer',
  eyebrow: 'BSCS @ NIIT · AI & Full-Stack',
  affiliation: 'Self-employed · NASTP Institute of Information Technology',
  location: 'Lahore, Punjab, Pakistan',
  availability: 'AVAILABLE FOR WORK',
  workMode: 'LAHORE · REMOTE & HYBRID',
  email: 'ahmad5712126@gmail.com',
  altEmail: 'ahmadd557125@gmail.com',
  github: 'https://github.com/Ahmad-Haassan',
  githubHandle: '@Ahmad-Haassan',
  linkedin: 'https://www.linkedin.com/in/ahmadhassan512/',
  livePortfolio: 'https://ahmad-portfolio-olive-nine.vercel.app/',
  avatar: '/avatar.png',
  portraitCaption: 'Lahore · BSCS @ NIIT',
  aboutParagraphs: [
    'I am a Computer Science student at NASTP Institute of Information Technology (NIIT) and software developer passionate about building autonomous AI agents, offline speech systems, and high-performance full-stack web applications.',
    'From local F5-TTS neural voice cloning and PyQt6 voice assistants to 60 FPS WebRTC remote desktop tooling and cryptographically verifiable Next.js platforms, I focus on engineering practical, production-ready software.',
    'Currently seeking software engineering internships, junior developer roles, or freelance collaborations where I can solve real-world problems and ship reliable products.',
  ],
  notepadRoles: [
    'AI Engineer',
    'Full-Stack Developer',
    'Voice AI Architect',
    'Systems Builder',
  ],
  closingPitch:
    "I'm open to software engineering internships, junior AI/full-stack roles, and freelance builds—autonomous AI agents, Next.js platforms, and desktop systems. Tell me what you're building and I'll respond promptly.",
};

export const DOORS: DoorConfig[] = [
  {
    id: 'ai-voice',
    navLabel: 'AI & Voice',
    plaque: 'AI & VOICE',
    title: 'AI & Voice Systems',
    tagline: 'AUTONOMOUS AGENTS THAT LISTEN, REASON & ACT',
    color: '#2D5D8A',
    grooveColor: '#244C72',
    accentColor: '#60A5FA',
    capabilities: [
      { icon: 'mic', label: 'Offline Vosk wake-word & Faster-Whisper STT' },
      { icon: 'audio-waveform', label: 'Neural voice cloning with F5-TTS Flow Matching' },
      { icon: 'bot', label: 'Autonomous Gemini AI reasoning & intent routing' },
      { icon: 'message-square', label: 'Meta WhatsApp Business Cloud API webhooks' },
      { icon: 'calendar', label: 'Google Calendar & Meet autonomous booking' },
    ],
    intro:
      'Privacy-first voice assistants, CPU-optimized neural speech synthesis studios, and conversational business agents engineered end-to-end in Python, PyTorch, and FastAPI.',
    projects: [
      {
        id: 'jarvis-voice-agent',
        repoName: 'JARVIS-Voice-Agent',
        title: 'JARVIS AI',
        categoryBadge: 'DESKTOP VOICE AI · PYTHON',
        subtitle: 'Always-listening offline desktop assistant with PyQt6 Arc Reactor HUD',
        description:
          'A privacy-first personal desktop AI assistant powered by a dual-stage offline speech pipeline (Vosk wake-word detection + local quantized Faster-Whisper STT), deep Windows OS automation, and a glowing PyQt6 Cyber-Ring HUD running at under 3% background CPU.',
        features: [
          'Vosk + Faster-Whisper',
          'PyQt6 Arc Reactor HUD',
          'Win32 OS Automation',
        ],
        techStack: [
          'Python 3.10+',
          'Vosk',
          'Faster-Whisper',
          'PyQt6',
          'pyttsx3 / Edge-TTS',
          'Google Gemini',
          'FastAPI',
          'pywin32 / psutil / pycaw',
          'Selenium',
        ],
        highlights: [
          'Zero cloud audio streaming while idle via lightweight offline Vosk wake-word detection triggering local quantized Faster-Whisper.',
          'Hardware-accelerated PyQt6 Cyber-Ring HUD pulsing with live microphone amplitude at under 3% background CPU.',
          'Smart Windows app indexer, single-phrase Work Mode routines, system telemetry diagnostics, and WhatsApp Desktop routing.',
        ],
        githubUrl: 'https://github.com/Ahmad-Haassan/JARVIS-Voice-Agent',
        liveUrl: null,
        screenshotUrl:
          'https://raw.githubusercontent.com/Ahmad-Haassan/JARVIS-Voice-Agent/main/docs/jarvis_hud_showcase.jpg',
        mockupType: 'desktop',
        iconKey: 'cpu',
        accentColor: '#38BDF8',
        footnote: 'Python · PyQt6 · Offline Speech Pipeline · MIT License',
        metrics: [
          { label: 'Idle CPU', value: '<3%' },
          { label: 'Speech', value: '100% Local' },
          { label: 'Stars', value: '1' },
        ],
      },
      {
        id: 'ahmad-voice-studio',
        repoName: 'Ahmad-Voice-Studio',
        title: 'Ahmad Voice Studio',
        categoryBadge: 'NEURAL TTS · F5-TTS',
        subtitle: 'Standalone Windows neural voice cloning & synthesis studio',
        description:
          'An offline desktop application for neural voice cloning and speech synthesis built with PyWebView, FFmpeg 24kHz dynamic audio normalization, real-time waveform inspection, and CPU-accelerated F5-TTS Flow Matching supporting Roman Urdu and English.',
        features: [
          'F5-TTS Flow Matching',
          'Instant Mid-Step Cancel',
          'FFmpeg 24kHz Pipeline',
        ],
        techStack: [
          'Python 3.10',
          'F5-TTS (DiT)',
          'PyTorch (CPU-Optimized)',
          'PyWebView',
          'FFmpeg (dynaudnorm)',
          'HTML5 / CSS3 / JS',
        ],
        highlights: [
          'Native glassmorphic PyWebView studio UI with live waveform recording, playback, and replay history drawer.',
          'CPU-optimized multi-threaded F5-TTS inference with custom DiT tensor alignment fixes and pre-forward PyTorch hooks for instant cancellation.',
          'CFG guidance scale controls (1.0–3.5), Draft/Studio/Master presets, and automated FFmpeg vocal filtering.',
        ],
        githubUrl: 'https://github.com/Ahmad-Haassan/Ahmad-Voice-Studio',
        liveUrl: null,
        screenshotUrl:
          'https://raw.githubusercontent.com/Ahmad-Haassan/Ahmad-Voice-Studio/main/assets/studio_active.png',
        secondaryScreenshotUrl:
          'https://raw.githubusercontent.com/Ahmad-Haassan/Ahmad-Voice-Studio/main/assets/preview.png',
        mockupType: 'desktop',
        iconKey: 'audio-waveform',
        accentColor: '#60A5FA',
        footnote: 'PyTorch CPU Inference · Roman Urdu & English · MIT License',
        metrics: [
          { label: 'Audio', value: '24kHz PCM' },
          { label: 'Presets', value: '16 / 24 / 32' },
          { label: 'Runtime', value: 'Offline' },
        ],
      },
      {
        id: 'whatsapp-business-agent',
        repoName: 'WhatsApp-Business-Agent',
        title: 'WhatsApp Business Agent',
        categoryBadge: 'AI AGENT · FASTAPI',
        subtitle: 'Conversational customer support & autonomous Google Meet booking',
        description:
          'A production-style conversational AI assistant automating WhatsApp business workflows with intent classification, Gemini-powered contextual FAQs, Meta Cloud API v21.0 signed webhooks, human hand-off, and autonomous Google Calendar + Meet scheduling.',
        features: [
          'Meta Cloud API v21.0',
          'Google Calendar + Meet',
          'React 18 Web Simulator',
        ],
        techStack: [
          'Python 3.10+',
          'FastAPI & Uvicorn',
          'Python-SocketIO',
          'Meta Graph API v21.0',
          'Google Calendar API v3',
          'Google Gemini AI',
          'React 18 & Vite',
        ],
        highlights: [
          'Extracts natural-language dates/times, checks Google Calendar availability, generates Google Meet links, and sends WhatsApp confirmations.',
          'Enterprise webhook gateway featuring X-Hub-Signature-256 cryptographic verification and async Socket.IO event streaming.',
          'Ships with an interactive React 18 + Vite web simulator, zero-credential simulation mode, and automated Python tests.',
        ],
        githubUrl: 'https://github.com/Ahmad-Haassan/WhatsApp-Business-Agent',
        liveUrl: null,
        screenshotUrl:
          'https://raw.githubusercontent.com/Ahmad-Haassan/WhatsApp-Business-Agent/main/docs/whatsapp_agent_showcase.png',
        mockupType: 'mobile',
        iconKey: 'message-circle',
        accentColor: '#34D399',
        footnote: 'FastAPI · X-Hub-Signature-256 · Google Calendar v3 · MIT',
        metrics: [
          { label: 'API', value: 'Graph v21.0' },
          { label: 'Calendar', value: 'Auto Meet' },
          { label: 'Stars', value: '1' },
        ],
      },
    ],
  },
  {
    id: 'web-apps',
    navLabel: 'Full-Stack Web',
    plaque: 'WEB APPS',
    title: 'Full-Stack Web Apps',
    tagline: 'FAST, VERIFIABLE & PRODUCTION-READY PLATFORMS',
    color: '#525566',
    grooveColor: '#434656',
    accentColor: '#94A3B8',
    capabilities: [
      { icon: 'layers', label: 'Next.js 15/16 App Router & React 19 engineering' },
      { icon: 'shield-check', label: 'SHA-256 hash chains & HMAC-signed audit receipts' },
      { icon: 'database', label: 'Supabase PostgreSQL with Row Level Security' },
      { icon: 'wifi-off', label: 'Offline-first IndexedDB queues & resilient sync' },
      { icon: 'sparkles', label: 'Multi-store crawlers & Gemini sentiment consensus' },
    ],
    intro:
      'Production-deployed TypeScript platforms built with Next.js 15/16, React 19, Tailwind CSS v4, and Supabase—spanning cryptographic examination engines and real-time AI price intelligence.',
    projects: [
      {
        id: 'shoplens',
        repoName: 'shoplens',
        title: 'ShopLens AI',
        categoryBadge: 'WEB APP · E-COMMERCE AI',
        subtitle: 'Multi-store price comparison & Gemini review sentiment engine',
        description:
          'An e-commerce intelligence engine that crawls and normalizes real-time pricing, specs, and availability across Daraz, Telemart, Symbios, Shopify stores, and OLX—paired with a Gemini Flash sentiment consensus analyzer that scores reviews 0–10 and filters spam.',
        features: [
          '5-Store Live Crawlers',
          'Gemini 0–10 Consensus',
          'Supabase Search History',
        ],
        techStack: [
          'Next.js 16',
          'React 19',
          'TypeScript',
          'Tailwind CSS v4',
          'Google Gemini Flash',
          'Playwright & Cheerio',
          'Tavily Search API',
          'Supabase SSR',
        ],
        highlights: [
          'Smart model matching across storage and variant differences with best-deal ranking and min/max budget filters.',
          'Gemini AI review consensus engine producing 0–10 sentiment scores, verified pros & cons, and executive purchase verdicts.',
          'Dual dark/light interface deployed live on Vercel with Supabase SSR persistence.',
        ],
        githubUrl: 'https://github.com/Ahmad-Haassan/shoplens',
        liveUrl: 'https://shoplens-6st8.vercel.app/',
        screenshotUrl:
          'https://raw.githubusercontent.com/Ahmad-Haassan/shoplens/main/docs/shoplens_preview_dark.png',
        secondaryScreenshotUrl:
          'https://raw.githubusercontent.com/Ahmad-Haassan/shoplens/main/docs/shoplens_preview.png',
        mockupType: 'browser',
        iconKey: 'search',
        accentColor: '#818CF8',
        footnote: 'Live on Vercel · Playwright · Cheerio · Gemini Flash · MIT',
        metrics: [
          { label: 'Retailers', value: '5+ Stores' },
          { label: 'Deploy', value: 'Vercel Live' },
          { label: 'Stars', value: '1' },
        ],
      },
      {
        id: 'exam-management-portal',
        repoName: 'exam-management-portal',
        title: 'Secure Exam Portal',
        categoryBadge: 'FULL-STACK · CRYPTOGRAPHY',
        subtitle: 'Offline-resilient, cryptographically verifiable examination platform',
        description:
          'An examination platform where assessments survive dropped connections via an offline-first IndexedDB answer queue and every submitted answer can be proven unchanged through per-attempt SHA-256 hash chains, HMAC-signed receipts, and public /verify audit pages.',
        features: [
          'SHA-256 Hash Chains',
          'IndexedDB Offline Sync',
          'QR-Verified PDF Reports',
        ],
        techStack: [
          'Next.js 15',
          'React 19',
          'TypeScript',
          'Supabase (PostgreSQL + RLS)',
          'IndexedDB (idb-keyval)',
          'TanStack Query',
          'Framer Motion',
          'PDFKit & QRCode',
        ],
        highlights: [
          'Monotonic clientSeq batch sync paired with server-authoritative deadlines so reconnects can never extend exam time.',
          'Seeded fair randomization with blueprint quotas, difficulty balance fairness reports, and multi-select partial credit grading.',
          'Dedicated Admin, Examiner, and Candidate workspaces with live monitoring, CSV question import, and dispute timelines.',
        ],
        githubUrl: 'https://github.com/Ahmad-Haassan/exam-management-portal',
        liveUrl: 'https://exam-management-portal.vercel.app',
        screenshotUrl: null,
        mockupType: 'browser',
        iconKey: 'shield-check',
        accentColor: '#38BDF8',
        footnote: 'Live on Vercel · Next.js 15 · Supabase RLS · HMAC Receipts',
        metrics: [
          { label: 'Audit', value: 'SHA-256' },
          { label: 'Offline', value: 'IndexedDB' },
          { label: 'Deploy', value: 'Vercel Live' },
        ],
      },
      {
        id: 'web-e-thon',
        repoName: 'Web-e-Thon',
        title: 'Web-e-Thon Exam Engine',
        categoryBadge: 'HACKATHON · NEXT.JS 16',
        subtitle: '"Don\'t trust us. Verify us." — 33-endpoint verifiable exam suite',
        description:
          'The Next.js 16 App Router & Supabase SSR hackathon edition of the cryptographically verifiable examination platform—expanding into 33 documented API endpoints across Admin, Examiner, and Candidate roles with Tailwind CSS v4, Zod v4, and a Vitest suite.',
        features: [
          '33 REST API Endpoints',
          'Supabase SSR + RLS',
          'Vitest Verified Suite',
        ],
        techStack: [
          'Next.js 16',
          'React 19',
          'TypeScript',
          'Supabase SSR & RLS',
          'Tailwind CSS v4',
          'TanStack Query',
          'Zod v4',
          'Vitest',
        ],
        highlights: [
          'Server-side cryptographic receipt and checkpoint secrets paired with PostgreSQL Row Level Security migrations.',
          'Offline-resilient candidate experience with IndexedDB persistence and automated database seeding.',
          'Over 1.04 MB of structured TypeScript powering 33 typed API endpoints deployed live on Vercel.',
        ],
        githubUrl: 'https://github.com/Ahmad-Haassan/Web-e-Thon',
        liveUrl: 'https://web-e-thon.vercel.app',
        screenshotUrl: null,
        mockupType: 'browser',
        iconKey: 'terminal',
        accentColor: '#A78BFA',
        footnote: 'Live on Vercel · Next.js 16 · 33 API Endpoints · Vitest',
        metrics: [
          { label: 'Endpoints', value: '33 APIs' },
          { label: 'Stack', value: 'Next.js 16' },
          { label: 'Tests', value: 'Vitest' },
        ],
      },
      {
        id: 'ahmad-portfolio',
        repoName: 'ahmad-portfolio',
        title: 'Developer Platform',
        categoryBadge: 'FRONTEND · INTERACTIVE',
        subtitle: 'Obsidian developer dashboard, Cmd+K palette & AI assistant',
        description:
          'A developer portfolio platform built with Next.js 16.4, React 19.3, TypeScript 5, Tailwind CSS v4, and Motion—featuring an interactive engineering dashboard, deep-dive architecture modals, Cmd+K command palette, and a built-in conversational AI assistant (/api/chat).',
        features: [
          'Cmd+K Command Palette',
          'AI Portfolio Assistant',
          'Interactive Architecture',
        ],
        techStack: [
          'Next.js 16.4',
          'React 19.3',
          'TypeScript 5',
          'Tailwind CSS v4',
          'Motion',
          'Lucide React',
        ],
        highlights: [
          'Interactive developer dashboard showcasing active CS learning roadmaps and engineering telemetry.',
          'Keyboard-first Command Palette (Cmd+K / Ctrl+K) with instant navigation and built-in /api/chat assistant.',
          'Deep-dive technical case studies for ShopLens, JARVIS, GHOST, and WhatsApp Business Agent.',
        ],
        githubUrl: 'https://github.com/Ahmad-Haassan/ahmad-portfolio',
        liveUrl: 'https://ahmad-portfolio-olive-nine.vercel.app/',
        screenshotUrl:
          'https://raw.githubusercontent.com/Ahmad-Haassan/ahmad-portfolio/master/public/showcase/portfolio_showcase.png',
        mockupType: 'browser',
        iconKey: 'layout-dashboard',
        accentColor: '#F472B6',
        footnote: 'Live on Vercel · Next.js 16.4 · React 19.3 · MIT License',
        metrics: [
          { label: 'Framework', value: 'Next 16.4' },
          { label: 'Palette', value: 'Cmd+K' },
          { label: 'Deploy', value: 'Vercel Live' },
        ],
      },
    ],
  },
  {
    id: 'systems',
    navLabel: 'Systems',
    plaque: 'SYSTEMS',
    title: 'Desktop & Remote Systems',
    tagline: 'LOW-LATENCY STREAMING & OS AUTOMATION',
    color: '#78AE78',
    grooveColor: '#669967',
    accentColor: '#6EE7B7',
    capabilities: [
      { icon: 'monitor-smartphone', label: '60 FPS WebRTC mobile-to-PC desktop streaming' },
      { icon: 'keyboard', label: 'Native C# Win32 SendInput hardware injection' },
      { icon: 'qr-code', label: 'Zero-app one-scan QR pairing & Cloudflare tunnels' },
      { icon: 'cpu', label: 'Local quantized speech & <3% CPU background HUDs' },
      { icon: 'lock', label: 'Session token cryptography & device revocation' },
    ],
    intro:
      'Systems-level desktop engineering bridging Electron, WebRTC, native C# Win32 input injection, PyQt6 GPU shaders, and offline neural audio runtimes on Windows.',
    projects: [
      {
        id: 'ghost-remote',
        repoName: 'ghost',
        title: 'GHOST Remote',
        categoryBadge: 'SYSTEMS · WEBRTC + C#',
        subtitle: 'Zero-budget QR-paired mobile-to-PC remote desktop & controller',
        description:
          'An open-source alternative to TeamViewer and AnyDesk that turns any mobile browser into a wireless trackpad, keyboard, and 60 FPS WebRTC desktop monitor with one QR scan—powered by Electron 33, native C# Win32 SendInput injection, and Cloudflare Quick Tunnels.',
        features: [
          '60 FPS WebRTC Stream',
          'C# Win32 SendInput',
          'Cloudflare Quick Tunnels',
        ],
        techStack: [
          'Electron 33',
          'Node.js & Express',
          'WebSockets (ws)',
          'WebRTC (60 FPS)',
          'C# (Win32 SendInput)',
          'Cloudflare Tunnels',
          'QRCode',
        ],
        highlights: [
          'Zero native phone app required—instant browser pairing over LAN or cross-network via Cloudflare Quick Tunnels without router port forwarding.',
          'Custom compiled C# Win32 SendInput injector (input_injector.cs) for low-latency hardware-level mouse, scroll, click, and keyboard input.',
          'Session token cryptography (cryptoManager.js) and authorized device manager to inspect and revoke paired phones anytime.',
        ],
        githubUrl: 'https://github.com/Ahmad-Haassan/ghost',
        liveUrl: null,
        screenshotUrl:
          'https://raw.githubusercontent.com/Ahmad-Haassan/ghost/main/docs/screenshots/01_mobile_pairing.png',
        secondaryScreenshotUrl:
          'https://raw.githubusercontent.com/Ahmad-Haassan/ghost/main/docs/screenshots/04_system_settings.png',
        mockupType: 'desktop',
        iconKey: 'radio',
        accentColor: '#4ADE80',
        footnote: 'Electron 33 · WebRTC 60 FPS · C# Win32 · Token Crypto',
        metrics: [
          { label: 'Stream', value: '60 FPS' },
          { label: 'Pairing', value: '1-Scan QR' },
          { label: 'Input', value: 'C# Win32' },
        ],
      },
      {
        id: 'offline-speech-os-architecture',
        repoName: 'JARVIS-Voice-Agent',
        title: 'Offline Speech & Win32 Core',
        categoryBadge: 'ARCHITECTURE · DEEP DIVE',
        subtitle: 'Cross-project blueprint: local speech inference & Windows OS hooks',
        description:
          'A unified systems engineering architecture spanning JARVIS, Ahmad Voice Studio, and GHOST: combining zero-cloud Vosk wake-word detection, quantized local Faster-Whisper transcription, PyTorch pre-forward diffusion cancellation hooks, PyQt6 GPU shaders (<3% CPU), and native Win32/SendInput orchestration.',
        features: [
          'Vosk + Faster-Whisper',
          'PyTorch Cancel Hooks',
          'Win32 & PyQt6 Core',
        ],
        techStack: [
          'Vosk Offline STT',
          'Faster-Whisper (Quantized)',
          'F5-TTS & PyTorch Hooks',
          'PyQt6 Shaders',
          'C# Win32 SendInput',
          'pywin32 / psutil / pycaw',
          'FFmpeg dynaudnorm',
        ],
        highlights: [
          'Dual-stage audio pipeline keeps idle voice listeners strictly offline on CPU while maintaining low-latency wake responsiveness.',
          'Pre-forward PyTorch hooks interrupt multi-step diffusion/ODE synthesis cleanly mid-generation without leaving orphaned worker threads.',
          'Direct OS integration across Windows audio endpoints (pycaw), process telemetry (psutil), window management (pywin32), and C# hardware input injection.',
        ],
        githubUrl: 'https://github.com/Ahmad-Haassan/JARVIS-Voice-Agent',
        liveUrl: null,
        screenshotUrl:
          'https://raw.githubusercontent.com/Ahmad-Haassan/ghost/main/docs/screenshots/04_system_settings.png',
        mockupType: 'architecture',
        iconKey: 'workflow',
        accentColor: '#34D399',
        footnote: 'Systems Architecture · JARVIS · Voice Studio · GHOST',
        metrics: [
          { label: 'Wake Loop', value: 'Offline' },
          { label: 'HUD Overhead', value: '<3% CPU' },
          { label: 'OS Layer', value: 'Win32 API' },
        ],
      },
    ],
  },
  {
    id: 'cv-skills',
    navLabel: 'CV & Skills',
    plaque: 'CV & SKILLS',
    title: 'Verified CV & Tech Stack',
    tagline: 'SYNCED WITH LINKEDIN & GITHUB TELEMETRY',
    color: '#C96B33',
    grooveColor: '#B05B28',
    accentColor: '#FDBA74',
    capabilities: [
      { icon: 'briefcase', label: 'AI & Software Developer experience (May 2025 – Now)' },
      { icon: 'graduation-cap', label: 'BSCS @ NASTP Institute of Information Technology' },
      { icon: 'code-2', label: '19 verified LinkedIn skills across AI & Full-Stack' },
      { icon: 'bar-chart-3', label: 'GitHub language telemetry across 9 public repos' },
      { icon: 'printer', label: 'Print-ready structured CV & direct contact links' },
    ],
    intro:
      'Complete, 100% verified curriculum vitae and engineering skill matrix synchronized directly with Ahmad Hassan’s LinkedIn profile and public GitHub repository telemetry.',
    projects: [],
    isCvDoor: true,
  },
];

export const TIMELINE: TimelineChapter[] = [
  {
    id: 'era-2026-suite',
    index: '01',
    year: '2026',
    dateRange: '2026 — PRESENT',
    era: 'amber',
    glowColor: 'rgba(212, 158, 76, 0.26)',
    dotColor: '#F5C77E',
    role: 'Open-Source AI Voice & Desktop Systems Suite',
    organization: 'GitHub @Ahmad-Haassan · 9 Public Repositories',
    highlights: [
      'Engineered JARVIS AI (offline Vosk + Faster-Whisper + PyQt6 Arc Reactor HUD) and Ahmad Voice Studio (CPU-accelerated F5-TTS Flow Matching voice cloning).',
      'Built GHOST Remote (60 FPS WebRTC mobile-to-PC streaming + C# Win32 SendInput + Cloudflare tunnels) and WhatsApp Business AI Agent (Meta Cloud API v21.0 + Google Calendar).',
      'Launched ShopLens AI (5-store live price crawler + Gemini sentiment consensus) and interactive Developer Platform on Vercel.',
    ],
  },
  {
    id: 'era-niit-bscs',
    index: '02',
    year: '2025',
    dateRange: 'SEP 2025 — SEP 2029',
    era: 'emerald',
    glowColor: 'rgba(76, 168, 124, 0.24)',
    dotColor: '#6EE7B7',
    role: 'Bachelor of Science in Computer Science (BSCS)',
    organization: 'NASTP Institute of Information Technology (NIIT) · Lahore, Pakistan',
    highlights: [
      'Pursuing a Bachelor of Science in Computer Science focused on Software Engineering, Artificial Intelligence, and Automation Systems.',
      'Core coursework: Data Structures & Algorithms (DSA), Object-Oriented Programming (OOP), AI & ML Fundamentals, and Full-Stack Web & Modern API Design.',
      'Actively translating computer science fundamentals into open-source AI agents, offline speech tools, and full-stack web applications.',
    ],
  },
  {
    id: 'era-next',
    index: '03',
    year: 'NEXT',
    dateRange: 'OPEN TO WORK',
    era: 'steel',
    glowColor: 'rgba(82, 134, 196, 0.24)',
    dotColor: '#7DD3FC',
    role: 'Internships, Junior Roles & Product Builds',
    organization: 'Lahore · Remote & Hybrid Worldwide',
    highlights: [
      'Actively seeking software engineering internships, junior AI/full-stack developer roles, and high-craft freelance collaborations.',
      'Focused on shipping reliable production software across autonomous LLM agents, Next.js/TypeScript web platforms, and low-latency desktop systems.',
      'Reach out directly at ahmad5712126@gmail.com or connect via LinkedIn (/in/ahmadhassan512) and GitHub (@Ahmad-Haassan).',
    ],
  },
];

export const CV_DATA: CvData = {
  summary:
    'Computer Science student at NASTP Institute of Information Technology (NIIT) and AI & Software Developer specializing in autonomous AI voice agents, offline speech synthesis, desktop automation, and production full-stack web applications with Next.js, React, TypeScript, Python, and Supabase.',
  experience: [
    {
      role: 'AI & Software Developer',
      company: 'Self-employed',
      employmentType: 'Freelance',
      dates: 'May 2025 – Present',
      duration: '1 yr 8 mos',
      location: 'Lahore, Punjab, Pakistan · Remote',
      highlights: [
        'Designed and deployed autonomous AI voice agents (JARVIS, Voice Studio) in Python to automate system tasks and voice synthesis.',
        'Developed full-stack, responsive web applications using Next.js, React, and TypeScript with clean RESTful architecture.',
        'Built automated integrations, including a WhatsApp AI business agent with appointment scheduling and lead routing.',
        'Applied clean code, Git version control, and modular design across 9 public GitHub repositories.',
      ],
      skills: [
        'Python',
        'Next.js',
        'React.js',
        'TypeScript',
        'Tailwind CSS',
        'Node.js',
        'REST APIs',
        'Artificial Intelligence (AI)',
        'Machine Learning',
        'Automation',
        'Git',
      ],
    },
  ],
  education: [
    {
      institution: 'NASTP Institute of Information Technology (NIIT)',
      degree: 'Bachelor of Science in Computer Science (BSCS)',
      dates: 'Sep 2025 – Sep 2029',
      location: 'Lahore, Punjab, Pakistan',
      description:
        'Pursuing a Bachelor of Science in Computer Science with a core focus on Software Engineering, Artificial Intelligence, and Automation Systems. Actively applying academic concepts to real-world software development by building open-source AI agents, voice assistants, and enterprise automation tools.',
      coursework: [
        'Data Structures and Algorithms (DSA)',
        'Object-Oriented Programming (OOP)',
        'Artificial Intelligence and Machine Learning Fundamentals',
        'Full-Stack Web Development & Modern API Design',
      ],
      skills: [
        'Computer Science',
        'Software Development',
        'C++',
        'Data Structures',
        'Object-Oriented Programming (OOP)',
        'Python',
        'JavaScript',
        'HTML',
        'CSS',
      ],
    },
  ],
  linkedinSkills: [
    'Python',
    'Next.js',
    'React.js',
    'TypeScript',
    'Node.js',
    'JavaScript',
    'Tailwind CSS',
    'REST APIs',
    'Artificial Intelligence (AI)',
    'Machine Learning',
    'Automation',
    'Git',
    'Software Development',
    'C++',
    'Data Structures',
    'Object-Oriented Programming (OOP)',
    'HTML',
    'CSS',
    'Computer Science',
  ],
  skillGroups: [
    {
      category: 'Languages & CS Core',
      skills: [
        'TypeScript',
        'Python',
        'JavaScript',
        'C++',
        'C#',
        'SQL / PLpgSQL',
        'Data Structures',
        'Object-Oriented Programming (OOP)',
        'Computer Science',
      ],
    },
    {
      category: 'Full-Stack Web',
      skills: [
        'Next.js',
        'React.js',
        'Node.js',
        'Tailwind CSS',
        'REST APIs',
        'HTML',
        'CSS',
        'Supabase (PostgreSQL + RLS)',
        'FastAPI',
      ],
    },
    {
      category: 'AI, Speech & Automation',
      skills: [
        'Artificial Intelligence (AI)',
        'Machine Learning',
        'Automation',
        'F5-TTS & PyTorch',
        'Faster-Whisper & Vosk',
        'Google Gemini AI',
        'Meta WhatsApp Cloud API',
      ],
    },
    {
      category: 'Systems & Engineering',
      skills: [
        'Software Development',
        'Git',
        'Electron & WebRTC',
        'PyQt6 & PyWebView',
        'Win32 API / SendInput',
        'IndexedDB & SHA-256 Chains',
        'Vercel & Vitest',
      ],
    },
  ],
  githubStats: {
    totalPublicRepos: 9,
    originalRepos: 9,
    projectRepos: 8,
    totalStars: 3,
    totalForks: 1,
    totalCodeBytes: 3474939,
    fetchedAt: '2026-12-07',
  },
  githubLanguages: [
    { language: 'TypeScript', bytes: 1942531, percentage: 55.9, color: '#3178C6' },
    { language: 'Python', bytes: 928010, percentage: 26.71, color: '#3776AB' },
    { language: 'HTML', bytes: 323549, percentage: 9.31, color: '#E34F26' },
    { language: 'JavaScript', bytes: 138820, percentage: 3.99, color: '#F7DF1E' },
    { language: 'CSS', bytes: 64166, percentage: 1.85, color: '#563D7C' },
    { language: 'PLpgSQL', bytes: 36848, percentage: 1.06, color: '#336791' },
    { language: 'C#', bytes: 17295, percentage: 0.5, color: '#178600' },
    { language: 'Shell / Scripts / Docker', bytes: 23720, percentage: 0.68, color: '#89E051' },
  ],
  engineeringStack: {
    webAndBackend: [
      'Next.js (15 & 16 App Router)',
      'React (18 & 19)',
      'Tailwind CSS (v3 & v4)',
      'FastAPI',
      'Express.js',
      'WebSockets (ws, Python-SocketIO)',
      'TanStack React Query',
      'Zod',
      'Framer Motion',
      'Vite',
    ],
    aiAndAudio: [
      'F5-TTS (Flow Matching Neural Voice Cloning)',
      'PyTorch',
      'Faster-Whisper (Local Quantized STT)',
      'Vosk (Offline Wake-Word & STT)',
      'Google Gemini AI',
      'pyttsx3 / Edge-TTS',
      'FFmpeg (dynaudnorm)',
    ],
    desktopAndOs: [
      'Electron 33',
      'PyQt6 (HUD & Shaders)',
      'PyWebView',
      'WebRTC (60 FPS Streaming)',
      'Win32 API / SendInput (C#)',
      'Cloudflare Quick Tunnels',
      'pyautogui / psutil / pywin32 / pycaw',
    ],
    databasesAndIntegrations: [
      'Supabase (PostgreSQL + RLS + SSR)',
      'IndexedDB (idb-keyval)',
      'Meta WhatsApp Business Cloud API (v21.0)',
      'Google Calendar API v3',
      'Playwright & Cheerio',
      'Tavily Search API',
      'PDFKit & QRCode',
      'SHA-256 Hash Chains & HMAC Receipts',
    ],
    devopsAndTesting: ['Vercel', 'Git & GitHub', 'Docker', 'Vitest', 'ESLint'],
  },
  contacts: {
    email: 'ahmad5712126@gmail.com',
    altEmail: 'ahmadd557125@gmail.com',
    github: 'https://github.com/Ahmad-Haassan',
    linkedin: 'https://www.linkedin.com/in/ahmadhassan512/',
    livePortfolio: 'https://ahmad-portfolio-olive-nine.vercel.app/',
    location: 'Lahore, Punjab, Pakistan',
    openToWork: 'Lahore · Remote & Hybrid',
  },
};
