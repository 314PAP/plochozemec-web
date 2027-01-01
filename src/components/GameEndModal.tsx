import React from 'react';
import { Award, CheckCircle2, Map, Music, Play, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import { StoryCollectibleSpec } from '../data/storyArcData';
import { findBossRushRewardTier, formatTimeMillis, GameLocale, strings } from '../i18n/locale';
import { GameSnapshot } from '../types/game';
import { ArcadeStarsRow, DailyFactTickerCard } from './ArcadeUiComponents';
import { ControlsStrip } from './ControlsStrip';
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
            <input type="range" min={0} max={1} step={0.05} value={musicVolume} onChange={(e) => onChangeVolumes(Number(e.target.value), sfxVolume)} className="mt-1 w-full accent-[#00E5FF]" />
          </div>
          <div>
            <div className="truncate font-body font-bold text-[#D8ECFF]" style={{ fontSize: 'var(--ui-text-sm)' }}>
              {GameLocale.tr('Efekty', 'SFX')} {Math.round(sfxVolume * 100)}%
            </div>
            <input type="range" min={0} max={1} step={0.05} value={sfxVolume} onChange={(e) => onChangeVolumes(musicVolume, Number(e.target.value))} className="mt-1 w-full accent-[#FFD600]" />
          </div>
        </div>

        <div className="grid shrink-0 grid-cols-2" style={{ gap: 'var(--ui-gap-sm)' }}>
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
  onNextLevel: (levelId: string) => void;
  onRetry: () => void;
  onOpenLeaderboard: () => void;
  onBackToMap: () => void;
}

export const GameEndModal: React.FC<GameEndModalProps> = ({
  snapshot, victoryQuote, nextLevelId, runInbox, bossRushCompleted, bossRushTotalTimeMs,
  bossRushTotalScore, bossRushNewRecord, bossRushNewRewards, storyCollectible,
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

  const coinsOk = snapshot.totalCollectiblesCount === 0 || snapshot.collectedItemsCount >= Math.ceil(snapshot.totalCollectiblesCount * 0.65);
  const fullHpOk = snapshot.player.hp >= 3;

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

        <div className="grid shrink-0 grid-cols-3" style={{ gap: 'var(--ui-gap-sm)' }}>
          <div className="rounded-xl border border-[#35547A] bg-[#14253B]" style={{ padding: 'var(--ui-pad-sm)' }}>
            <div className="font-body font-bold text-[#A8E6FF]" style={{ fontSize: 'var(--ui-text-xs)' }}>{s.endScoreLabel}</div>
            <div className="font-arcade text-[#FFE875] tabular-nums" style={{ fontSize: 'var(--ui-text-md)' }}>
              {displayScore.toLocaleString(GameLocale.isEnglish ? 'en-US' : 'cs-CZ')}
            </div>
          </div>
          <div className="rounded-xl border border-[#35547A] bg-[#14253B]" style={{ padding: 'var(--ui-pad-sm)' }}>
            <div className="font-body font-bold text-[#A8E6FF]" style={{ fontSize: 'var(--ui-text-xs)' }}>{s.endTimeLabel}</div>
            <div className="font-arcade text-[#5CEEFF] tabular-nums" style={{ fontSize: 'var(--ui-text-md)' }}>
              {formatTimeMillis(displayTime)}
            </div>
          </div>
          <div className="rounded-xl border border-[#35547A] bg-[#14253B]" style={{ padding: 'var(--ui-pad-sm)' }}>
            <div className="font-body font-bold text-[#A8E6FF]" style={{ fontSize: 'var(--ui-text-xs)' }}>{s.endStarsLabel}</div>
            <div className="mt-0.5 flex justify-center">
              <ArcadeStarsRow stars={isWin ? Math.max(1, snapshot.starsEarned) : 0} sizeClass="fluid-icon-sm" />
            </div>
          </div>
        </div>

        {isWin && !snapshot.bossRushMode && (
          <div className="fluid-decor-opt flex shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-1 font-body font-bold" style={{ fontSize: 'var(--ui-text-sm)' }}>
            <span className="inline-flex items-center gap-1 text-[#7DFF9C]"><CheckCircle2 className="fluid-icon-sm" />{GameLocale.tr('Cíl splněn', 'Clear')}</span>
            <span className={`inline-flex items-center gap-1 ${coinsOk ? 'text-[#FFE875]' : 'text-[#89A2C2]'}`}><CheckCircle2 className="fluid-icon-sm" />{snapshot.collectedItemsCount}/{snapshot.totalCollectiblesCount}</span>
            <span className={`inline-flex items-center gap-1 ${fullHpOk ? 'text-[#7DFF9C]' : 'text-[#89A2C2]'}`}><CheckCircle2 className="fluid-icon-sm" />HP {snapshot.player.hp}/{snapshot.player.maxHp}</span>
          </div>
        )}

        {isWin && storyCollectible && !snapshot.bossRushMode && (
          <div className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#FFD600]/65 bg-[#2A1F0A]/75 text-left" style={{ padding: 'var(--ui-pad-sm) var(--ui-pad)' }}>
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

        <div className="grid shrink-0 grid-cols-2" style={{ gap: 'var(--ui-gap-sm)' }}>
          {isWin && nextLevelId && !snapshot.bossRushMode ? (
            <button type="button" autoFocus onClick={() => onNextLevel(nextLevelId)} className="fluid-btn-lg col-span-2 flex cursor-pointer items-center justify-center border-2 border-[#39E75F] bg-[#39E75F]/22 font-body font-extrabold text-[#7DFF9C] hover:bg-[#39E75F]/32">
              <Play className="fluid-icon fill-current" />
              <span>{s.navNextWorld}</span>
            </button>
          ) : (
            <button type="button" autoFocus onClick={onRetry} className="fluid-btn-lg col-span-2 flex cursor-pointer items-center justify-center border-2 border-[#00E5FF] bg-[#00E5FF]/22 font-body font-extrabold text-[#5CEEFF] hover:bg-[#00E5FF]/32">
              <RotateCcw className="fluid-icon" />
              <span>{isWin ? s.navPlayAgain : s.navRetry}</span>
            </button>
          )}
          <button type="button" onClick={onOpenLeaderboard} className="fluid-btn flex cursor-pointer items-center justify-center border-2 border-[#FFD600]/65 bg-[#16263A] font-body font-bold text-[#FFE875] hover:bg-[#FFD600]/15">
            <Trophy className="fluid-icon-sm" />
            <span className="truncate">{GameLocale.tr('Žebříček', 'Ranks')}</span>
          </button>
          <button type="button" onClick={onBackToMap} className="fluid-btn flex cursor-pointer items-center justify-center border-2 border-[#35547A] bg-[#16263A] font-body font-bold text-[#D8ECFF] hover:border-[#00E5FF]">
            <Map className="fluid-icon-sm" />
            <span className="truncate">{GameLocale.tr('Mapa', 'Map')}</span>
          </button>
        </div>

        {runInbox.length > 0 && (
          <div className="fluid-decor-opt shrink-0 overflow-hidden">
            <RunInboxList items={runInbox} maxItems={2} />
          </div>
        )}
      </div>
    </div>
  );
};
