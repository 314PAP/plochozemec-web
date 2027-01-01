import React from 'react';
import { Award, CheckCircle2, Map, Music, Play, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import {
  findBossRushRewardTier,
  formatTimeMillis,
  GameLocale,
  strings,
} from '../i18n/locale';
import { GameSnapshot } from '../types/game';
import { ArcadeStarsRow, DailyFactTickerCard } from './ArcadeUiComponents';
import { RunInboxItem, RunInboxList } from './RunInboxPanel';
import { VictoryConfettiOverlay } from './VictoryConfettiOverlay';

export interface PauseModalProps {
  musicVolume: number;
  sfxVolume: number;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  runInbox: RunInboxItem[];
  onChangeVolumes: (musicVol: number, sfxVol: number) => void;
  onToggleAudioEnabled: (musicEnabled: boolean, sfxEnabled: boolean) => void;
  onResume: () => void;
  onRestart: () => void;
  onBackToMap: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  musicVolume,
  sfxVolume,
  musicEnabled,
  sfxEnabled,
  runInbox,
  onChangeVolumes,
  onToggleAudioEnabled,
  onResume,
  onRestart,
  onBackToMap,
}) => {
  const s = strings();
  const isMuted = !musicEnabled && !sfxEnabled;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060B13]/80 p-2.5 backdrop-blur-sm">
      <div className="glass-panel ui-modal-card screen-enter rounded-2xl border-2 border-[#00E5FF] p-3.5 text-center shadow-xl sm:p-5">
        <div className="ui-scroll pr-0.5">
        <h2
          className="font-arcade text-[#5CEEFF]"
          style={{ fontSize: 'clamp(1.1rem, 2.8vw, 1.45rem)' }}
        >
          {s.hudPauseTitle}
        </h2>
        <p
          className="mt-1.5 font-body font-medium text-[#D8ECFF]"
          style={{ fontSize: 'clamp(0.84rem, 1.45vw, 1rem)' }}
        >
          {s.hudControlsHint}
        </p>

        {/* Quick in-game audio controls */}
        <div className="mt-3 space-y-2 rounded-xl border border-[#2B4466] bg-[#122235]/90 p-3 text-left">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-body text-sm font-bold text-[#FFE875]">
              <Music className="h-4 w-4 text-[#00E5FF]" />
              {GameLocale.tr('Hudba', 'Music')}: {Math.round(musicVolume * 100)}%
            </span>
            <button
              type="button"
              onClick={() => onToggleAudioEnabled(!isMuted, !isMuted)}
              className="flex cursor-pointer items-center gap-1 rounded-lg border border-[#35547A] bg-[#0D1B2A] px-2.5 py-1 font-body text-xs font-bold text-[#D8ECFF] hover:border-[#00E5FF]"
            >
              {isMuted ? <VolumeX className="h-3.5 w-3.5 text-[#FF3D57]" /> : <Volume2 className="h-3.5 w-3.5 text-[#39E75F]" />}
              {isMuted ? GameLocale.tr('Ztlumeno', 'Muted') : GameLocale.tr('Zvuk zap.', 'Sound on')}
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={musicVolume}
            onChange={(e) => onChangeVolumes(Number(e.target.value), sfxVolume)}
            className="w-full accent-[#00E5FF]"
          />
          <div className="flex items-center justify-between font-body text-sm font-bold text-[#D8ECFF]">
            <span>{GameLocale.tr('Efekty', 'SFX')}: {Math.round(sfxVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={sfxVolume}
            onChange={(e) => onChangeVolumes(musicVolume, Number(e.target.value))}
            className="w-full accent-[#FFD600]"
          />
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            autoFocus
            onClick={onResume}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/20 py-2.5 font-body font-extrabold text-[#7DFF9C] hover:bg-[#39E75F]/30"
            style={{ fontSize: 'clamp(0.96rem, 1.65vw, 1.14rem)' }}
          >
            <Play className="h-5 w-5" />
            {s.hudResume}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onRestart}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#FFD600]/75 bg-[#FFD600]/15 py-2 font-body font-bold text-[#FFE875] hover:bg-[#FFD600]/25"
              style={{ fontSize: 'clamp(0.86rem, 1.5vw, 1rem)' }}
            >
              <RotateCcw className="h-4 w-4" />
              {s.hudRestart}
            </button>
            <button
              type="button"
              onClick={onBackToMap}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] py-2 font-body font-bold text-[#D8ECFF] hover:border-[#00E5FF]"
              style={{ fontSize: 'clamp(0.86rem, 1.5vw, 1rem)' }}
            >
              <Map className="h-4 w-4" />
              {s.hudBackToMap}
            </button>
          </div>
          <p className="hidden pt-1 font-body text-xs font-semibold text-[#CBE8FF] md:block">
            {GameLocale.tr('Mezerník / Esc = pokračovat', 'Space / Esc = resume')}
          </p>
        </div>
        <RunInboxList items={runInbox} maxItems={3} />
        <div className="mt-3 hide-short-land">
          <DailyFactTickerCard isEnglish={GameLocale.isEnglish} className="!px-3.5 !py-2" />
        </div>
        </div>
      </div>
    </div>
  );
};

export interface GameEndModalProps {
  snapshot: GameSnapshot;
  victoryQuote: string;
  nextLevelId: string | null;
  runInbox: RunInboxItem[];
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
  runInbox,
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

  const coinsOk =
    snapshot.totalCollectiblesCount === 0 ||
    snapshot.collectedItemsCount >= Math.ceil(snapshot.totalCollectiblesCount * 0.65);
  const fullHpOk = snapshot.player.hp >= 3;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060B13]/82 p-2.5 backdrop-blur-sm">
      {isWin && <VictoryConfettiOverlay />}
      <div
        className="glass-panel ui-modal-card screen-enter relative z-30 rounded-2xl border-2 p-3.5 text-center shadow-2xl sm:p-5"
        style={{ borderColor: accent }}
      >
        <div className="ui-scroll pr-0.5">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <h2
            className="font-arcade"
            style={{ color: accent, fontSize: 'clamp(1.05rem, 2.7vw, 1.4rem)' }}
          >
            {title}
          </h2>
          {bossRushNewRecord && (
            <span className="rounded-lg border border-[#FFD600] bg-[#FFD600]/20 px-2 py-0.5 font-body text-xs font-bold text-[#FFE875]">
              {s.endNewRecordBadge}
            </span>
          )}
        </div>

        {quote && (
          <p
            className="mt-2.5 font-body font-semibold leading-relaxed text-[#F5FAFF]"
            style={{ fontSize: 'clamp(1.06rem, 1.85vw, 1.34rem)' }}
          >
            „{quote}“
          </p>
        )}

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-[#35547A] bg-[#14253B] p-2.5">
            <div className="font-body text-xs font-bold text-[#A8E6FF]">{s.endScoreLabel}</div>
            <div
              className="mt-1 font-arcade text-[#FFE875] tabular-nums"
              style={{ fontSize: 'clamp(0.95rem, 1.9vw, 1.25rem)' }}
            >
              {displayScore.toLocaleString(GameLocale.isEnglish ? 'en-US' : 'cs-CZ')}
            </div>
          </div>
          <div className="rounded-xl border border-[#35547A] bg-[#14253B] p-2.5">
            <div className="font-body text-xs font-bold text-[#A8E6FF]">{s.endTimeLabel}</div>
            <div
              className="mt-1 font-arcade text-[#5CEEFF] tabular-nums"
              style={{ fontSize: 'clamp(0.95rem, 1.9vw, 1.25rem)' }}
            >
              {formatTimeMillis(displayTime)}
            </div>
          </div>
          <div className="rounded-xl border border-[#35547A] bg-[#14253B] p-2.5">
            <div className="font-body text-xs font-bold text-[#A8E6FF]">{s.endStarsLabel}</div>
            <div className="mt-1.5 flex justify-center">
              <ArcadeStarsRow
                stars={isWin ? Math.max(1, snapshot.starsEarned) : 0}
                sizeClass="h-5 w-5"
              />
            </div>
          </div>
        </div>

        {/* Clear star criteria on victory */}
        {isWin && !snapshot.bossRushMode && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-body text-sm font-semibold">
            <span className="inline-flex items-center gap-1 text-[#7DFF9C]">
              <CheckCircle2 className="h-4 w-4" />
              {GameLocale.tr('Cíl splněn', 'Level clear')}
            </span>
            <span className={`inline-flex items-center gap-1 ${coinsOk ? 'text-[#FFE875]' : 'text-[#89A2C2]'}`}>
              <CheckCircle2 className="h-4 w-4" />
              {GameLocale.tr('65 % mincí', '65% coins')} ({snapshot.collectedItemsCount}/{snapshot.totalCollectiblesCount})
            </span>
            <span className={`inline-flex items-center gap-1 ${fullHpOk ? 'text-[#7DFF9C]' : 'text-[#89A2C2]'}`}>
              <CheckCircle2 className="h-4 w-4" />
              {GameLocale.tr('Plné životy', 'Full HP')} ({snapshot.player.hp}/{snapshot.player.maxHp})
            </span>
          </div>
        )}

        {bossRushNewRewards.length > 0 && (
          <div className="mt-3 rounded-xl border border-[#FFD600]/65 bg-[#2A1F0A]/80 p-2.5 text-left">
            <div className="flex items-center gap-1.5 font-body text-sm font-bold text-[#FFE875]">
              <Award className="h-4 w-4" />
              {s.endBossRushUnlockedTitle}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {bossRushNewRewards.map((id) => {
                const tier = findBossRushRewardTier(id);
                return (
                  <span
                    key={id}
                    className="rounded-lg border px-2 py-0.5 font-body text-xs font-bold"
                    style={{ borderColor: tier.badgeColorHex, color: tier.badgeColorHex }}
                  >
                    {GameLocale.isEnglish ? tier.badgeEn : tier.badgeCz} (+{tier.bonusScore})
                  </span>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {isWin && nextLevelId && !snapshot.bossRushMode ? (
            <button
              type="button"
              autoFocus
              onClick={() => onNextLevel(nextLevelId)}
              className="col-span-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/20 py-2.5 font-body font-extrabold text-[#7DFF9C] hover:bg-[#39E75F]/30"
              style={{ fontSize: 'clamp(1rem, 1.75vw, 1.18rem)' }}
            >
              <Play className="h-5 w-5" />
              {s.navNextWorld}
            </button>
          ) : (
            <button
              type="button"
              autoFocus
              onClick={onRetry}
              className="col-span-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#00E5FF] bg-[#00E5FF]/20 py-2.5 font-body font-extrabold text-[#5CEEFF] hover:bg-[#00E5FF]/30"
              style={{ fontSize: 'clamp(1rem, 1.75vw, 1.18rem)' }}
            >
              <RotateCcw className="h-5 w-5" />
              {isWin ? s.navPlayAgain : s.navRetry}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#FFD600]/65 bg-[#16263A] py-2 font-body font-bold text-[#FFE875] hover:bg-[#FFD600]/15"
            style={{ fontSize: 'clamp(0.86rem, 1.45vw, 1rem)' }}
          >
            <Trophy className="h-4 w-4" />
            {s.leaderboardTitle.split(' ')[0]}
          </button>
          <button
            type="button"
            onClick={onBackToMap}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] py-2 font-body font-bold text-[#D8ECFF] hover:border-[#00E5FF]"
            style={{ fontSize: 'clamp(0.86rem, 1.45vw, 1rem)' }}
          >
            <Map className="h-4 w-4" />
            {s.navBackMenu.split(' ')[0]}
          </button>
        </div>
        <p className="mt-2.5 hidden font-body text-xs font-semibold text-[#CBE8FF] md:block">
          {GameLocale.tr('Mezerník / Enter = pokračovat · Esc = mapa', 'Space / Enter = continue · Esc = map')}
        </p>
        <RunInboxList items={runInbox} maxItems={4} />
        <div className="mt-3 hide-short-land">
          <DailyFactTickerCard isEnglish={GameLocale.isEnglish} className="!px-3.5 !py-2" />
        </div>
        </div>
      </div>
    </div>
  );
};
