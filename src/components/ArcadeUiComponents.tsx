import React, { useEffect, useRef, useState } from 'react';
import { RotateCw, Star, X } from 'lucide-react';
import { FlatEarthSatire } from '../game/engine/FlatEarthSatire';
import {
  getCollectibleSprite,
  getEnemySprite,
  getSwatterFrame,
} from '../game/graphics/PixelArtSprites';
import { GameLocale, strings } from '../i18n/locale';
import { CollectibleKind, EnemyKind } from '../types/game';

export function resolveExplorerRank(
  totalScore: number,
  levelsCleared: number,
  isEnglish = GameLocale.isEnglish
): string {
  if (levelsCleared >= 16 || totalScore >= 25000) {
    return isEnglish ? 'DISK EMPEROR' : 'CÍSAŘ DESKY';
  }
  if (levelsCleared >= 12 || totalScore >= 16000) {
    return isEnglish ? 'DOME GUARDIAN' : 'STRÁŽCE KOPULE';
  }
  if (levelsCleared >= 8 || totalScore >= 9000) {
    return isEnglish ? 'WALL SCOUT' : 'PRŮZKUMNÍK STĚNY';
  }
  if (levelsCleared >= 4 || totalScore >= 4000) {
    return isEnglish ? 'LEVEL MASTER' : 'MISTR VODOVÁHY';
  }
  if (levelsCleared >= 1 || totalScore >= 800) {
    return isEnglish ? 'FLAT DEFENDER' : 'OBHÁJCE DESKY';
  }
  return isEnglish ? 'NOVICE' : 'NOVÁČEK';
}

export function computeLevelStars(
  bestScore: number,
  completed: boolean,
  isBonusBoss: boolean
): number {
  if (!completed) return 0;
  if (isBonusBoss) {
    if (bestScore >= 4200) return 3;
    if (bestScore >= 2600) return 2;
    return 1;
  }
  if (bestScore >= 3200) return 3;
  if (bestScore >= 1900) return 2;
  return 1;
}

export const PipapDevBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border border-[#00E5FF]/40 bg-[#0D1B2A]/85 px-2.5 py-0.5 font-arcade text-[#00E5FF] shadow-[0_0_12px_rgba(0,229,255,0.22)] ${className}`}
    style={{ fontSize: 'clamp(0.5rem, 1.15vw, 0.65rem)' }}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-[#39E75F]" />
    PIPAP DEV
  </span>
);

export const RotatePhoneOverlay: React.FC<{ isEnglish: boolean }> = ({ isEnglish }) => (
  <div className="landscape-only-warning fixed inset-0 z-50 flex-col items-center justify-center bg-[#080E17]/97 px-6 text-center backdrop-blur-md">
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#00E5FF] bg-[#0D1B2A] text-[#00E5FF] shadow-[0_0_24px_rgba(0,229,255,0.3)] animate-gentle-pulse">
      <RotateCw className="h-8 w-8" />
    </div>
    <h2
      className="font-arcade text-[#FFD600] tracking-wider"
      style={{ fontSize: 'clamp(0.95rem, 4vw, 1.3rem)' }}
    >
      {isEnglish ? 'ROTATE YOUR PHONE' : 'OTOČ TELEFON NA ŠÍŘKU'}
    </h2>
    <p
      className="mt-2 max-w-xs text-[#A8E6FF]/90"
      style={{ fontSize: 'clamp(0.75rem, 3vw, 0.95rem)' }}
    >
      {isEnglish
        ? 'Plochozemec is built for horizontal landscape play (16:9 / Samsung).'
        : 'Plochozemec je určený pro hraní na šířku (landscape) s dotykovým ovládáním.'}
    </p>
    <PipapDevBadge className="mt-4" />
  </div>
);

const DETERMINISTIC_STARS = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 37.3) % 100,
  y: (i * 19.7) % 62,
  size: i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1.5,
  opacity: 0.35 + (i % 4) * 0.16,
}));

export const RetroArcadeBackdrop: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <div className="relative h-[100dvh] w-full overflow-hidden bg-gradient-to-b from-[#060B13] via-[#0D1B2A] to-[#08121E]">
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute left-1/2 top-[-28%] h-[78%] w-[135%] -translate-x-1/2 rounded-full border-2 border-[#00E5FF]/20 bg-[radial-gradient(ellipse_at_bottom,rgba(0,229,255,0.14)_0%,rgba(157,78,221,0.08)_38%,transparent_72%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[34%] bg-[linear-gradient(to_top,rgba(0,229,255,0.12)_0%,transparent_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[28%] opacity-25 [background-image:linear-gradient(to_right,rgba(0,229,255,0.35)_1px,transparent_1px),linear-gradient(to_top,rgba(0,229,255,0.35)_1px,transparent_1px)] [background-size:48px_28px]" />
      {DETERMINISTIC_STARS.map((star, idx) => (
        <span
          key={idx}
          className="absolute rounded-sm bg-[#F4F8FF]"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: star.opacity,
          }}
        />
      ))}
    </div>
    <div className="relative z-10 h-full w-full">{children}</div>
  </div>
);

export const DailyFactTickerCard: React.FC<{ isEnglish: boolean; className?: string }> = ({
  isEnglish,
  className = '',
}) => {
  const facts = FlatEarthSatire.currentDailyFacts(isEnglish);
  const [index, setIndex] = useState(() => Math.floor(Math.random() * Math.max(1, facts.length)));

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % Math.max(1, facts.length));
    }, 7500);
    return () => window.clearInterval(id);
  }, [facts.length]);

  const safeText = facts[index % Math.max(1, facts.length)] ?? '';

  return (
    <button
      type="button"
      onClick={() => setIndex((prev) => (prev + 1) % Math.max(1, facts.length))}
      className={`w-full cursor-pointer rounded-xl border border-[#FFD600]/45 bg-[#0D1B2A]/88 px-3 py-1.5 text-left transition hover:border-[#FFD600] hover:bg-[#16263A]/90 ${className}`}
    >
      <p
        className="font-body leading-snug text-[#FFE885]"
        style={{ fontSize: 'clamp(0.62rem, 1.35vw, 0.78rem)' }}
      >
        {safeText}
      </p>
    </button>
  );
};

export const ArcadeStarsRow: React.FC<{
  stars: number;
  maxStars?: number;
  sizeClass?: string;
}> = ({ stars, maxStars = 3, sizeClass = 'h-3.5 w-3.5' }) => (
  <div className="inline-flex items-center gap-0.5">
    {Array.from({ length: maxStars }, (_, i) => {
      const filled = i < stars;
      return (
        <Star
          key={i}
          className={`${sizeClass} ${
            filled ? 'fill-[#FFD600] text-[#FFD600]' : 'fill-transparent text-[#3B5270]'
          }`}
        />
      );
    })}
  </div>
);

export const PrivacyPolicyDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const s = strings();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border-2 border-[#00E5FF] bg-[#0D1B2A] p-4 shadow-[0_0_32px_rgba(0,229,255,0.28)]">
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#2B4466] pb-2">
          <h2
            className="font-arcade text-[#00E5FF]"
            style={{ fontSize: 'clamp(0.8rem, 2.2vw, 1.05rem)' }}
          >
            {s.privacyTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#2B4466] p-1 text-[#A8E6FF] hover:border-[#00E5FF] hover:text-white"
            aria-label={s.privacyClose}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div
          className="space-y-2.5 text-[#D8EBFF]"
          style={{ fontSize: 'clamp(0.7rem, 1.5vw, 0.85rem)' }}
        >
          <div>
            <h3 className="font-arcade text-[#FFD600]">{s.privacySectionAccountTitle}</h3>
            <p className="mt-0.5 text-[#A8E6FF]/90">{s.privacySectionAccountBody}</p>
          </div>
          <div>
            <h3 className="font-arcade text-[#FFD600]">{s.privacySectionCloudTitle}</h3>
            <p className="mt-0.5 text-[#A8E6FF]/90">{s.privacySectionCloudBody}</p>
          </div>
          <div>
            <h3 className="font-arcade text-[#FFD600]">{s.privacySectionControlsTitle}</h3>
            <p className="mt-0.5 text-[#A8E6FF]/90">{s.privacySectionControlsBody}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <PipapDevBadge />
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#00E5FF] bg-[#00E5FF]/15 px-4 py-1.5 font-arcade text-[#00E5FF] hover:bg-[#00E5FF]/25"
            style={{ fontSize: 'clamp(0.65rem, 1.4vw, 0.78rem)' }}
          >
            {s.privacyClose}
          </button>
        </div>
      </div>
    </div>
  );
};

export interface PixelSpritePreviewProps {
  kind: 'enemy' | 'collectible' | 'swatter';
  enemyKind?: EnemyKind;
  collectibleKind?: CollectibleKind;
  turbo?: boolean;
  frameIndex?: number;
  sizePx?: number;
  className?: string;
}

export const PixelSpritePreview: React.FC<PixelSpritePreviewProps> = ({
  kind,
  enemyKind,
  collectibleKind,
  turbo = false,
  frameIndex = 0,
  sizePx = 32,
  className = '',
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    canvas.width = sizePx;
    canvas.height = sizePx;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, sizePx, sizePx);
    ctx.imageSmoothingEnabled = false;
    let sprite: HTMLCanvasElement;
    if (kind === 'enemy' && enemyKind) sprite = getEnemySprite(enemyKind);
    else if (kind === 'collectible' && collectibleKind) {
      sprite = getCollectibleSprite(collectibleKind);
    } else {
      sprite = getSwatterFrame(turbo, frameIndex);
    }
    ctx.drawImage(sprite, 0, 0, sizePx, sizePx);
  }, [kind, enemyKind, collectibleKind, turbo, frameIndex, sizePx]);

  return (
    <canvas
      ref={ref}
      className={`pixelated shrink-0 ${className}`}
      style={{ width: `clamp(22px, ${sizePx * 0.14}vh, ${sizePx}px)`, height: `clamp(22px, ${sizePx * 0.14}vh, ${sizePx}px)` }}
    />
  );
};

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-[100dvh] w-full flex-col items-center justify-center bg-[#080E17] p-6 text-center text-[#F4F8FF]">
          <h1 className="font-arcade text-lg text-[#FF3D57]">PLOCHOZEMEC ERROR</h1>
          <p className="mt-2 max-w-md text-sm text-[#A8E6FF]">
            {GameLocale.tr(
              'Něco se pokazilo při vykreslování. Obnov stránku.',
              'Something went wrong while rendering. Reload the page.'
            )}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 cursor-pointer rounded-xl border border-[#00E5FF] bg-[#00E5FF]/20 px-5 py-2 font-arcade text-xs text-[#00E5FF]"
          >
            {GameLocale.tr('OBNOVIT HRU', 'RELOAD GAME')}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
