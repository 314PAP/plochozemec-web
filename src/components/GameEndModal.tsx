import React from 'react';
import { Award, Map, Play, RotateCcw, Trophy } from 'lucide-react';
import {
  findBossRushRewardTier,
  formatTimeMillis,
  GameLocale,
  strings,
} from '../i18n/locale';
import { GameSnapshot } from '../types/game';
import { ArcadeStarsRow } from './ArcadeUiComponents';

export interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onBackToMap: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onBackToMap,
}) => {
  const s = strings();
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060B13]/75 p-3 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border-2 border-[#00E5FF] bg-[#0D1B2A]/95 p-4 text-center shadow-[0_0_32px_rgba(0,229,255,0.28)]">
        <h2
          className="font-arcade text-[#00E5FF]"
          style={{ fontSize: 'clamp(0.9rem, 2.6vh, 1.2rem)' }}
        >
          {s.hudPauseTitle}
        </h2>
        <p
          className="mt-1.5 text-[#A8E6FF]/85"
          style={{ fontSize: 'clamp(0.6rem, 1.4vh, 0.72rem)' }}
        >
          {s.hudControlsHint}
        </p>
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={onResume}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/20 py-2 font-arcade text-[#39E75F] hover:bg-[#39E75F]/30"
            style={{ fontSize: 'clamp(0.65rem, 1.6vh, 0.82rem)' }}
          >
            <Play className="h-4 w-4" />
            {s.hudResume}
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#FFD600]/70 bg-[#FFD600]/15 py-2 font-arcade text-[#FFD600] hover:bg-[#FFD600]/25"
            style={{ fontSize: 'clamp(0.62rem, 1.5vh, 0.78rem)' }}
          >
            <RotateCcw className="h-4 w-4" />
            {s.hudRestart}
          </button>
          <button
            type="button"
            onClick={onBackToMap}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#2B4466] bg-[#16263A] py-2 font-arcade text-[#A8E6FF] hover:border-[#00E5FF]"
            style={{ fontSize: 'clamp(0.62rem, 1.5vh, 0.78rem)' }}
          >
            <Map className="h-4 w-4" />
            {s.hudBackToMap}
          </button>
        </div>
      </div>
    </div>
  );
};

export interface GameEndModalProps {
  snapshot: GameSnapshot;
  victoryQuote: string;
  nextLevelId: string | null;
  bossRushCompleted: boolean;
  bossRushTotalTimeMs: number;
  bossRushTotalScore: number;
  bossRushNewRecord: boolean;
  bossRushNewRewards: string[];
  onNextLevel: (levelId: string) => void;
  onRetry: () => void;
  onOpenLeaderboard: () => void;
  onBackToMap: () => void;
}

export const GameEndModal: React.FC<GameEndModalProps> = ({
  snapshot,
  victoryQuote,
  nextLevelId,
  bossRushCompleted,
  bossRushTotalTimeMs,
  bossRushTotalScore,
  bossRushNewRecord,
  bossRushNewRewards,
  onNextLevel,
  onRetry,
  onOpenLeaderboard,
  onBackToMap,
}) => {
  const s = strings();
  const isWin = snapshot.isVictory || bossRushCompleted;
  const accent = isWin ? '#39E75F' : '#FF3D57';
  const deathParts = (snapshot.gameOverReason ?? '').split('\n');
  const title = snapshot.bossRushMode
    ? isWin
      ? s.endBossRushVictoryTitle
      : s.endBossRushGameOverTitle
    : isWin
      ? s.endVictoryTitle
      : deathParts[0] || s.endGameOverTitle;

  const displayScore = bossRushCompleted ? bossRushTotalScore : snapshot.score;
  const displayTime = bossRushCompleted
    ? bossRushTotalTimeMs
    : Math.round(snapshot.elapsedSeconds * 1000);
  const quote = isWin ? victoryQuote : deathParts[1] || '';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060B13]/82 p-3 backdrop-blur-sm">
      <div
        className="w-full max-w-md rounded-2xl border-2 bg-[#0D1B2A]/96 p-4 text-center shadow-2xl"
        style={{ borderColor: accent }}
      >
        <div className="flex items-center justify-center gap-2">
          <h2
            className="font-arcade"
            style={{ color: accent, fontSize: 'clamp(0.85rem, 2.5vh, 1.15rem)' }}
          >
            {title}
          </h2>
          {bossRushNewRecord && (
            <span className="rounded-full border border-[#FFD600] bg-[#FFD600]/20 px-2 py-0.5 font-arcade text-[0.55rem] text-[#FFD600]">
              {s.endNewRecordBadge}
            </span>
          )}
        </div>

        {quote && (
          <p
            className="mt-1.5 text-[#D8EBFF] leading-snug"
            style={{ fontSize: 'clamp(0.65rem, 1.5vh, 0.8rem)' }}
          >
            “{quote}”
          </p>
        )}

        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-[#2B4466] bg-[#16263A]/85 p-2">
            <div className="font-arcade text-[0.52rem] text-[#A8E6FF]">{s.endScoreLabel}</div>
            <div className="mt-0.5 font-arcade text-sm text-[#FFD600]">
              {displayScore.toLocaleString(GameLocale.isEnglish ? 'en-US' : 'cs-CZ')}
            </div>
          </div>
          <div className="rounded-xl border border-[#2B4466] bg-[#16263A]/85 p-2">
            <div className="font-arcade text-[0.52rem] text-[#A8E6FF]">{s.endTimeLabel}</div>
            <div className="mt-0.5 font-arcade text-sm text-[#00E5FF]">
              {formatTimeMillis(displayTime)}
            </div>
          </div>
          <div className="rounded-xl border border-[#2B4466] bg-[#16263A]/85 p-2">
            <div className="font-arcade text-[0.52rem] text-[#A8E6FF]">{s.endStarsLabel}</div>
            <div className="mt-1 flex justify-center">
              <ArcadeStarsRow stars={isWin ? Math.max(1, snapshot.starsEarned) : 0} />
            </div>
          </div>
        </div>

        {bossRushNewRewards.length > 0 && (
          <div className="mt-2.5 rounded-xl border border-[#FFD600]/60 bg-[#2A1F0A]/75 p-2 text-left">
            <div className="flex items-center gap-1.5 font-arcade text-[0.58rem] text-[#FFD600]">
              <Award className="h-3.5 w-3.5" />
              {s.endBossRushUnlockedTitle}
            </div>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {bossRushNewRewards.map((id) => {
                const tier = findBossRushRewardTier(id);
                return (
                  <span
                    key={id}
                    className="rounded-lg border px-2 py-0.5 font-arcade text-[0.55rem]"
                    style={{ borderColor: tier.badgeColorHex, color: tier.badgeColorHex }}
                  >
                    {GameLocale.isEnglish ? tier.badgeEn : tier.badgeCz} (+{tier.bonusScore})
                  </span>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-3 grid grid-cols-2 gap-2">
          {isWin && nextLevelId && !snapshot.bossRushMode ? (
            <button
              type="button"
              onClick={() => onNextLevel(nextLevelId)}
              className="col-span-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/20 py-2 font-arcade text-[#39E75F] hover:bg-[#39E75F]/30"
              style={{ fontSize: 'clamp(0.65rem, 1.6vh, 0.82rem)' }}
            >
              <Play className="h-4 w-4" />
              {s.navNextWorld}
            </button>
          ) : (
            <button
              type="button"
              onClick={onRetry}
              className="col-span-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#00E5FF] bg-[#00E5FF]/20 py-2 font-arcade text-[#00E5FF] hover:bg-[#00E5FF]/30"
              style={{ fontSize: 'clamp(0.65rem, 1.6vh, 0.82rem)' }}
            >
              <RotateCcw className="h-4 w-4" />
              {isWin ? s.navPlayAgain : s.navRetry}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#FFD600]/60 bg-[#16263A] py-1.5 font-arcade text-[#FFD600] hover:bg-[#FFD600]/15"
            style={{ fontSize: 'clamp(0.56rem, 1.35vh, 0.7rem)' }}
          >
            <Trophy className="h-3.5 w-3.5" />
            {s.leaderboardTitle.split(' ')[0]}
          </button>
          <button
            type="button"
            onClick={onBackToMap}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#2B4466] bg-[#16263A] py-1.5 font-arcade text-[#A8E6FF] hover:border-[#00E5FF]"
            style={{ fontSize: 'clamp(0.56rem, 1.35vh, 0.7rem)' }}
          >
            <Map className="h-3.5 w-3.5" />
            {s.navBackMenu.split(' ')[0]}
          </button>
        </div>
      </div>
    </div>
  );
};
