import { useCallback, useEffect, useRef, useState } from 'react';

type GamePhase = 'idle' | 'playing' | 'gameover';
type EnemyKind = 'drone' | 'fighter' | 'gunship';

interface PlayerLaser {
  x: number;
  y: number;
  vx: number;
  length: number;
  damage: number;
}

interface EnemyBolt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

interface EnemyShip {
  kind: EnemyKind;
  x: number;
  y: number;
  baseY: number;
  vx: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  scoreValue: number;
  phase: number;
  amp: number;
  freq: number;
  fireCooldown: number;
  hitFlash: number;
  swoopTargetY: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  drag: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
  lineWidth: number;
}

interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface ContrailDot {
  x: number;
  y: number;
  size: number;
  alpha: number;
}

interface SkyMote {
  x: number;
  y: number;
  speed: number;
  len: number;
  alpha: number;
}

interface EngineState {
  phase: GamePhase;
  width: number;
  height: number;
  elapsed: number;
  gridOffset: number;
  farOffset: number;
  score: number;
  wave: number;
  enemiesDowned: number;
  hull: number;
  maxHull: number;
  nextSpawnIn: number;
  shakeTimer: number;
  shakeMagnitude: number;
  waveBannerTimer: number;
  waveBannerText: string;
  fireCooldown: number;
  muzzleFlash: number;
  pointerDown: boolean;
  player: {
    x: number;
    y: number;
    vy: number;
    targetY: number | null;
    pitch: number;
    invulnTimer: number;
    afterburnerPhase: number;
    hitFlash: number;
  };
  keys: {
    up: boolean;
    down: boolean;
    fire: boolean;
  };
  lasers: PlayerLaser[];
  enemyBolts: EnemyBolt[];
  enemies: EnemyShip[];
  particles: Particle[];
  rings: ShockwaveRing[];
  popups: FloatingPopup[];
  contrail: ContrailDot[];
  motes: SkyMote[];
}

const MAX_HULL = 3;
const PLAYFIELD_PAD_TOP = 24;
const PLAYFIELD_PAD_BOTTOM = 24;
const KEY_MOVE_SPEED = 315;
const AUTO_FIRE_INTERVAL = 0.25;
const RAPID_FIRE_INTERVAL = 0.115;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function createInitialMotes(width: number, height: number): SkyMote[] {
  const motes: SkyMote[] = [];
  for (let i = 0; i < 24; i += 1) {
    motes.push({
      x: Math.random() * width,
      y: 12 + Math.random() * Math.max(40, height - 24),
      speed: 45 + Math.random() * 115,
      len: 4 + Math.random() * 14,
      alpha: 0.14 + Math.random() * 0.26,
    });
  }
  return motes;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function ArcadeGameStrip() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [phase, setPhase] = useState<GamePhase>('idle');
  const [score, setScore] = useState<number>(0);
  const [wave, setWave] = useState<number>(1);
  const [hull, setHull] = useState<number>(MAX_HULL);
  const [enemiesDowned, setEnemiesDowned] = useState<number>(0);

  const isDarkRef = useRef<boolean>(false);
  const isKeyboardActiveRef = useRef<boolean>(false);
  const isInViewportRef = useRef<boolean>(true);
  const activePointerIdRef = useRef<number | null>(null);

  const engineRef = useRef<EngineState>({
    phase: 'idle',
    width: 960,
    height: 220,
    elapsed: 0,
    gridOffset: 0,
    farOffset: 0,
    score: 0,
    wave: 1,
    enemiesDowned: 0,
    hull: MAX_HULL,
    maxHull: MAX_HULL,
    nextSpawnIn: 0.7,
    shakeTimer: 0,
    shakeMagnitude: 0,
    waveBannerTimer: 0,
    waveBannerText: '',
    fireCooldown: 0,
    muzzleFlash: 0,
    pointerDown: false,
    player: {
      x: 72,
      y: 110,
      vy: 0,
      targetY: null,
      pitch: 0,
      invulnTimer: 0,
      afterburnerPhase: 0,
      hitFlash: 0,
    },
    keys: {
      up: false,
      down: false,
      fire: false,
    },
    lasers: [],
    enemyBolts: [],
    enemies: [],
    particles: [],
    rings: [],
    popups: [],
    contrail: [],
    motes: createInitialMotes(960, 220),
  });

  // Live theme sync with document.documentElement[data-theme]
  useEffect(() => {
    const syncTheme = () => {
      const attr = document.documentElement.getAttribute('data-theme');
      isDarkRef.current = attr === 'dark';
    };
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  // Track viewport visibility so off-screen idle loop stays lightweight and keys never hijack off-screen
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewportRef.current = entry.isIntersecting;
        if (!entry.isIntersecting) {
          isKeyboardActiveRef.current = false;
          const eng = engineRef.current;
          eng.keys.up = false;
          eng.keys.down = false;
          eng.keys.fire = false;
          eng.pointerDown = false;
        }
      },
      { threshold: 0.05 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  // Release keyboard capture when clicking anywhere outside the arcade strip
  useEffect(() => {
    const handleOutsidePointerDown = (e: PointerEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target as Node)) {
        isKeyboardActiveRef.current = false;
        const eng = engineRef.current;
        eng.keys.up = false;
        eng.keys.down = false;
        eng.keys.fire = false;
      }
    };
    window.addEventListener('pointerdown', handleOutsidePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handleOutsidePointerDown);
  }, []);

  const spawnExplosion = useCallback(
    (
      x: number,
      y: number,
      colors: string[],
      count: number,
      speedScale = 1,
      ringRadius = 30,
      ringColor = '#E9CD7B',
    ) => {
      const eng = engineRef.current;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
        const spd = (55 + Math.random() * 165) * speedScale;
        const maxLife = 0.24 + Math.random() * 0.32;
        eng.particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          size: 1.5 + Math.random() * 2.5,
          color: colors[i % colors.length] ?? '#E9CD7B',
          alpha: 1,
          life: maxLife,
          maxLife,
          drag: 2.2,
        });
      }
      if (ringRadius > 0) {
        eng.rings.push({
          x,
          y,
          radius: 5,
          maxRadius: ringRadius,
          color: ringColor,
          life: 0.3,
          maxLife: 0.3,
          lineWidth: 2,
        });
      }
    },
    [],
  );

  const firePlayerVolley = useCallback((eng: EngineState) => {
    const p = eng.player;
    const muzzleX = p.x + 24;
    const upperY = p.y - 6;
    const lowerY = p.y + 6;

    eng.lasers.push(
      { x: muzzleX, y: upperY, vx: 720, length: 18, damage: 1 },
      { x: muzzleX, y: lowerY, vx: 720, length: 18, damage: 1 },
    );
    eng.muzzleFlash = 0.065;

    // Tiny golden muzzle sparks
    for (let i = 0; i < 2; i += 1) {
      eng.particles.push({
        x: muzzleX + 2,
        y: i === 0 ? upperY : lowerY,
        vx: 110 + Math.random() * 80,
        vy: (Math.random() - 0.5) * 45,
        size: 1.4,
        color: '#FFF6D1',
        alpha: 0.9,
        life: 0.1,
        maxLife: 0.1,
        drag: 4,
      });
    }
  }, []);

  const startSortie = useCallback(() => {
    const eng = engineRef.current;
    const jetX = Math.min(82, Math.max(54, Math.round(eng.width * 0.08)));

    eng.phase = 'playing';
    eng.elapsed = 0;
    eng.score = 0;
    eng.wave = 1;
    eng.enemiesDowned = 0;
    eng.hull = MAX_HULL;
    eng.nextSpawnIn = 0.55;
    eng.shakeTimer = 0;
    eng.shakeMagnitude = 0;
    eng.waveBannerTimer = 1.65;
    eng.waveBannerText = 'WAVE 01 // AIRSPACE ACTIVE';
    eng.fireCooldown = 0.08;
    eng.muzzleFlash = 0;
    eng.pointerDown = false;

    eng.player = {
      x: jetX,
      y: eng.height * 0.5,
      vy: 0,
      targetY: null,
      pitch: 0,
      invulnTimer: 0.5,
      afterburnerPhase: 0,
      hitFlash: 0,
    };

    eng.keys.up = false;
    eng.keys.down = false;
    eng.keys.fire = false;

    eng.lasers = [];
    eng.enemyBolts = [];
    eng.enemies = [];
    eng.particles = [];
    eng.rings = [];
    eng.popups = [];
    eng.contrail = [];

    isKeyboardActiveRef.current = true;
    canvasWrapRef.current?.focus({ preventScroll: true });

    setScore(0);
    setWave(1);
    setHull(MAX_HULL);
    setEnemiesDowned(0);
    setPhase('playing');
  }, []);

  // Scroll-safe keyboard controls: preventDefault ONLY when playing, active & in viewport
  useEffect(() => {
    const isEditable = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      if (!el) return false;
      return (
        el.tagName === 'INPUT' ||
        el.tagName === 'TEXTAREA' ||
        el.tagName === 'SELECT' ||
        el.isContentEditable
      );
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      const isControlKey =
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'KeyW' ||
        code === 'KeyS' ||
        code === 'Space';

      if (!isControlKey) return;

      const eng = engineRef.current;
      if (eng.phase !== 'playing') return;
      if (isEditable(e.target)) return;

      const focusInsideStrip =
        Boolean(document.activeElement) &&
        Boolean(containerRef.current?.contains(document.activeElement));

      if (!((isKeyboardActiveRef.current || focusInsideStrip) && isInViewportRef.current)) {
        return;
      }

      if (code === 'ArrowUp' || code === 'ArrowDown' || code === 'Space') {
        e.preventDefault();
      }

      if (code === 'ArrowUp' || code === 'KeyW') {
        eng.keys.up = true;
        eng.player.targetY = null;
      } else if (code === 'ArrowDown' || code === 'KeyS') {
        eng.keys.down = true;
        eng.player.targetY = null;
      } else if (code === 'Space') {
        eng.keys.fire = true;
        if (!e.repeat && eng.fireCooldown > 0.05) {
          eng.fireCooldown = 0;
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const eng = engineRef.current;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        eng.keys.up = false;
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        eng.keys.down = false;
      } else if (e.code === 'Space') {
        eng.keys.fire = false;
      }
    };

    const handleWindowBlur = () => {
      const eng = engineRef.current;
      eng.keys.up = false;
      eng.keys.down = false;
      eng.keys.fire = false;
      eng.pointerDown = false;
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, []);

  // Main 60 FPS Retina Canvas Resize + Combat Physics + Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = canvasWrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const updateCanvasSize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const eng = engineRef.current;
      eng.width = rect.width;
      eng.height = rect.height;
      eng.player.x = Math.min(82, Math.max(54, Math.round(rect.width * 0.08)));
      eng.player.y = clamp(eng.player.y, PLAYFIELD_PAD_TOP, rect.height - PLAYFIELD_PAD_BOTTOM);
      if (eng.motes.length === 0) {
        eng.motes = createInitialMotes(rect.width, rect.height);
      }
    };

    updateCanvasSize();
    const ro = new ResizeObserver(updateCanvasSize);
    ro.observe(wrap);

    const spawnEnemy = (eng: EngineState) => {
      const minY = PLAYFIELD_PAD_TOP + 6;
      const maxY = eng.height - PLAYFIELD_PAD_BOTTOM - 6;
      const spanY = Math.max(40, maxY - minY);
      const waveFactor = 1 + (eng.wave - 1) * 0.11;

      const roll = Math.random();
      let kind: EnemyKind = 'drone';

      if (eng.wave >= 2 && roll > 0.78) {
        kind = 'gunship';
      } else if (roll > (eng.wave === 1 ? 0.62 : 0.42)) {
        kind = 'fighter';
      } else {
        kind = 'drone';
      }

      const spawnX = eng.width + 38;
      const baseY = minY + Math.random() * spanY;

      if (kind === 'drone') {
        const amp = Math.min(34, spanY * 0.24) * (0.55 + Math.random() * 0.45);
        eng.enemies.push({
          kind: 'drone',
          x: spawnX,
          y: baseY,
          baseY: clamp(baseY, minY + amp * 0.5, maxY - amp * 0.5),
          vx: (155 + Math.random() * 48) * waveFactor,
          w: 28,
          h: 18,
          hp: 1,
          maxHp: 1,
          scoreValue: 100,
          phase: Math.random() * Math.PI * 2,
          amp,
          freq: 2.8 + Math.random() * 1.4,
          fireCooldown: 1.05 + Math.random() * 1.25,
          hitFlash: 0,
          swoopTargetY: baseY,
        });
      } else if (kind === 'fighter') {
        const swoopTargetY = clamp(
          eng.player.y + (Math.random() - 0.5) * 48,
          minY + 10,
          maxY - 10,
        );
        eng.enemies.push({
          kind: 'fighter',
          x: spawnX,
          y: baseY,
          baseY,
          vx: (178 + Math.random() * 44) * waveFactor,
          w: 36,
          h: 22,
          hp: 2,
          maxHp: 2,
          scoreValue: 150,
          phase: Math.random() * Math.PI * 2,
          amp: 14,
          freq: 2.1,
          fireCooldown: 0.85 + Math.random() * 0.85,
          hitFlash: 0,
          swoopTargetY,
        });
      } else {
        const clampedY = clamp(baseY, minY + 14, maxY - 14);
        eng.enemies.push({
          kind: 'gunship',
          x: spawnX + 12,
          y: clampedY,
          baseY: clampedY,
          vx: (96 + Math.random() * 24) * Math.min(1.45, waveFactor),
          w: 48,
          h: 28,
          hp: 4,
          maxHp: 4,
          scoreValue: 250,
          phase: Math.random() * Math.PI * 2,
          amp: 16,
          freq: 1.35,
          fireCooldown: 1.15 + Math.random() * 0.65,
          hitFlash: 0,
          swoopTargetY: clampedY,
        });
      }

      const baseDelay = Math.max(0.54, 1.34 - (eng.wave - 1) * 0.11);
      eng.nextSpawnIn = baseDelay * (0.76 + Math.random() * 0.5);
    };

    const damagePlayer = (eng: EngineState) => {
      if (eng.player.invulnTimer > 0 || eng.phase !== 'playing') return;

      eng.hull = Math.max(0, eng.hull - 1);
      setHull(eng.hull);
      eng.player.hitFlash = 0.18;

      if (eng.hull <= 0) {
        eng.phase = 'gameover';
        eng.shakeTimer = 0.34;
        eng.shakeMagnitude = 7;
        eng.keys.up = false;
        eng.keys.down = false;
        eng.keys.fire = false;
        eng.pointerDown = false;

        spawnExplosion(
          eng.player.x,
          eng.player.y,
          ['#EF4444', '#F59E0B', '#E9CD7B', '#FFF6D1'],
          30,
          1.35,
          56,
          '#EF4444',
        );
        eng.rings.push({
          x: eng.player.x,
          y: eng.player.y,
          radius: 4,
          maxRadius: 34,
          color: '#E9CD7B',
          life: 0.24,
          maxLife: 0.24,
          lineWidth: 2,
        });
        setPhase('gameover');
      } else {
        eng.player.invulnTimer = 1.15;
        eng.shakeTimer = 0.22;
        eng.shakeMagnitude = 4.5;
        spawnExplosion(
          eng.player.x + 6,
          eng.player.y,
          ['#EF4444', '#FCA5A5', '#E9CD7B'],
          14,
          0.9,
          34,
          '#EF4444',
        );
      }
    };

    const destroyEnemy = (eng: EngineState, enemy: EnemyShip, index: number) => {
      eng.enemies.splice(index, 1);

      eng.score += enemy.scoreValue;
      eng.enemiesDowned += 1;
      setScore(eng.score);
      setEnemiesDowned(eng.enemiesDowned);

      const nextWave = 1 + Math.floor(eng.enemiesDowned / 7);
      if (nextWave > eng.wave) {
        eng.wave = nextWave;
        setWave(nextWave);
        eng.waveBannerText = `WAVE ${String(nextWave).padStart(2, '0')} // HOSTILES ESCALATING`;
        eng.waveBannerTimer = 1.9;
      }

      const isHeavy = enemy.kind === 'gunship';
      eng.shakeTimer = Math.max(eng.shakeTimer, isHeavy ? 0.2 : 0.11);
      eng.shakeMagnitude = Math.max(eng.shakeMagnitude, isHeavy ? 4.2 : 2.1);

      spawnExplosion(
        enemy.x,
        enemy.y,
        isHeavy
          ? ['#FFF6D1', '#E9CD7B', '#EF4444', '#F97316', '#94A3B8']
          : ['#FFF6D1', '#E9CD7B', '#EF4444', '#FCA5A5'],
        isHeavy ? 26 : 16,
        isHeavy ? 1.25 : 0.95,
        isHeavy ? 46 : 30,
        isHeavy ? '#EF4444' : '#E9CD7B',
      );

      if (isHeavy) {
        eng.rings.push({
          x: enemy.x,
          y: enemy.y,
          radius: 4,
          maxRadius: 30,
          color: '#E9CD7B',
          life: 0.24,
          maxLife: 0.24,
          lineWidth: 1.8,
        });
      }

      eng.popups.push({
        x: enemy.x,
        y: enemy.y - 10,
        text: `+${enemy.scoreValue}`,
        color: isHeavy ? '#E9CD7B' : '#F5DE98',
        life: 0.72,
        maxLife: 0.72,
      });
    };

    const drawPlayerJet = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      pitch: number,
      afterburnerPhase: number,
      invulnTimer: number,
      hitFlash: number,
      muzzleFlash: number,
      isDark: boolean,
      isPlaying: boolean,
    ) => {
      c.save();
      c.translate(x, y);
      c.rotate(pitch);

      // Invulnerability shield shimmer ring
      if (invulnTimer > 0) {
        const pulse = 0.45 + Math.sin(invulnTimer * 28) * 0.35;
        c.save();
        c.beginPath();
        c.ellipse(2, 0, 32, 18, 0, 0, Math.PI * 2);
        c.strokeStyle = `rgba(233, 205, 123, ${(pulse * 0.75).toFixed(3)})`;
        c.lineWidth = 1.4;
        c.setLineDash([4, 3]);
        c.stroke();
        c.setLineDash([]);
        c.restore();
      }

      const bankScaleY = 1 - Math.min(0.18, Math.abs(pitch) * 0.45);
      c.scale(1, bankScaleY);

      // Twin Afterburner Plumes
      const flamePulse = 0.75 + Math.sin(afterburnerPhase * 2.4) * 0.25;
      const flameLen = (isPlaying ? 15 : 11) + flamePulse * (isPlaying ? 10 : 5);

      for (const offsetY of [-4.2, 4.2]) {
        const outerGrad = c.createLinearGradient(-16, offsetY, -16 - flameLen, offsetY);
        outerGrad.addColorStop(0, 'rgba(255, 248, 214, 0.95)');
        outerGrad.addColorStop(0.35, 'rgba(233, 205, 123, 0.85)');
        outerGrad.addColorStop(0.75, 'rgba(234, 88, 12, 0.45)');
        outerGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');

        c.beginPath();
        c.moveTo(-16, offsetY - 2.3);
        c.lineTo(-16 - flameLen, offsetY);
        c.lineTo(-16, offsetY + 2.3);
        c.closePath();
        c.fillStyle = outerGrad;
        c.fill();

        // White-hot inner thrust needle
        c.beginPath();
        c.moveTo(-16, offsetY - 1.1);
        c.lineTo(-16 - flameLen * 0.5, offsetY);
        c.lineTo(-16, offsetY + 1.1);
        c.closePath();
        c.fillStyle = '#FFFFFF';
        c.fill();
      }

      // Upper & Lower Swept Delta Wings
      const wingGrad = c.createLinearGradient(-12, -16, 12, 16);
      if (hitFlash > 0) {
        wingGrad.addColorStop(0, '#FCA5A5');
        wingGrad.addColorStop(1, '#EF4444');
      } else if (isDark) {
        wingGrad.addColorStop(0, '#CBD5E1');
        wingGrad.addColorStop(0.5, '#64748B');
        wingGrad.addColorStop(1, '#334155');
      } else {
        wingGrad.addColorStop(0, '#475569');
        wingGrad.addColorStop(0.5, '#29303D');
        wingGrad.addColorStop(1, '#1A1F28');
      }

      c.beginPath();
      c.moveTo(8, -3);
      c.lineTo(-9, -15.5);
      c.lineTo(-15, -14.5);
      c.lineTo(-11, -3.5);
      c.lineTo(-11, 3.5);
      c.lineTo(-15, 14.5);
      c.lineTo(-9, 15.5);
      c.lineTo(8, 3);
      c.closePath();
      c.fillStyle = wingGrad;
      c.fill();
      c.lineWidth = 0.9;
      c.strokeStyle = isDark ? 'rgba(241, 245, 249, 0.35)' : 'rgba(15, 23, 42, 0.4)';
      c.stroke();

      // Brushed-Brass Wing Accent Stripes
      c.strokeStyle = '#E9CD7B';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(-6, -12.5);
      c.lineTo(-10.5, -12.2);
      c.moveTo(-6, 12.5);
      c.lineTo(-10.5, 12.2);
      c.stroke();

      // Twin Wingtip Laser Pods
      c.fillStyle = '#C69F47';
      c.fillRect(-5, -15.8, 8, 1.8);
      c.fillRect(-5, 14, 8, 1.8);

      // Rear Vertical Tail Stabilizers
      c.fillStyle = isDark ? '#475569' : '#334155';
      c.beginPath();
      c.moveTo(-12, -5.5);
      c.lineTo(-19, -9.5);
      c.lineTo(-17.5, -3.5);
      c.closePath();
      c.fill();

      c.beginPath();
      c.moveTo(-12, 5.5);
      c.lineTo(-19, 9.5);
      c.lineTo(-17.5, 3.5);
      c.closePath();
      c.fill();

      // Main Sleek Brushed-Brass & Metallic Fuselage
      const bodyGrad = c.createLinearGradient(-16, -7, 25, 7);
      if (hitFlash > 0) {
        bodyGrad.addColorStop(0, '#FEE2E2');
        bodyGrad.addColorStop(1, '#EF4444');
      } else {
        bodyGrad.addColorStop(0, '#F5DF99');
        bodyGrad.addColorStop(0.45, '#D4AF5A');
        bodyGrad.addColorStop(0.82, '#9A762B');
        bodyGrad.addColorStop(1, '#F3E2AE');
      }

      c.beginPath();
      c.moveTo(25, 0); // Sharp nose cone
      c.quadraticCurveTo(13, -5.5, -2, -5.8);
      c.lineTo(-16.5, -5.2);
      c.lineTo(-17.5, -2.5);
      c.lineTo(-15.5, 0);
      c.lineTo(-17.5, 2.5);
      c.lineTo(-16.5, 5.2);
      c.lineTo(-2, 5.8);
      c.quadraticCurveTo(13, 5.5, 25, 0);
      c.closePath();
      c.fillStyle = bodyGrad;
      c.fill();

      c.lineWidth = 0.9;
      c.strokeStyle = isDark ? 'rgba(255, 249, 224, 0.72)' : 'rgba(92, 69, 20, 0.6)';
      c.stroke();

      // Subtle Fuselage Center Specular Ridge
      c.beginPath();
      c.moveTo(-13, 0);
      c.lineTo(22, 0);
      c.strokeStyle = 'rgba(255, 252, 235, 0.35)';
      c.lineWidth = 0.9;
      c.stroke();

      // Tinted Glass Cockpit Canopy
      const canopyGrad = c.createLinearGradient(1, -3, 14, 3);
      canopyGrad.addColorStop(0, '#0F172A');
      canopyGrad.addColorStop(0.45, '#1E293B');
      canopyGrad.addColorStop(1, '#38BDF8');

      c.beginPath();
      c.ellipse(7.5, 0, 7.2, 2.7, 0, 0, Math.PI * 2);
      c.fillStyle = canopyGrad;
      c.fill();

      // Canopy specular highlight streak
      c.beginPath();
      c.ellipse(9.2, -0.8, 3.8, 0.9, -0.1, 0, Math.PI * 2);
      c.fillStyle = 'rgba(224, 242, 254, 0.75)';
      c.fill();

      // Muzzle Flash Glow when firing
      if (muzzleFlash > 0) {
        const flashAlpha = muzzleFlash / 0.065;
        c.fillStyle = `rgba(255, 247, 214, ${(flashAlpha * 0.9).toFixed(3)})`;
        c.beginPath();
        c.arc(24, -6, 3.8 * flashAlpha, 0, Math.PI * 2);
        c.arc(24, 6, 3.8 * flashAlpha, 0, Math.PI * 2);
        c.fill();
      }

      c.restore();
    };

    const drawEnemyShip = (
      c: CanvasRenderingContext2D,
      enemy: EnemyShip,
      isDark: boolean,
      elapsed: number,
    ) => {
      c.save();
      c.translate(enemy.x, enemy.y);

      const isFlashing = enemy.hitFlash > 0;
      const flicker = 0.7 + Math.sin(elapsed * 22 + enemy.phase) * 0.3;

      if (enemy.kind === 'drone') {
        // Rear crimson thruster
        c.beginPath();
        c.moveTo(12, -2.2);
        c.lineTo(18 + flicker * 5, 0);
        c.lineTo(12, 2.2);
        c.closePath();
        c.fillStyle = 'rgba(248, 113, 113, 0.85)';
        c.fill();

        // Agile Chevron Interceptor Drone facing left
        c.beginPath();
        c.moveTo(-14, 0);
        c.lineTo(5, -9.5);
        c.lineTo(13, -7);
        c.lineTo(7, 0);
        c.lineTo(13, 7);
        c.lineTo(5, 9.5);
        c.closePath();

        c.fillStyle = isFlashing ? '#FFFFFF' : isDark ? '#2B3240' : '#252B36';
        c.fill();
        c.lineWidth = 1.2;
        c.strokeStyle = isFlashing ? '#FCA5A5' : '#EF4444';
        c.stroke();

        // Glowing crimson optic core
        c.beginPath();
        c.arc(-3.5, 0, 2.7, 0, Math.PI * 2);
        c.fillStyle = isFlashing ? '#FFFFFF' : '#F87171';
        c.fill();
      } else if (enemy.kind === 'fighter') {
        // Rear twin plasma thrusters
        for (const oy of [-3.2, 3.2]) {
          c.beginPath();
          c.moveTo(15, oy - 1.6);
          c.lineTo(22 + flicker * 6, oy);
          c.lineTo(15, oy + 1.6);
          c.closePath();
          c.fillStyle = 'rgba(239, 68, 68, 0.85)';
          c.fill();
        }

        // Forward-swept enemy fighter wings
        c.beginPath();
        c.moveTo(4, -3);
        c.lineTo(-9, -12.5);
        c.lineTo(5, -11.5);
        c.lineTo(13, -3.5);
        c.lineTo(13, 3.5);
        c.lineTo(5, 11.5);
        c.lineTo(-9, 12.5);
        c.lineTo(4, 3);
        c.closePath();
        c.fillStyle = isFlashing ? '#FFF1F2' : '#991B1B';
        c.fill();

        // Striker fuselage
        const grad = c.createLinearGradient(-18, -5, 16, 5);
        if (isFlashing) {
          grad.addColorStop(0, '#FFFFFF');
          grad.addColorStop(1, '#FCA5A5');
        } else {
          grad.addColorStop(0, '#EF4444');
          grad.addColorStop(0.5, '#334155');
          grad.addColorStop(1, '#1E293B');
        }

        c.beginPath();
        c.moveTo(-19, 0);
        c.lineTo(-4, -5.2);
        c.lineTo(15, -4.5);
        c.lineTo(16, 0);
        c.lineTo(15, 4.5);
        c.lineTo(-4, 5.2);
        c.closePath();
        c.fillStyle = grad;
        c.fill();
        c.lineWidth = 1;
        c.strokeStyle = isDark ? 'rgba(252, 165, 165, 0.6)' : 'rgba(127, 29, 29, 0.7)';
        c.stroke();

        // Dark crimson canopy
        c.beginPath();
        c.ellipse(-5.5, 0, 4.5, 1.8, 0, 0, Math.PI * 2);
        c.fillStyle = '#FCA5A5';
        c.fill();
      } else {
        // Heavy Armored Gunship
        // Twin rear engines
        for (const oy of [-8.5, 8.5]) {
          c.beginPath();
          c.moveTo(21, oy - 2.4);
          c.lineTo(29 + flicker * 7, oy);
          c.lineTo(21, oy + 2.4);
          c.closePath();
          c.fillStyle = 'rgba(249, 115, 22, 0.85)';
          c.fill();
        }

        // Armored twin weapon nacelles
        c.fillStyle = isFlashing ? '#FFFFFF' : '#7F1D1D';
        drawRoundedRect(c, -21, -13, 38, 6.5, 2.5);
        c.fill();
        drawRoundedRect(c, -21, 6.5, 38, 6.5, 2.5);
        c.fill();

        // Main gunship hull
        const hullGrad = c.createLinearGradient(-23, -10, 22, 10);
        if (isFlashing) {
          hullGrad.addColorStop(0, '#FFFFFF');
          hullGrad.addColorStop(1, '#FECACA');
        } else {
          hullGrad.addColorStop(0, '#475569');
          hullGrad.addColorStop(0.5, '#1E293B');
          hullGrad.addColorStop(1, '#0F172A');
        }

        c.beginPath();
        c.moveTo(-24, -4);
        c.lineTo(-13, -10.5);
        c.lineTo(18, -9.5);
        c.lineTo(23, -5);
        c.lineTo(23, 5);
        c.lineTo(18, 9.5);
        c.lineTo(-13, 10.5);
        c.lineTo(-24, 4);
        c.closePath();
        c.fillStyle = hullGrad;
        c.fill();
        c.lineWidth = 1.2;
        c.strokeStyle = '#EF4444';
        c.stroke();

        // Gunship armored crimson bridge visor
        c.fillStyle = '#F87171';
        drawRoundedRect(c, -15, -3.5, 9, 7, 2);
        c.fill();

        // Mini HP bar above gunship once damaged
        if (enemy.hp < enemy.maxHp) {
          const barW = 30;
          const ratio = clamp(enemy.hp / enemy.maxHp, 0, 1);
          c.fillStyle = isDark ? 'rgba(15, 23, 42, 0.85)' : 'rgba(15, 23, 42, 0.7)';
          drawRoundedRect(c, -barW / 2, -20, barW, 3.5, 1.5);
          c.fill();
          c.fillStyle = ratio > 0.5 ? '#E9CD7B' : '#EF4444';
          drawRoundedRect(c, -barW / 2, -20, barW * ratio, 3.5, 1.5);
          c.fill();
        }
      }

      c.restore();
    };

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const eng = engineRef.current;

      // Skip unnecessary canvas work if scrolled offscreen while idle/gameover
      if (!isInViewportRef.current && eng.phase !== 'playing') {
        rafId = window.requestAnimationFrame(step);
        return;
      }

      // ----------------- UPDATE SIMULATION -----------------
      const scrollSpeed = eng.phase === 'playing' ? 145 + (eng.wave - 1) * 16 : 55;
      eng.elapsed += dt;
      eng.gridOffset = (eng.gridOffset + scrollSpeed * dt) % 44;
      eng.farOffset = (eng.farOffset + scrollSpeed * 0.35 * dt) % 132;
      eng.player.afterburnerPhase += dt * 14;

      // Update parallax sky/radar motes
      for (const m of eng.motes) {
        m.x -= m.speed * (eng.phase === 'playing' ? 1.35 : 0.55) * dt;
        if (m.x + m.len < 0) {
          m.x = eng.width + Math.random() * 40;
          m.y = 12 + Math.random() * Math.max(40, eng.height - 24);
        }
      }

      if (eng.phase === 'idle') {
        // Graceful autopilot hover patrol
        const centerY = eng.height * 0.5;
        const nextY = centerY + Math.sin(eng.elapsed * 2.05) * Math.min(28, eng.height * 0.14);
        const vy = (nextY - eng.player.y) / Math.max(dt, 0.001);
        eng.player.y = nextY;
        eng.player.pitch += (clamp(vy * 0.0016, -0.18, 0.18) - eng.player.pitch) * Math.min(1, dt * 10);

        if (Math.random() < 0.45) {
          eng.contrail.push({
            x: eng.player.x - 19,
            y: eng.player.y + (Math.random() - 0.5) * 3,
            size: 1.8,
            alpha: 0.25,
          });
        }
      } else if (eng.phase === 'playing') {
        const p = eng.player;
        const minY = PLAYFIELD_PAD_TOP;
        const maxY = eng.height - PLAYFIELD_PAD_BOTTOM;

        if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
        if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);
        if (eng.muzzleFlash > 0) eng.muzzleFlash = Math.max(0, eng.muzzleFlash - dt);
        if (eng.waveBannerTimer > 0) eng.waveBannerTimer = Math.max(0, eng.waveBannerTimer - dt);

        // Silky dual-mode vertical steering (keyboard OR pointer/touch target)
        const prevY = p.y;
        const keyDir = (eng.keys.down ? 1 : 0) - (eng.keys.up ? 1 : 0);

        if (keyDir !== 0) {
          const desiredVy = keyDir * KEY_MOVE_SPEED;
          p.vy += (desiredVy - p.vy) * Math.min(1, dt * 18);
          p.y = clamp(p.y + p.vy * dt, minY, maxY);
        } else if (p.targetY !== null) {
          const clampedTarget = clamp(p.targetY, minY, maxY);
          const diff = clampedTarget - p.y;
          p.y = clamp(p.y + diff * Math.min(1, dt * 15), minY, maxY);
          p.vy = (p.y - prevY) / Math.max(dt, 0.001);
        } else {
          p.vy *= Math.max(0, 1 - dt * 14);
          p.y = clamp(p.y + p.vy * dt, minY, maxY);
        }

        // Smooth jet banking tilt based on vertical speed
        const targetPitch = clamp(p.vy * 0.00095, -0.26, 0.26);
        p.pitch += (targetPitch - p.pitch) * Math.min(1, dt * 14);

        // Afterburner contrail
        if (Math.random() < 0.72) {
          eng.contrail.push({
            x: p.x - 19,
            y: p.y + (Math.random() > 0.5 ? 4 : -4),
            size: 1.6 + Math.random() * 1.2,
            alpha: 0.32,
          });
        }

        // Auto-fire + rapid-burst on Space / Click-hold
        eng.fireCooldown -= dt;
        const rapidBoost = eng.keys.fire || eng.pointerDown;
        const fireInterval = rapidBoost ? RAPID_FIRE_INTERVAL : AUTO_FIRE_INTERVAL;
        if (eng.fireCooldown <= 0) {
          firePlayerVolley(eng);
          eng.fireCooldown = fireInterval;
        }

        // Spawn Enemies
        eng.nextSpawnIn -= dt;
        if (eng.nextSpawnIn <= 0) {
          spawnEnemy(eng);
        }

        // Update Player Lasers
        for (let i = eng.lasers.length - 1; i >= 0; i -= 1) {
          const laser = eng.lasers[i]!;
          laser.x += laser.vx * dt;
          if (laser.x - laser.length > eng.width + 20) {
            eng.lasers.splice(i, 1);
          }
        }

        // Update Enemies + Firing + Laser / Player Collisions
        for (let i = eng.enemies.length - 1; i >= 0; i -= 1) {
          const enemy = eng.enemies[i]!;
          enemy.x -= enemy.vx * dt;
          enemy.phase += enemy.freq * dt;
          if (enemy.hitFlash > 0) enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);

          if (enemy.kind === 'drone') {
            enemy.y = clamp(
              enemy.baseY + Math.sin(enemy.phase) * enemy.amp,
              PLAYFIELD_PAD_TOP,
              eng.height - PLAYFIELD_PAD_BOTTOM,
            );
          } else if (enemy.kind === 'fighter') {
            enemy.baseY += (enemy.swoopTargetY - enemy.baseY) * Math.min(1, dt * 1.4);
            enemy.y = clamp(
              enemy.baseY + Math.sin(enemy.phase) * enemy.amp,
              PLAYFIELD_PAD_TOP,
              eng.height - PLAYFIELD_PAD_BOTTOM,
            );
          } else {
            enemy.y = clamp(
              enemy.baseY + Math.sin(enemy.phase) * enemy.amp,
              PLAYFIELD_PAD_TOP + 6,
              eng.height - PLAYFIELD_PAD_BOTTOM - 6,
            );
          }

          // Enemy firing (only while clearly ahead of player on-screen)
          if (enemy.x < eng.width - 18 && enemy.x > p.x + 115) {
            enemy.fireCooldown -= dt;
            if (enemy.fireCooldown <= 0) {
              const boltSpeed = 235 + Math.min(95, (eng.wave - 1) * 16);
              if (enemy.kind === 'gunship') {
                // Slow dodgeable twin spread
                eng.enemyBolts.push(
                  { x: enemy.x - 20, y: enemy.y - 8, vx: -boltSpeed, vy: -24, radius: 3.4 },
                  { x: enemy.x - 20, y: enemy.y + 8, vx: -boltSpeed, vy: 24, radius: 3.4 },
                );
                enemy.fireCooldown = Math.max(1.25, 1.85 - eng.wave * 0.08);
              } else if (enemy.kind === 'fighter') {
                const dy = p.y - enemy.y;
                const aimVy = clamp(dy * 0.35, -62, 62);
                eng.enemyBolts.push({
                  x: enemy.x - 16,
                  y: enemy.y,
                  vx: -(boltSpeed + 25),
                  vy: aimVy,
                  radius: 3.2,
                });
                enemy.fireCooldown = Math.max(1.2, 1.9 - eng.wave * 0.07);
              } else {
                eng.enemyBolts.push({
                  x: enemy.x - 12,
                  y: enemy.y,
                  vx: -boltSpeed,
                  vy: 0,
                  radius: 2.9,
                });
                enemy.fireCooldown = Math.max(1.5, 2.3 - eng.wave * 0.08);
              }
            }
          }

          if (enemy.x < -60) {
            eng.enemies.splice(i, 1);
            continue;
          }

          // Laser hits against enemy
          let destroyed = false;
          for (let j = eng.lasers.length - 1; j >= 0; j -= 1) {
            const laser = eng.lasers[j]!;
            const hitX = enemy.x - enemy.w * 0.48;
            const hitY = enemy.y - enemy.h * 0.56;
            const hitW = enemy.w * 0.96;
            const hitH = enemy.h * 1.12;

            if (
              laser.x >= hitX &&
              laser.x - laser.length <= hitX + hitW &&
              laser.y >= hitY &&
              laser.y <= hitY + hitH
            ) {
              eng.lasers.splice(j, 1);
              enemy.hp -= laser.damage;
              enemy.hitFlash = 0.09;

              if (enemy.hp <= 0) {
                destroyEnemy(eng, enemy, i);
                destroyed = true;
                break;
              } else {
                // Non-lethal armor spark
                spawnExplosion(
                  laser.x,
                  laser.y,
                  ['#FFF6D1', '#E9CD7B', '#F87171'],
                  5,
                  0.55,
                  0,
                );
              }
            }
          }
          if (destroyed) continue;

          // Direct enemy-to-player collision (forgiving jet hitbox)
          const dx = Math.abs(enemy.x - p.x);
          const dy = Math.abs(enemy.y - p.y);
          if (dx < enemy.w * 0.36 + 15 && dy < enemy.h * 0.36 + 8) {
            damagePlayer(eng);
            if (enemy.kind !== 'gunship') {
              spawnExplosion(
                enemy.x,
                enemy.y,
                ['#EF4444', '#E9CD7B', '#FCA5A5'],
                12,
                0.85,
                26,
                '#EF4444',
              );
              eng.enemies.splice(i, 1);
            } else {
              enemy.hp -= 2;
              enemy.hitFlash = 0.14;
              if (enemy.hp <= 0) {
                destroyEnemy(eng, enemy, i);
              }
            }
          }
        }

        // Update Enemy Energy Bolts + Player Hit Detection
        for (let i = eng.enemyBolts.length - 1; i >= 0; i -= 1) {
          const bolt = eng.enemyBolts[i]!;
          bolt.x += bolt.vx * dt;
          bolt.y += bolt.vy * dt;

          if (bolt.x < -20 || bolt.y < -20 || bolt.y > eng.height + 20) {
            eng.enemyBolts.splice(i, 1);
            continue;
          }

          const dist = Math.hypot(bolt.x - (p.x + 2), bolt.y - p.y);
          if (dist < bolt.radius + 10.5) {
            eng.enemyBolts.splice(i, 1);
            damagePlayer(eng);
          }
        }
      }

      // Decay contrail, particles, rings, popups, and camera micro-shake across all phases
      if (eng.shakeTimer > 0) {
        eng.shakeTimer = Math.max(0, eng.shakeTimer - dt);
      }

      for (let i = eng.contrail.length - 1; i >= 0; i -= 1) {
        const dot = eng.contrail[i]!;
        dot.x -= (eng.phase === 'playing' ? 185 : 95) * dt;
        dot.alpha -= dt * 0.95;
        dot.size += dt * 2.2;
        if (dot.alpha <= 0.02) {
          eng.contrail.splice(i, 1);
        }
      }

      for (let i = eng.particles.length - 1; i >= 0; i -= 1) {
        const pt = eng.particles[i]!;
        pt.life -= dt;
        if (pt.life <= 0) {
          eng.particles.splice(i, 1);
          continue;
        }
        const damp = Math.max(0, 1 - pt.drag * dt);
        pt.vx *= damp;
        pt.vy *= damp;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.alpha = Math.max(0, pt.life / pt.maxLife);
      }

      for (let i = eng.rings.length - 1; i >= 0; i -= 1) {
        const ring = eng.rings[i]!;
        ring.life -= dt;
        if (ring.life <= 0) {
          eng.rings.splice(i, 1);
          continue;
        }
        const progress = 1 - ring.life / ring.maxLife;
        ring.radius = 5 + (ring.maxRadius - 5) * (1 - (1 - progress) * (1 - progress));
      }

      for (let i = eng.popups.length - 1; i >= 0; i -= 1) {
        const pop = eng.popups[i]!;
        pop.life -= dt;
        if (pop.life <= 0) {
          eng.popups.splice(i, 1);
          continue;
        }
        pop.y -= 26 * dt;
      }

      // ----------------- RENDER FRAME -----------------
      const w = eng.width;
      const h = eng.height;
      const isDark = isDarkRef.current;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (eng.shakeTimer > 0) {
        const intensity = Math.min(1, eng.shakeTimer / 0.24) * eng.shakeMagnitude;
        ctx.translate((Math.random() - 0.5) * intensity, (Math.random() - 0.5) * intensity);
      }

      // 1. Dual-Theme Architectural Radar Sky Background
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      if (isDark) {
        bgGrad.addColorStop(0, '#181C24');
        bgGrad.addColorStop(1, '#14171D');
      } else {
        bgGrad.addColorStop(0, '#FAF9F5');
        bgGrad.addColorStop(1, '#EDEBE4');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Parallax Radar Coordinate Grid
      ctx.lineWidth = 1;
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.036)' : 'rgba(22, 24, 29, 0.048)';

      // Horizontal altitude lanes
      const rowStep = 36;
      for (let y = rowStep; y < h; y += rowStep) {
        ctx.beginPath();
        ctx.moveTo(0, Math.round(y) + 0.5);
        ctx.lineTo(w, Math.round(y) + 0.5);
        ctx.stroke();
      }

      // Vertical scrolling radar sectors
      for (let x = -eng.gridOffset; x <= w; x += 44) {
        ctx.beginPath();
        ctx.moveTo(Math.round(x) + 0.5, 0);
        ctx.lineTo(Math.round(x) + 0.5, h);
        ctx.stroke();
      }

      // Subtle Concentric Radar Range Arcs anchored off right-center horizon
      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(233, 205, 123, 0.055)' : 'rgba(198, 159, 71, 0.11)';
      ctx.lineWidth = 1;
      for (const r of [120, 220, 340]) {
        ctx.beginPath();
        ctx.arc(w + 25, h * 0.5, r, Math.PI * 0.65, Math.PI * 1.35);
        ctx.stroke();
      }
      ctx.restore();

      // Parallax Brass Radar Crosshairs
      ctx.strokeStyle = isDark ? 'rgba(233, 205, 123, 0.14)' : 'rgba(198, 159, 71, 0.24)';
      ctx.lineWidth = 1;
      for (let x = 40 - eng.farOffset; x <= w; x += 132) {
        const cy = h * 0.5;
        ctx.beginPath();
        ctx.moveTo(x - 4, cy);
        ctx.lineTo(x + 4, cy);
        ctx.moveTo(x, cy - 4);
        ctx.lineTo(x, cy + 4);
        ctx.stroke();
      }

      // Right-edge subtle altitude tick scale
      ctx.strokeStyle = isDark ? 'rgba(244, 245, 247, 0.11)' : 'rgba(22, 24, 29, 0.14)';
      for (let y = 18; y < h - 12; y += 16) {
        const tickLen = Math.round(y / 16) % 2 === 0 ? 7 : 3.5;
        ctx.beginPath();
        ctx.moveTo(w - tickLen, Math.round(y) + 0.5);
        ctx.lineTo(w, Math.round(y) + 0.5);
        ctx.stroke();
      }

      // 3. Drifting Atmospheric Speed Streaks
      for (const m of eng.motes) {
        ctx.strokeStyle = isDark
          ? `rgba(233, 205, 123, ${(m.alpha * 0.55).toFixed(3)})`
          : `rgba(100, 116, 139, ${(m.alpha * 0.45).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x + m.len, m.y);
        ctx.stroke();
      }

      // Live tactical micro-telemetry while playing
      if (eng.phase === 'playing') {
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillStyle = isDark ? 'rgba(154, 162, 174, 0.72)' : 'rgba(116, 112, 104, 0.85)';
        ctx.textAlign = 'left';
        ctx.fillText(`VANGUARD-01 // DOWNED ${eng.enemiesDowned}`, 14, 18);

        if (eng.waveBannerTimer > 0) {
          const bannerAlpha = Math.min(1, eng.waveBannerTimer / 0.45);
          ctx.save();
          ctx.globalAlpha = bannerAlpha;
          ctx.font = '600 10.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = isDark ? '#E9CD7B' : '#9A7222';
          ctx.fillText(eng.waveBannerText, w * 0.5, 20);
          ctx.restore();
        }
      }

      // 4. Jet Vapor Contrail
      for (const dot of eng.contrail) {
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(233, 205, 123, ${(dot.alpha * 0.6).toFixed(3)})`
          : `rgba(148, 163, 184, ${(dot.alpha * 0.65).toFixed(3)})`;
        ctx.fill();
      }

      // 5. Player Golden Twin Laser Bolts
      for (const laser of eng.lasers) {
        const grad = ctx.createLinearGradient(laser.x - laser.length, laser.y, laser.x, laser.y);
        grad.addColorStop(0, 'rgba(233, 205, 123, 0)');
        grad.addColorStop(0.55, isDark ? 'rgba(233, 205, 123, 0.9)' : 'rgba(198, 159, 71, 0.95)');
        grad.addColorStop(1, '#FFF9DB');

        // Soft outer glow
        ctx.lineCap = 'round';
        ctx.strokeStyle = isDark ? 'rgba(233, 205, 123, 0.35)' : 'rgba(198, 159, 71, 0.32)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(laser.x - laser.length * 0.85, laser.y);
        ctx.lineTo(laser.x, laser.y);
        ctx.stroke();

        // Crisp core beam
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(laser.x - laser.length, laser.y);
        ctx.lineTo(laser.x, laser.y);
        ctx.stroke();
      }

      // 6. Enemy Crimson Energy Bolts
      for (const bolt of eng.enemyBolts) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(bolt.x, bolt.y, bolt.radius * 2, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? 'rgba(239, 68, 68, 0.26)' : 'rgba(220, 38, 38, 0.22)';
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(bolt.x, bolt.y, bolt.radius * 1.45, bolt.radius * 0.85, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#EF4444';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(bolt.x - 1, bolt.y, bolt.radius * 0.48, 0, Math.PI * 2);
        ctx.fillStyle = '#FEE2E2';
        ctx.fill();
        ctx.restore();
      }

      // 7. Enemy Squadrons
      for (const enemy of eng.enemies) {
        drawEnemyShip(ctx, enemy, isDark, eng.elapsed);
      }

      // 8. Player Vanguard Fighter Jet (hidden after destroyed in gameover)
      if (eng.phase !== 'gameover') {
        const blinkHide =
          eng.player.invulnTimer > 0 && Math.floor(eng.player.invulnTimer * 18) % 2 === 1;
        if (!blinkHide) {
          drawPlayerJet(
            ctx,
            eng.player.x,
            eng.player.y,
            eng.player.pitch,
            eng.player.afterburnerPhase,
            eng.player.invulnTimer,
            eng.player.hitFlash,
            eng.muzzleFlash,
            isDark,
            eng.phase === 'playing',
          );
        }
      }

      // 9. Explosion Shockwaves, Debris Sparks & Score Popups
      for (const ring of eng.rings) {
        const alpha = Math.max(0, ring.life / ring.maxLife);
        ctx.save();
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.lineWidth = ring.lineWidth;
        ctx.strokeStyle = ring.color;
        ctx.globalAlpha = alpha * 0.8;
        ctx.stroke();
        ctx.restore();
      }

      for (const pt of eng.particles) {
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (const pop of eng.popups) {
        const alpha = Math.max(0, pop.life / pop.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '700 11.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = isDark ? pop.color : '#8A6418';
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [firePlayerVolley, spawnExplosion]);

  const updatePointerTargetY = (clientY: number) => {
    const wrap = canvasWrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const localY = clientY - rect.top;
    engineRef.current.player.targetY = clamp(
      localY,
      PLAYFIELD_PAD_TOP,
      rect.height - PLAYFIELD_PAD_BOTTOM,
    );
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isKeyboardActiveRef.current = true;
    const eng = engineRef.current;
    if (eng.phase === 'idle') {
      startSortie();
      updatePointerTargetY(e.clientY);
      return;
    }
    if (eng.phase === 'playing') {
      activePointerIdRef.current = e.pointerId;
      eng.pointerDown = true;
      updatePointerTargetY(e.clientY);
      if (eng.fireCooldown > 0.04) {
        eng.fireCooldown = 0;
      }
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const eng = engineRef.current;
    if (eng.phase !== 'playing') return;
    if (e.pointerType === 'mouse' || activePointerIdRef.current === e.pointerId) {
      updatePointerTargetY(e.clientY);
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current === e.pointerId) {
      activePointerIdRef.current = null;
    }
    engineRef.current.pointerDown = false;
  };

  const handleCanvasPointerLeave = () => {
    engineRef.current.pointerDown = false;
  };

  return (
    <section
      ref={containerRef}
      aria-label="Studio Arcade Vanguard Jet Combat Mini-Game"
      className="no-print w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-[0_10px_30px_-14px_rgba(0,0,0,0.12)]"
    >
      {/* Top Studio Arcade HUD Telemetry Bar (SCORE, WAVE, HULL — No High-Score) */}
      <div className="px-4 sm:px-5 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-card)] flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <div className="inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-[2px] brass-surface shrink-0" />
            <span className="font-mono-tech text-[11px] sm:text-[11.5px] font-semibold uppercase tracking-[0.10em] text-[var(--text-primary)]">
              STUDIO ARCADE // VANGUARD JET
            </span>
          </div>
          <span className="hidden md:inline font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[var(--text-secondary)]">
            MOUSE / TOUCH / ↑↓ TO FLY · AUTO-FIRE + SPACE/CLICK BURST
          </span>
        </div>

        {/* Active Run Telemetry: SCORE, WAVE, HULL */}
        <div className="flex items-center gap-3 sm:gap-4 font-mono-tech text-[11px] sm:text-[11.5px]">
          <div className="inline-flex items-center gap-1.5">
            <span className="uppercase tracking-[0.09em] text-[var(--text-secondary)]">SCORE</span>
            <span className="font-semibold text-[var(--text-primary)] min-w-[4ch] text-right">
              {String(score).padStart(4, '0')}
            </span>
          </div>

          <span className="h-3.5 w-[1px] bg-[var(--border-subtle)]" aria-hidden="true" />

          <div className="inline-flex items-center gap-1.5">
            <span className="uppercase tracking-[0.09em] text-[#C69F47] font-semibold">WAVE</span>
            <span className="font-semibold text-[var(--text-primary)] min-w-[2ch] text-right">
              {String(wave).padStart(2, '0')}
            </span>
          </div>

          <span className="h-3.5 w-[1px] bg-[var(--border-subtle)]" aria-hidden="true" />

          <div className="inline-flex items-center gap-2" aria-label={`Hull integrity ${hull} of ${MAX_HULL}`}>
            <span className="uppercase tracking-[0.09em] text-[var(--text-secondary)]">HULL</span>
            <div className="flex items-center gap-1">
              {Array.from({ length: MAX_HULL }).map((_, idx) => {
                const active = idx < hull;
                const toneClass = !active
                  ? 'bg-transparent border-[var(--border-strong)] opacity-35'
                  : hull === 1
                    ? 'bg-[#EF4444] border-[#EF4444] shadow-[0_0_6px_rgba(239,68,68,0.55)]'
                    : 'bg-[#E9CD7B] border-[#C69F47] shadow-[0_0_6px_rgba(233,205,123,0.4)]';
                return (
                  <span
                    key={idx}
                    className={`h-2.5 w-4 rounded-[2px] border transition-all duration-200 ${toneClass}`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Horizontal 60 FPS Retina Canvas (220px desktop / 195px mobile) */}
      <div
        ref={canvasWrapRef}
        tabIndex={0}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerUp}
        onPointerLeave={handleCanvasPointerLeave}
        className={`relative w-full h-[195px] sm:h-[220px] select-none outline-none ${
          phase === 'playing' ? 'touch-none cursor-crosshair' : 'touch-manipulation cursor-pointer'
        }`}
      >
        <canvas ref={canvasRef} className="block w-full h-full" />

        {/* Clean Idle Start Overlay */}
        {phase === 'idle' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center sm:justify-end sm:pr-10 px-4">
            <div className="pointer-events-auto flex flex-col sm:flex-row items-center gap-3.5 px-4 sm:px-5 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/88 backdrop-blur-md shadow-sm">
              <div className="text-center sm:text-left">
                <p className="m-0 font-mono-tech text-[10px] uppercase tracking-[0.10em] text-[#C69F47] font-semibold">
                  STUDIO ARCADE // VANGUARD JET
                </p>
                <p className="m-0 mt-0.5 text-[12.5px] sm:text-[13px] text-[var(--text-secondary)]">
                  Intercept hostile drones, strikers &amp; gunships across escalating waves.
                </p>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  startSortie();
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-[12.5px] font-semibold tracking-[-0.01em] shadow-sm hover:opacity-92 transition-all duration-150 hover:-translate-y-[1px] cursor-pointer"
              >
                <span>Launch Sortie →</span>
              </button>
            </div>
          </div>
        )}

        {/* Crisp Sortie Complete (Game Over) Overlay */}
        {phase === 'gameover' && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute inset-0 flex items-center justify-center px-4 bg-black/15 backdrop-blur-[2px]"
          >
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-4 sm:gap-6 px-5 py-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 backdrop-blur-md shadow-lg">
              <div>
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.10em] text-[#C69F47] font-semibold">
                  SORTIE COMPLETE
                </span>
                <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span className="text-[13px] text-[var(--text-secondary)]">Score</span>
                  <span className="font-mono-tech text-[20px] font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                    {score}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[var(--text-secondary)]">
                    · {enemiesDowned} {enemiesDowned === 1 ? 'hostile' : 'hostiles'} downed · Wave{' '}
                    {wave}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  startSortie();
                }}
                className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-[12.5px] font-semibold tracking-[-0.01em] shadow-sm hover:opacity-92 transition-all duration-150 hover:-translate-y-[1px] cursor-pointer"
              >
                <span>Fly Again ↻</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
