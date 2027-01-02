import React from 'react';
import { Award, CheckCircle2, Coins, Crosshair, Map, Play, RotateCcw, Trophy } from 'lucide-react';
import { StoryCollectibleSpec } from '../data/storyArcData';
import { computeIsNewBestScore, computeIsNewBestTime } from '../game/engine/gameplayPolishHelpers';
import { findBossRushRewardTier, formatTimeMillis, GameLocale } from '../i18n/locale';
import { GameSnapshot } from '../types/game';
import { ArcadeStarsRow } from './ArcadeUiComponents';

export interface LevelBestSnapshot {
  score: number;
  timeMillis: number;
  stars: number;
}

export interface GameEndStatsGridProps {
  snapshot: GameSnapshot;
  isWin: boolean;
  displayScore: number;
  displayTimeMs: number;
  starsEarned: number;
  prevBest: LevelBestSnapshot | null;
  scoreLabel: string;
  timeLabel: string;
  starsLabel: string;
}

export const GameEndStatsGrid: React.FC<GameEndStatsGridProps> = ({
  snapshot,
  isWin,
  displayScore,
  displayTimeMs,
  starsEarned,
  prevBest,
  scoreLabel,
  timeLabel,
  starsLabel,
}) => {
  const isEn = GameLocale.isEnglish;
  const hasPrevBest = prevBest !== null && (prevBest.score > 0 || prevBest.timeMillis > 0);
  const newBestScore = isWin && !snapshot.bossRushMode && prevBest !== null && computeIsNewBestScore(displayScore, prevBest.score);
  const newBestTime = isWin && !snapshot.bossRushMode && prevBest !== null && prevBest.timeMillis > 0 && computeIsNewBestTime(displayTimeMs, prevBest.timeMillis);
  const coinsOk = snapshot.totalCollectiblesCount === 0 || snapshot.collectedItemsCount >= Math.ceil(snapshot.totalCollectiblesCount * 0.65);

  return (
    <>
      <div className="end-stats-grid grid shrink-0 grid-cols-3" style={{ gap: 'var(--ui-gap-sm)' }}>
        <div className="rounded-xl border border-[#35547A] bg-[#14253B]" style={{ padding: 'var(--ui-pad-sm)' }}>
          <div className="flex items-center justify-center gap-1 font-body font-bold text-[#A8E6FF]" style={{ fontSize: 'var(--ui-text-xs)' }}>
            <span>{scoreLabel}</span>
            {newBestScore && <span className="rounded bg-[#FFD600]/25 px-1 text-[#FFE875]">★</span>}
          </div>
          <div className="font-arcade text-[#FFE875] tabular-nums" style={{ fontSize: 'var(--ui-text-md)' }}>
            {displayScore.toLocaleString(isEn ? 'en-US' : 'cs-CZ')}
          </div>
          {hasPrevBest && !snapshot.bossRushMode && (
            <div className="truncate font-body font-semibold text-[#8FB0D1] tabular-nums" style={{ fontSize: 'max(9.5px, calc(var(--ui-text-xs) * 0.9))' }}>
              {newBestScore
                ? (isEn ? 'New best!' : 'Nový rekord!')
                : `${isEn ? 'Best' : 'Rekord'} ${prevBest!.score.toLocaleString(isEn ? 'en-US' : 'cs-CZ')}`}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#35547A] bg-[#14253B]" style={{ padding: 'var(--ui-pad-sm)' }}>
          <div className="flex items-center justify-center gap-1 font-body font-bold text-[#A8E6FF]" style={{ fontSize: 'var(--ui-text-xs)' }}>
            <span>{timeLabel}</span>
            {newBestTime && <span className="rounded bg-[#39E75F]/25 px-1 text-[#7DFF9C]">!</span>}
          </div>
          <div className="font-arcade text-[#5CEEFF] tabular-nums" style={{ fontSize: 'var(--ui-text-md)' }}>
            {formatTimeMillis(displayTimeMs)}
          </div>
          {prevBest && prevBest.timeMillis > 0 && !snapshot.bossRushMode && (
            <div className="truncate font-body font-semibold text-[#8FB0D1] tabular-nums" style={{ fontSize: 'max(9.5px, calc(var(--ui-text-xs) * 0.9))' }}>
              {newBestTime
                ? (isEn ? 'Faster!' : 'Rychleji!')
                : `${isEn ? 'Best' : 'Nej.'} ${formatTimeMillis(prevBest.timeMillis)}`}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#35547A] bg-[#14253B]" style={{ padding: 'var(--ui-pad-sm)' }}>
          <div className="font-body font-bold text-[#A8E6FF]" style={{ fontSize: 'var(--ui-text-xs)' }}>{starsLabel}</div>
          <div className="mt-0.5 flex justify-center">
            <ArcadeStarsRow stars={isWin ? Math.max(1, starsEarned) : 0} sizeClass="fluid-icon-sm" />
          </div>
          {!snapshot.bossRushMode && (
            <div className="flex items-center justify-center gap-2 font-body font-bold text-[#CBE8FF] tabular-nums" style={{ fontSize: 'max(9.5px, calc(var(--ui-text-xs) * 0.9))' }}>
              <span className={`inline-flex items-center gap-0.5 ${coinsOk ? 'text-[#FFE875]' : 'text-[#89A2C2]'}`}>
                <Coins className="h-3 w-3 shrink-0" />
                {snapshot.collectedItemsCount}/{snapshot.totalCollectiblesCount}
              </span>
              <span className="inline-flex items-center gap-0.5 text-[#7DFF9C]">
                <Crosshair className="h-3 w-3 shrink-0" />
                {snapshot.convertedCount}/{snapshot.totalEnemiesCount}
              </span>
            </div>
          )}
        </div>
      </div>

      {isWin && !snapshot.bossRushMode && (
        <div className="fluid-decor-opt flex shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-1 font-body font-bold" style={{ fontSize: 'var(--ui-text-sm)' }}>
          <span className="inline-flex items-center gap-1 text-[#7DFF9C]">
            <CheckCircle2 className="fluid-icon-sm" />
            {GameLocale.tr('Cíl splněn', 'Clear')}
          </span>
          <span className={`inline-flex items-center gap-1 ${coinsOk ? 'text-[#FFE875]' : 'text-[#89A2C2]'}`}>
            <Coins className="fluid-icon-sm" />
            {snapshot.collectedItemsCount}/{snapshot.totalCollectiblesCount}
          </span>
          <span className="inline-flex items-center gap-1 text-[#7DFF9C]">
            <Crosshair className="fluid-icon-sm" />
            {snapshot.convertedCount}/{snapshot.totalEnemiesCount}
          </span>
          <span className={`inline-flex items-center gap-1 ${snapshot.player.hp >= 3 ? 'text-[#7DFF9C]' : 'text-[#89A2C2]'}`}>
            <CheckCircle2 className="fluid-icon-sm" />
            HP {snapshot.player.hp}/{snapshot.player.maxHp}
          </span>
        </div>
      )}
    </>
  );
};

export interface GameEndRelicAndRewardsProps {
  isWin: boolean;
  bossRushMode: boolean;
  storyCollectible?: StoryCollectibleSpec | null;
  bossRushNewRewards: string[];
}

export const GameEndRelicAndRewards: React.FC<GameEndRelicAndRewardsProps> = ({
  isWin,
  bossRushMode,
  storyCollectible,
  bossRushNewRewards,
}) => (
  <>
    {isWin && storyCollectible && !bossRushMode && (
      <div className="end-relic-strip flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#FFD600]/65 bg-[#2A1F0A]/75 text-left" style={{ padding: 'var(--ui-pad-sm) var(--ui-pad)' }}>
        <span className="shrink-0 leading-none" style={{ fontSize: 'var(--ui-text-lg)' }} aria-hidden="true">{storyCollectible.icon}</span>
        <div className="min-w-0">
          <div className="truncate font-body font-extrabold text-[#FFE875]" style={{ fontSize: 'var(--ui-text-sm)' }}>
            {GameLocale.isEnglish ? storyCollectible.nameEn : storyCollectible.nameCz}
          </div>
          <div className="fluid-sub-opt line-clamp-1 font-body font-semibold text-[#F0F7FF]/90" style={{ fontSize: 'var(--ui-text-xs)' }}>
            {GameLocale.isEnglish ? storyCollectible.factEn : storyCollectible.factCz}
          </div>
        </div>
      </div>
    )}

    {bossRushNewRewards.length > 0 && (
      <div className="flex shrink-0 flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[#FFD600]/65 bg-[#2A1F0A]/80 px-2.5 py-1">
        <Award className="fluid-icon-sm text-[#FFE875]" />
        {bossRushNewRewards.map((id) => {
          const tier = findBossRushRewardTier(id);
          return (
            <span key={id} className="font-body font-bold" style={{ color: tier.badgeColorHex, fontSize: 'var(--ui-text-xs)' }}>
              {GameLocale.isEnglish ? tier.badgeEn : tier.badgeCz}
            </span>
          );
        })}
      </div>
    )}
  </>
);

export interface GameEndActionsRowProps {
  isWin: boolean;
  bossRushMode: boolean;
  nextLevelId: string | null;
  nextLabel: string;
  retryLabel: string;
  playAgainLabel: string;
  onNextLevel: (levelId: string) => void;
  onRetry: () => void;
  onOpenLeaderboard: () => void;
  onBackToMap: () => void;
}

export const GameEndActionsRow: React.FC<GameEndActionsRowProps> = ({
  isWin,
  bossRushMode,
  nextLevelId,
  nextLabel,
  retryLabel,
  playAgainLabel,
  onNextLevel,
  onRetry,
  onOpenLeaderboard,
  onBackToMap,
}) => {
  const showNext = isWin && Boolean(nextLevelId) && !bossRushMode;
  return (
    <div className="end-actions-grid grid shrink-0 grid-cols-2" style={{ gap: 'var(--ui-gap-sm)' }}>
      {showNext && nextLevelId ? (
        <button
          type="button"
          autoFocus
          onClick={() => onNextLevel(nextLevelId)}
          className="end-primary-btn fluid-btn-lg col-span-2 flex cursor-pointer items-center justify-center border-2 border-[#39E75F] bg-[#39E75F]/22 font-body font-extrabold text-[#7DFF9C] hover:bg-[#39E75F]/32"
        >
          <Play className="fluid-icon fill-current" />
          <span className="truncate">{nextLabel}</span>
        </button>
      ) : (
        <button
          type="button"
          autoFocus
          onClick={onRetry}
          className="end-primary-btn fluid-btn-lg col-span-2 flex cursor-pointer items-center justify-center border-2 border-[#00E5FF] bg-[#00E5FF]/22 font-body font-extrabold text-[#5CEEFF] hover:bg-[#00E5FF]/32"
        >
          <RotateCcw className="fluid-icon" />
          <span className="truncate">{isWin ? playAgainLabel : retryLabel}</span>
        </button>
      )}
      {showNext && (
        <button
          type="button"
          onClick={onRetry}
          className="end-replay-btn fluid-btn flex cursor-pointer items-center justify-center border-2 border-[#00E5FF]/65 bg-[#00E5FF]/14 font-body font-bold text-[#5CEEFF] hover:bg-[#00E5FF]/24"
        >
          <RotateCcw className="fluid-icon-sm" />
          <span className="truncate">{GameLocale.tr('Znovu', 'Replay')}</span>
        </button>
      )}
      <button
        type="button"
        onClick={onOpenLeaderboard}
        className="fluid-btn flex cursor-pointer items-center justify-center border-2 border-[#FFD600]/65 bg-[#16263A] font-body font-bold text-[#FFE875] hover:bg-[#FFD600]/15"
      >
        <Trophy className="fluid-icon-sm" />
        <span className="truncate">{GameLocale.tr('Žebříček', 'Ranks')}</span>
      </button>
      <button
        type="button"
        onClick={onBackToMap}
        className={`${showNext ? 'col-span-2 sm:col-span-1' : ''} end-map-btn fluid-btn flex cursor-pointer items-center justify-center border-2 border-[#35547A] bg-[#16263A] font-body font-bold text-[#D8ECFF] hover:border-[#00E5FF]`}
      >
        <Map className="fluid-icon-sm" />
        <span className="truncate">{GameLocale.tr('Mapa', 'Map')}</span>
      </button>
    </div>
  );
};
