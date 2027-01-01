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
    className={`inline-flex items-center gap-1.5 rounded-lg border border-[#00E5FF]/45 bg-[#0D1B2A]/90 px-3 py-1 font-arcade text-[#00E5FF] shadow-[0_0_12px_rgba(0,229,255,0.2)] whitespace-nowrap shrink-0 ${className}`}
    style={{ fontSize: 'clamp(0.7rem, 1.3vw, 0.88rem)' }}
  >
    PIPAP DEV
  </span>
);

export const RotatePhoneOverlay: React.FC<{ isEnglish: boolean }> = ({ isEnglish }) => (
  <div className="landscape-only-warning fixed inset-0 z-50 flex-col items-center justify-center bg-[#080E17]/97 px-6 text-center backdrop-blur-md">
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#00E5FF] bg-[#0D1B2A] text-[#00E5FF] shadow-[0_0_24px_rgba(0,229,255,0.3)] animate-gentle-pulse">
      <RotateCw className="h-9 w-9" />
    </div>
    <h2
      className="font-arcade text-[#FFD600] tracking-wider"
      style={{ fontSize: 'clamp(1.1rem, 4.5vw, 1.55rem)' }}
    >
      {isEnglish ? 'ROTATE YOUR PHONE' : 'OTOČ TELEFON NA ŠÍŘKU'}
    </h2>
    <p
      className="mt-3 max-w-sm font-body text-[#E2F1FF] leading-relaxed"
      style={{ fontSize: 'clamp(0.95rem, 3.4vw, 1.15rem)' }}
    >
      {isEnglish
        ? 'Plochozemec is built for horizontal landscape play (16:9 / Samsung).'
        : 'Plochozemec je určený pro hraní na šířku (landscape) s dotykovým ovládáním.'}
    </p>
    <PipapDevBadge className="mt-5" />
  </div>
);

const DETERMINISTIC_STARS = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 37.3) % 100,
  y: (i * 19.7) % 66,
  size: i % 5 === 0 ? 3.5 : i % 3 === 0 ? 2.5 : 1.5,
  opacity: 0.35 + (i % 4) * 0.16,
}));

export const RetroArcadeBackdrop: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <div className="ui-backdrop relative h-[100dvh] w-full overflow-hidden bg-gradient-to-b from-[#060B13] via-[#0D1B2A] to-[#08121E]">
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="ui-dome-aura absolute left-1/2 top-[-28%] h-[78%] w-[135%] -translate-x-1/2 rounded-full border-2 border-[#00E5FF]/20 bg-[radial-gradient(ellipse_at_bottom,rgba(0,229,255,0.16)_0%,rgba(157,78,221,0.08)_38%,transparent_72%)]" />
      <div className="ui-horizon-glow absolute inset-x-0 bottom-0 h-[34%] bg-[linear-gradient(to_top,rgba(0,229,255,0.12)_0%,transparent_100%)]" />
      <div className="ui-grid-lines absolute inset-x-0 bottom-0 h-[28%] opacity-25 [background-image:linear-gradient(to_right,rgba(0,229,255,0.35)_1px,transparent_1px),linear-gradient(to_top,rgba(0,229,255,0.35)_1px,transparent_1px)] [background-size:48px_28px]" />
      {DETERMINISTIC_STARS.map((star, idx) => (
        <span
          key={idx}
          className="ui-star absolute rounded-sm bg-[#F4F8FF]"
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
  const [fact, setFact] = useState(() => FlatEarthSatire.pickDailyFact(isEnglish));
  const [turn, setTurn] = useState(0);
  const [fading, setFading] = useState(false);

  // Refresh fact cleanly when user toggles language
  useEffect(() => {
    setFading(false);
    setFact(FlatEarthSatire.pickDailyFact(isEnglish));
    setTurn((t) => t + 1);
  }, [isEnglish]);

  const durationMs = Math.max(4800, Math.min(12500, 3500 + fact.length * 70));

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFading(true), Math.max(1000, durationMs - 260));
    const nextTimer = window.setTimeout(() => {
      setFact(FlatEarthSatire.pickDailyFact(isEnglish));
      setTurn((prev) => prev + 1);
      setFading(false);
    }, durationMs);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(nextTimer);
    };
  }, [turn, durationMs, isEnglish]);

  const handleNext = () => {
    setFading(false);
    setFact(FlatEarthSatire.pickDailyFact(isEnglish));
    setTurn((prev) => prev + 1);
  };

  return (
    <button
      type="button"
      onClick={handleNext}
      title={isEnglish ? 'Tap for next fact' : 'Klepni pro další fakt'}
      className={`glass-panel btn-press relative w-full cursor-pointer overflow-hidden rounded-2xl border-2 border-[#FFD600]/65 bg-[#07111F]/94 px-5 py-3 text-left shadow-[0_10px_30px_rgba(0,0,0,0.45)] hover:border-[#FFD600] ${className}`}
    >
      <p
        className={`font-body font-semibold leading-snug text-[#FFF3A8] transition-opacity duration-250 ${
          fading ? 'opacity-20' : 'opacity-100'
        }`}
        style={{ fontSize: 'clamp(1rem, 1.8vw, 1.32rem)' }}
      >
        {fact}
      </p>
      <span className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
        <span
          key={turn}
          className="block h-full bg-[#FFD600]/80 subtitle-progress"
          style={{ animationDuration: `${durationMs}ms` }}
        />
      </span>
    </button>
  );
};

export const ArcadeStarsRow: React.FC<{
  stars: number;
  maxStars?: number;
  sizeClass?: string;
}> = ({ stars, maxStars = 3, sizeClass = 'h-4 w-4' }) => (
  <div className="inline-flex items-center gap-0.5">
    {Array.from({ length: maxStars }, (_, i) => {
      const filled = i < stars;
      return (
        <Star
          key={i}
          className={`${sizeClass} ${
            filled ? 'fill-[#FFD600] text-[#FFD600]' : 'fill-transparent text-[#466184]'
          }`}
        />
      );
    })}
  </div>
);

export const PrivacyPolicyDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const s = strings();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl border-2 border-[#00E5FF] bg-[#0D1B2A] p-5 shadow-[0_0_32px_rgba(0,229,255,0.28)]">
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#2B4466] pb-3">
          <h2
            className="font-arcade text-[#00E5FF]"
            style={{ fontSize: 'clamp(1rem, 2.4vw, 1.3rem)' }}
          >
            {s.privacyTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-[#2B4466] p-1.5 text-[#D8ECFF] hover:border-[#00E5FF] hover:text-white"
            aria-label={s.privacyClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div
          className="space-y-3 font-body leading-relaxed text-[#E4F2FF]"
          style={{ fontSize: 'clamp(0.9rem, 1.45vw, 1.06rem)' }}
        >
          <div>
            <h3 className="font-bold text-[#FFD600]">{s.privacySectionAccountTitle}</h3>
            <p className="mt-1 text-[#C8E4FF]">{s.privacySectionAccountBody}</p>
          </div>
          <div>
            <h3 className="font-bold text-[#FFD600]">{s.privacySectionCloudTitle}</h3>
            <p className="mt-1 text-[#C8E4FF]">{s.privacySectionCloudBody}</p>
          </div>
          <div>
            <h3 className="font-bold text-[#FFD600]">{s.privacySectionControlsTitle}</h3>
            <p className="mt-1 text-[#C8E4FF]">{s.privacySectionControlsBody}</p>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between">
          <PipapDevBadge />
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border-2 border-[#00E5FF] bg-[#00E5FF]/20 px-5 py-2 font-body font-bold text-[#00E5FF] hover:bg-[#00E5FF]/30"
            style={{ fontSize: 'clamp(0.88rem, 1.45vw, 1.02rem)' }}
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
  sizePx = 38,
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
      style={{
        width: `clamp(26px, ${sizePx * 0.16}vh, ${sizePx}px)`,
        height: `clamp(26px, ${sizePx * 0.16}vh, ${sizePx}px)`,
      }}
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
          <h1 className="font-arcade text-xl text-[#FF3D57]">PLOCHOZEMEC ERROR</h1>
          <p className="mt-3 max-w-md font-body text-base text-[#D8ECFF]">
            {GameLocale.tr(
              'Něco se pokazilo při vykreslování. Obnov stránku.',
              'Something went wrong while rendering. Reload the page.'
            )}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 cursor-pointer rounded-xl border-2 border-[#00E5FF] bg-[#00E5FF]/20 px-6 py-2.5 font-body text-base font-bold text-[#00E5FF]"
          >
            {GameLocale.tr('OBNOVIT HRU', 'RELOAD GAME')}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
