import React from 'react';
import { Map, Music, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { StoryCollectibleSpec } from '../data/storyArcData';
import { GameLocale, strings } from '../i18n/locale';
import { GameSnapshot } from '../types/game';
import { DailyFactTickerCard } from './ArcadeUiComponents';
import { ControlsStrip } from './ControlsStrip';
import {
  GameEndActionsRow,
  GameEndRelicAndRewards,
  GameEndStatsGrid,
  LevelBestSnapshot,
} from './GameEndStatsGrid';
import { RunInboxItem, RunInboxList } from './RunInboxPanel';
import { VictoryConfettiOverlay } from './VictoryConfettiOverlay';

export interface PauseModalProps {
  musicVolume: number;
  sfxVolume: number;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  trackTitle?: string;
  runInbox: RunInboxItem[];
  onChangeVolumes: (musicVol: number, sfxVol: number) => void;
  onToggleAudioEnabled: (musicEnabled: boolean, sfxEnabled: boolean) => void;
  onResume: () => void;
  onRestart: () => void;
  onBackToMap: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  musicVolume, sfxVolume, musicEnabled, sfxEnabled, trackTitle, runInbox,
  onChangeVolumes, onToggleAudioEnabled, onResume, onRestart, onBackToMap,
}) => {
  const s = strings();
  const isMuted = !musicEnabled && !sfxEnabled;
  const isEn = GameLocale.isEnglish;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060B13]/82 p-2 backdrop-blur-sm">
      <div className="glass-panel fluid-modal-card screen-enter border-2 border-[#00E5FF] text-center shadow-xl">
        <div className="flex shrink-0 items-center justify-between gap-2">
          <div className="min-w-0 text-left">
            <h2 className="truncate font-arcade text-[#5CEEFF]" style={{ fontSize: 'var(--ui-text-lg)' }}>
              {s.hudPauseTitle}
            </h2>
            {trackTitle && (
              <div className="mt-0.5 flex items-center gap-1 truncate font-body font-semibold text-[#A8E6FF]/90" style={{ fontSize: 'var(--ui-text-xs)' }}>
                <Music className="h-3 w-3 shrink-0 text-[#00E5FF]" />
                <span className="truncate">{trackTitle}</span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => onToggleAudioEnabled(!isMuted, !isMuted)}
            className="fluid-btn-sm flex shrink-0 cursor-pointer items-center border-2 border-[#35547A] bg-[#0D1B2A] font-body font-bold text-[#D8ECFF] hover:border-[#00E5FF]"
          >
            {isMuted ? <VolumeX className="fluid-icon-sm text-[#FF3D57]" /> : <Volume2 className="fluid-icon-sm text-[#39E75F]" />}
            <span>{isMuted ? GameLocale.tr('Ztlumeno', 'Muted') : GameLocale.tr('Zvuk zap.', 'Sound')}</span>
          </button>
        </div>

        <div className="grid shrink-0 grid-cols-2 rounded-xl border border-[#2B4466] bg-[#122235]/90 text-left" style={{ gap: 'var(--ui-gap-sm)', padding: 'var(--ui-pad-sm) var(--ui-pad)' }}>
          <div>
            <div className="flex items-center gap-1 font-body font-bold text-[#FFE875]" style={{ fontSize: 'var(--ui-text-sm)' }}>
              <Music className="fluid-icon-sm text-[#00E5FF]" />
              <span className="truncate">{GameLocale.tr('Hudba', 'Music')} {Math.round(musicVolume * 100)}%</span>
            </div>
            <input type="range" min={0} max={1} step={0.05} value={musicVolume} onChange={(e) => onChangeVolumes(Number(e.target.value), sfxVolume)} className="settings-slider-input mt-1 w-full accent-[#00E5FF]" />
          </div>
          <div>
            <div className="truncate font-body font-bold text-[#D8ECFF]" style={{ fontSize: 'var(--ui-text-sm)' }}>
              {GameLocale.tr('Efekty', 'SFX')} {Math.round(sfxVolume * 100)}%
            </div>
            <input type="range" min={0} max={1} step={0.05} value={sfxVolume} onChange={(e) => onChangeVolumes(musicVolume, Number(e.target.value))} className="settings-slider-input mt-1 w-full accent-[#FFD600]" />
          </div>
        </div>

        <div className="pause-actions-grid grid shrink-0 grid-cols-2" style={{ gap: 'var(--ui-gap-sm)' }}>
          <button
            type="button"
            autoFocus
            onClick={onResume}
            className="fluid-btn-lg col-span-2 flex cursor-pointer items-center justify-center border-2 border-[#39E75F] bg-[#39E75F]/22 font-body font-extrabold text-[#7DFF9C] hover:bg-[#39E75F]/32"
          >
            <Play className="fluid-icon fill-current" />
            <span>{s.hudResume}</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="fluid-btn flex cursor-pointer items-center justify-center border-2 border-[#FFD600]/75 bg-[#FFD600]/16 font-body font-bold text-[#FFE875] hover:bg-[#FFD600]/26"
          >
            <RotateCcw className="fluid-icon-sm" />
            <span className="truncate">{isEn ? 'Restart' : 'Znovu'}</span>
          </button>
          <button
            type="button"
            onClick={onBackToMap}
            className="fluid-btn flex cursor-pointer items-center justify-center border-2 border-[#35547A] bg-[#16263A] font-body font-bold text-[#D8ECFF] hover:border-[#00E5FF]"
          >
            <Map className="fluid-icon-sm" />
            <span className="truncate">{isEn ? 'Map' : 'Mapa'}</span>
          </button>
        </div>

        <div className="fluid-sub-opt shrink-0">
          <ControlsStrip isEnglish={isEn} variant="menu" />
        </div>

        {runInbox.length > 0 && (
          <div className="fluid-decor-opt shrink-0 overflow-hidden">
            <RunInboxList items={runInbox} maxItems={2} />
          </div>
        )}
        <div className="fluid-decor-opt shrink-0">
          <DailyFactTickerCard isEnglish={isEn} />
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
  prevBestRecord?: LevelBestSnapshot | null;
  onNextLevel: (levelId: string) => void;
  onRetry: () => void;
  onOpenLeaderboard: () => void;
  onBackToMap: () => void;
}

export const GameEndModal: React.FC<GameEndModalProps> = ({
  snapshot, victoryQuote, nextLevelId, runInbox, bossRushCompleted, bossRushTotalTimeMs,
  bossRushTotalScore, bossRushNewRecord, bossRushNewRewards, storyCollectible, prevBestRecord = null,
  onNextLevel, onRetry, onOpenLeaderboard, onBackToMap,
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

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060B13]/82 p-2 backdrop-blur-sm">
      {isWin && <VictoryConfettiOverlay />}
      <div className="glass-panel fluid-modal-card screen-enter relative z-30 border-2 text-center shadow-2xl" style={{ borderColor: accent }}>
        <div className="flex shrink-0 flex-wrap items-center justify-center gap-2">
          <h2 className="font-arcade" style={{ color: accent, fontSize: 'var(--ui-text-lg)' }}>
            {title}
          </h2>
          {bossRushNewRecord && (
            <span className="rounded-lg border border-[#FFD600] bg-[#FFD600]/20 px-2 py-0.5 font-body font-bold text-[#FFE875]" style={{ fontSize: 'var(--ui-text-xs)' }}>
              {s.endNewRecordBadge}
            </span>
          )}
        </div>

        {quote && (
          <p className="fluid-sub-opt line-clamp-2 shrink-0 font-body font-semibold leading-snug text-[#F5FAFF]" style={{ fontSize: 'var(--ui-text-base)' }}>
            „{quote}“
          </p>
        )}

        <GameEndStatsGrid
          snapshot={snapshot}
          isWin={isWin}
          displayScore={displayScore}
          displayTimeMs={displayTime}
          starsEarned={snapshot.starsEarned}
          prevBest={prevBestRecord}
          scoreLabel={s.endScoreLabel}
          timeLabel={s.endTimeLabel}
          starsLabel={s.endStarsLabel}
        />

        <GameEndRelicAndRewards
          isWin={isWin}
          bossRushMode={snapshot.bossRushMode}
          storyCollectible={storyCollectible}
          bossRushNewRewards={bossRushNewRewards}
        />

        <GameEndActionsRow
          isWin={isWin}
          bossRushMode={snapshot.bossRushMode}
          nextLevelId={nextLevelId}
          nextLabel={s.navNextWorld}
          retryLabel={s.navRetry}
          playAgainLabel={s.navPlayAgain}
          onNextLevel={onNextLevel}
          onRetry={onRetry}
          onOpenLeaderboard={onOpenLeaderboard}
          onBackToMap={onBackToMap}
        />

        {runInbox.length > 0 && (
          <div className="fluid-decor-opt shrink-0 overflow-hidden">
            <RunInboxList items={runInbox} maxItems={2} />
          </div>
        )}
      </div>
    </div>
  );
};

