import React from 'react';
import { Award, CheckCircle2, Map, Music, Play, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import {
  findBossRushRewardTier,
  formatTimeMillis,
  GameLocale,
  strings,
} from '../i18n/locale';
import { GameSnapshot } from '../types/game';
import { StoryCollectibleSpec } from '../data/storyArcData';
import { ArcadeStarsRow, DailyFactTickerCard } from './ArcadeUiComponents';
import { ControlsStrip } from './ControlsStrip';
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
  const isEn = GameLocale.isEnglish;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060B13]/82 p-2 backdrop-blur-sm">
      <div className="glass-panel ui-modal-card screen-enter rounded-2xl border-2 border-[#00E5FF] p-3 text-center shadow-xl sm:p-4" style={{ width: 'min(42rem, calc(100vw - 16px))' }}>
        <div className="flex flex-col gap-2 overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-arcade text-[#5CEEFF]" style={{ fontSize: 'clamp(1.05rem, 2.6vw, 1.4rem)' }}>
              {s.hudPauseTitle}
            </h2>
            <button
              type="button"
              onClick={() => onToggleAudioEnabled(!isMuted, !isMuted)}
              className="flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#0D1B2A] px-3 font-body text-[14px] font-bold text-[#D8ECFF] hover:border-[#00E5FF]"
            >
              {isMuted ? <VolumeX className="h-4 w-4 text-[#FF3D57]" /> : <Volume2 className="h-4 w-4 text-[#39E75F]" />}
              <span>{isMuted ? GameLocale.tr('Ztlumeno', 'Muted') : GameLocale.tr('Zvuk zap.', 'Sound')}</span>
            </button>
          </div>

          {/* Compact 2-col audio sliders (fits cleanly on ~360px height) */}
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#2B4466] bg-[#122235]/90 p-2 text-left">
            <div>
              <div className="flex items-center gap-1 font-body text-[14px] font-bold text-[#FFE875]">
                <Music className="h-4 w-4 shrink-0 text-[#00E5FF]" />
                <span className="truncate">{GameLocale.tr('Hudba', 'Music')} {Math.round(musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={musicVolume}
                onChange={(e) => onChangeVolumes(Number(e.target.value), sfxVolume)}
                className="mt-1 w-full accent-[#00E5FF]"
              />
            </div>
            <div>
              <div className="font-body text-[14px] font-bold text-[#D8ECFF]">
                {GameLocale.tr('Efekty', 'SFX')} {Math.round(sfxVolume * 100)}%
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={sfxVolume}
                onChange={(e) => onChangeVolumes(musicVolume, Number(e.target.value))}
                className="mt-1 w-full accent-[#FFD600]"
              />
            </div>
          </div>

          {/* Primary Resume + secondary actions (>=56px tap targets) */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              autoFocus
              onClick={onResume}
              className="col-span-2 flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/22 font-body text-[18px] font-extrabold text-[#7DFF9C] hover:bg-[#39E75F]/32"
            >
              <Play className="h-5 w-5 fill-current" />
              {s.hudResume}
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="flex min-h-[56px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#FFD600]/75 bg-[#FFD600]/16 px-2 font-body text-[16px] font-bold text-[#FFE875] hover:bg-[#FFD600]/26"
            >
              <RotateCcw className="h-5 w-5 shrink-0" />
              <span className="truncate">{isEn ? 'Restart' : 'Znovu'}</span>
            </button>
            <button
              type="button"
              onClick={onBackToMap}
              className="flex min-h-[56px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] px-2 font-body text-[16px] font-bold text-[#D8ECFF] hover:border-[#00E5FF]"
            >
              <Map className="h-5 w-5 shrink-0" />
              <span className="truncate">{isEn ? 'Map' : 'Mapa'}</span>
            </button>
          </div>

          <div className="hide-short-land">
            <ControlsStrip isEnglish={isEn} variant="menu" />
          </div>

          {runInbox.length > 0 && (
            <div className="hide-short-land max-h-36 overflow-hidden">
              <RunInboxList items={runInbox} maxItems={2} />
            </div>
          )}
          <div className="hide-short-land">
            <DailyFactTickerCard isEnglish={isEn} className="!px-3 !py-2" />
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
  storyCollectible?: StoryCollectibleSpec | null;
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
  storyCollectible,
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
    ? isWin ? s.endBossRushVictoryTitle : s.endBossRushGameOverTitle
    : isWin ? s.endVictoryTitle : deathParts[0] || s.endGameOverTitle;

  const displayScore = bossRushCompleted ? bossRushTotalScore : snapshot.score;
  const displayTime = bossRushCompleted ? bossRushTotalTimeMs : Math.round(snapshot.elapsedSeconds * 1000);
  const quote = isWin ? victoryQuote : deathParts[1] || '';

  const coinsOk =
    snapshot.totalCollectiblesCount === 0 ||
    snapshot.collectedItemsCount >= Math.ceil(snapshot.totalCollectiblesCount * 0.65);
  const fullHpOk = snapshot.player.hp >= 3;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060B13]/82 p-2 backdrop-blur-sm">
      {isWin && <VictoryConfettiOverlay />}
      <div
        className="glass-panel ui-modal-card screen-enter relative z-30 rounded-2xl border-2 p-3 text-center shadow-2xl sm:p-4"
        style={{ borderColor: accent, width: 'min(42rem, calc(100vw - 16px))' }}
      >
        <div className="flex flex-col gap-2 overflow-hidden">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <h2 className="font-arcade" style={{ color: accent, fontSize: 'clamp(1rem, 2.5vw, 1.38rem)' }}>
              {title}
            </h2>
            {bossRushNewRecord && (
              <span className="rounded-lg border border-[#FFD600] bg-[#FFD600]/20 px-2 py-0.5 font-body text-[13px] font-bold text-[#FFE875]">
                {s.endNewRecordBadge}
              </span>
            )}
          </div>

          {quote && (
            <p className="line-clamp-2 font-body text-[16px] font-semibold leading-snug text-[#F5FAFF] sm:text-[18px]">
              „{quote}“
            </p>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-[#35547A] bg-[#14253B] p-2">
              <div className="font-body text-[13px] font-bold text-[#A8E6FF]">{s.endScoreLabel}</div>
              <div className="font-arcade text-[16px] text-[#FFE875] tabular-nums sm:text-[19px]">
                {displayScore.toLocaleString(GameLocale.isEnglish ? 'en-US' : 'cs-CZ')}
              </div>
            </div>
            <div className="rounded-xl border border-[#35547A] bg-[#14253B] p-2">
              <div className="font-body text-[13px] font-bold text-[#A8E6FF]">{s.endTimeLabel}</div>
              <div className="font-arcade text-[16px] text-[#5CEEFF] tabular-nums sm:text-[19px]">
                {formatTimeMillis(displayTime)}
              </div>
            </div>
            <div className="rounded-xl border border-[#35547A] bg-[#14253B] p-2">
              <div className="font-body text-[13px] font-bold text-[#A8E6FF]">{s.endStarsLabel}</div>
              <div className="mt-1 flex justify-center">
                <ArcadeStarsRow stars={isWin ? Math.max(1, snapshot.starsEarned) : 0} sizeClass="h-5 w-5" />
              </div>
            </div>
          </div>

          {isWin && !snapshot.bossRushMode && (
            <div className="hide-short-land flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-body text-[14px] font-bold">
              <span className="inline-flex items-center gap-1 text-[#7DFF9C]">
                <CheckCircle2 className="h-4 w-4" />
                {GameLocale.tr('Cíl splněn', 'Clear')}
              </span>
              <span className={`inline-flex items-center gap-1 ${coinsOk ? 'text-[#FFE875]' : 'text-[#89A2C2]'}`}>
                <CheckCircle2 className="h-4 w-4" />
                {snapshot.collectedItemsCount}/{snapshot.totalCollectiblesCount}
              </span>
              <span className={`inline-flex items-center gap-1 ${fullHpOk ? 'text-[#7DFF9C]' : 'text-[#89A2C2]'}`}>
                <CheckCircle2 className="h-4 w-4" />
                HP {snapshot.player.hp}/{snapshot.player.maxHp}
              </span>
            </div>
          )}

          {isWin && storyCollectible && !snapshot.bossRushMode && (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-[#FFD600]/65 bg-[#2A1F0A]/75 px-3 py-1.5 text-left">
              <span className="shrink-0 text-[22px] leading-none" aria-hidden="true">
                {storyCollectible.icon}
              </span>
              <div className="min-w-0">
                <div className="truncate font-body text-[14px] font-extrabold text-[#FFE875]">
                  {GameLocale.isEnglish ? storyCollectible.nameEn : storyCollectible.nameCz}
                </div>
                <div className="hide-short-land line-clamp-1 font-body text-[12px] font-semibold text-[#F0F7FF]/90">
                  {GameLocale.isEnglish ? storyCollectible.factEn : storyCollectible.factCz}
                </div>
              </div>
            </div>
          )}

          {bossRushNewRewards.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[#FFD600]/65 bg-[#2A1F0A]/80 px-2.5 py-1.5">
              <Award className="h-4 w-4 text-[#FFE875]" />
              {bossRushNewRewards.map((id) => {
                const tier = findBossRushRewardTier(id);
                return (
                  <span key={id} className="font-body text-[13px] font-bold" style={{ color: tier.badgeColorHex }}>
                    {GameLocale.isEnglish ? tier.badgeEn : tier.badgeCz}
                  </span>
                );
              })}
            </div>
          )}

          {/* Primary action + secondary actions (>=56px tap targets) */}
          <div className="grid grid-cols-2 gap-2">
            {isWin && nextLevelId && !snapshot.bossRushMode ? (
              <button
                type="button"
                autoFocus
                onClick={() => onNextLevel(nextLevelId)}
                className="col-span-2 flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/22 font-body text-[18px] font-extrabold text-[#7DFF9C] hover:bg-[#39E75F]/32"
              >
                <Play className="h-5 w-5 fill-current" />
                {s.navNextWorld}
              </button>
            ) : (
              <button
                type="button"
                autoFocus
                onClick={onRetry}
                className="col-span-2 flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#00E5FF] bg-[#00E5FF]/22 font-body text-[18px] font-extrabold text-[#5CEEFF] hover:bg-[#00E5FF]/32"
              >
                <RotateCcw className="h-5 w-5" />
                {isWin ? s.navPlayAgain : s.navRetry}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="flex min-h-[56px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#FFD600]/65 bg-[#16263A] font-body text-[16px] font-bold text-[#FFE875] hover:bg-[#FFD600]/15"
            >
              <Trophy className="h-5 w-5 shrink-0" />
              <span className="truncate">{GameLocale.tr('Žebříček', 'Ranks')}</span>
            </button>
            <button
              type="button"
              onClick={onBackToMap}
              className="flex min-h-[56px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] font-body text-[16px] font-bold text-[#D8ECFF] hover:border-[#00E5FF]"
            >
              <Map className="h-5 w-5 shrink-0" />
              <span className="truncate">{GameLocale.tr('Mapa', 'Map')}</span>
            </button>
          </div>

          {runInbox.length > 0 && (
            <div className="hide-short-land max-h-32 overflow-hidden">
              <RunInboxList items={runInbox} maxItems={2} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
