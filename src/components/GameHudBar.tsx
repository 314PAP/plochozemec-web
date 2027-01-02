import React from 'react';
import { Clock, Coins, Crosshair, DoorOpen, Flag, Heart, Pause, Shield, Volume2, VolumeX } from 'lucide-react';
import {
  abilityColorHex,
  abilityShortLabel,
  formatTimeMillis,
  GameLocale,
  strings,
} from '../i18n/locale';
import { formatComboMultiplierLabel } from '../game/engine/gameplayPolishHelpers';
import { GameplayMessagesMode, GameSnapshot } from '../types/game';
import type { SubtitleQueueItem } from '../screens/useSubtitleQueue';
import { BossWarningPill, CornerIconBadge, CornerUnlockIcon } from './RunInboxPanel';
import { SubtitleQueueOverlay } from './SubtitleQueueOverlay';

export interface GameHudBarProps {
  snapshot: GameSnapshot;
  muted: boolean;
  messagesMode: GameplayMessagesMode;
  cornerBadge: CornerIconBadge | null;
  bossWarningText: string | null;
  onToggleMute: () => void;
  onTogglePause: () => void;
  subtitleItem: SubtitleQueueItem | null;
  subtitleVisible: boolean;
  subtitleQueuedCount: number;
  subtitleActiveKey: number;
  bossDisplayName?: string | null;
  onDismissSubtitle: () => void;
}

export const GameHudBar: React.FC<GameHudBarProps> = ({
  snapshot,
  muted,
  messagesMode,
  cornerBadge,
  bossWarningText,
  onToggleMute,
  onTogglePause,
  subtitleItem,
  subtitleVisible,
  subtitleQueuedCount,
  subtitleActiveKey,
  bossDisplayName,
  onDismissSubtitle,
}) => {
  const s = strings();
  const hasBoss = snapshot.activeBossHp !== null && snapshot.activeBossMaxHp !== null;
  const bossRatio =
    hasBoss && snapshot.activeBossMaxHp! > 0
      ? Math.max(0, Math.min(1, snapshot.activeBossHp! / snapshot.activeBossMaxHp!))
      : 0;
  const elapsedMs = Math.max(0, Math.round(snapshot.elapsedSeconds * 1000));
  const totalSec = Math.floor(elapsedMs / 1000);
  const compactTimer = `${Math.floor(totalSec / 60)}:${String(totalSec % 60).padStart(2, '0')}`;
  const comboMultiplier = formatComboMultiplierLabel(snapshot.comboCount);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col"
      style={{
        paddingTop: 'max(0.2rem, env(safe-area-inset-top))',
        paddingLeft: 'max(0.45rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.45rem, env(safe-area-inset-right))',
      }}
    >
      {/* Single crisp compact bar: 36px phone landscape / 40px desktop / 24px ultra-short */}
      <div className="hud-bar-inner flex h-9 flex-nowrap items-center justify-between gap-1.5 md:h-10">
        {/* Left: HP + Coins + Objective */}
        <div className="flex shrink-0 items-center gap-1.5">
          <div className="hud-pill hud-pill-compact flex h-8 items-center gap-1 rounded-full px-2 md:h-9 md:gap-1.5 md:px-2.5">
            {Array.from({ length: snapshot.player.maxHp }, (_, idx) => (
              <Heart
                key={idx}
                className={`h-4 w-4 md:h-[18px] md:w-[18px] ${
                  idx < snapshot.player.hp
                    ? 'fill-[var(--hud-red)] text-[var(--hud-red)]'
                    : 'fill-transparent opacity-40'
                }`}
              />
            ))}
            {snapshot.player.domeShieldCharges > 0 && (
              <span className="ml-0.5 inline-flex items-center gap-0.5 font-body text-xs font-extrabold text-[var(--hud-accent)] tabular-nums md:text-[13px]">
                <Shield className="h-3.5 w-3.5" />
                {snapshot.player.domeShieldCharges}
              </span>
            )}
          </div>

          <div
            className="hud-pill-gold hud-pill-compact flex h-8 items-center gap-1.5 rounded-full px-2 font-body text-xs font-extrabold tabular-nums md:h-9 md:px-2.5 md:text-[13.5px]"
            title={GameLocale.tr('Mince / relikvie', 'Coins / relics')}
          >
            <Coins className="h-4 w-4 shrink-0 md:h-[18px] md:w-[18px]" />
            <span>
              {snapshot.collectedItemsCount}/{snapshot.totalCollectiblesCount}
            </span>
          </div>

          {!hasBoss && (
            <div
              className={`hud-pill-compact flex h-8 items-center gap-1.5 rounded-full px-2 font-body text-xs font-extrabold whitespace-nowrap tabular-nums md:h-9 md:px-2.5 md:text-[13.5px] ${
                snapshot.portalUnlocked ? 'hud-pill-green' : 'hud-pill'
              }`}
            >
              {snapshot.portalUnlocked ? (
                <>
                  <DoorOpen className="h-4 w-4 shrink-0 md:h-[18px] md:w-[18px]" />
                  <span className="hidden sm:inline">{GameLocale.tr('PORTÁL', 'PORTAL')}</span>
                </>
              ) : (
                <>
                  <Crosshair className="h-4 w-4 shrink-0 md:h-[18px] md:w-[18px]" />
                  <span>
                    {snapshot.convertedCount}/{snapshot.totalEnemiesCount}
                  </span>
                </>
              )}
            </div>
          )}

          {snapshot.checkpointReached && !hasBoss && (
            <div className="hud-pill-green hud-pill-compact hidden h-8 w-8 items-center justify-center rounded-full sm:flex md:h-9 md:w-9" title="Checkpoint">
              <Flag className="h-4 w-4" />
            </div>
          )}
        </div>

        {/* Center: Thin Boss health bar OR Rush timer OR Combo chip */}
        <div className="flex min-w-0 flex-1 items-center justify-center gap-1 px-0.5">
          {hasBoss && (
            <div className="hud-pill-boss hud-pill-compact flex w-full max-w-[13.5rem] flex-col justify-center rounded-full px-2.5 py-0.5 sm:max-w-[16rem] md:max-w-[19rem]">
              <div className="flex items-center justify-between gap-1.5 font-body text-[10px] font-extrabold leading-none tabular-nums md:text-[11px]">
                <span className="truncate">{bossDisplayName || snapshot.activeBossName}</span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[var(--hud-gold)]">
                  {snapshot.activeBossShieldActive && <Shield className="h-2.5 w-2.5 text-[var(--hud-accent)]" />}
                  {snapshot.activeBossHp}/{snapshot.activeBossMaxHp}
                </span>
              </div>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-black/45">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{
                    width: `${Math.round(bossRatio * 100)}%`,
                    background: 'linear-gradient(90deg, var(--hud-red), var(--hud-gold))',
                  }}
                />
              </div>
            </div>
          )}

          {!hasBoss && snapshot.bossRushMode && (
            <div className="hud-pill-gold hud-pill-compact flex h-7 items-center gap-1 rounded-full px-2 font-body text-[11px] font-extrabold whitespace-nowrap tabular-nums md:h-8 md:text-xs">
              <span>
                {snapshot.bossRushCurrentStage}/{snapshot.bossRushTotalStages}
              </span>
              <span className="opacity-65">·</span>
              <span>{formatTimeMillis(snapshot.bossRushTotalElapsedMillis)}</span>
            </div>
          )}

          {snapshot.comboCount >= 2 && (
            <div
              data-testid="hud-combo-pill"
              className="hud-pill-boss hud-combo-pill flex h-7 shrink-0 flex-col justify-center rounded-full px-2 md:h-8"
              title={GameLocale.tr('Kombo', 'Combo')}
            >
              <span className="font-arcade text-[10px] leading-none text-[var(--hud-gold)] whitespace-nowrap md:text-[11px]">
                ×{comboMultiplier}
              </span>
              <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-black/40">
                <div
                  className="h-full bg-[var(--hud-red)]"
                  style={{ width: `${Math.round(snapshot.comboRemainingFraction * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Right: Clear timer + Crisp Score + Mute + Prominent Pause */}
        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
          <div className="hud-pill hud-pill-compact hidden h-8 items-center gap-1.5 rounded-full px-2.5 font-body text-xs font-extrabold tabular-nums sm:flex md:h-9 md:text-[13.5px]">
            <Clock className="h-3.5 w-3.5 text-[var(--hud-accent)] md:h-4 md:w-4" />
            <span>{compactTimer}</span>
          </div>

          <div className="hud-pill-accent hud-pill-compact flex h-8 items-center rounded-full px-2.5 font-body text-[13px] font-extrabold tabular-nums md:h-9 md:px-3 md:text-[15px]">
            {snapshot.score.toLocaleString(GameLocale.isEnglish ? 'en-US' : 'cs-CZ')}
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className="hud-icon-btn hud-icon-btn-compact flex h-8 w-8 cursor-pointer items-center justify-center rounded-full md:h-9 md:w-9"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="h-4 w-4 text-[var(--hud-red)] md:h-[18px] md:w-[18px]" /> : <Volume2 className="h-4 w-4 md:h-[18px] md:w-[18px]" />}
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            className="hud-icon-btn hud-pause-btn hud-icon-btn-compact flex h-8 w-8 cursor-pointer items-center justify-center rounded-full md:h-9 md:w-9"
            aria-label={s.hudPause}
          >
            <Pause className="h-4 w-4 md:h-[18px] md:w-[18px]" strokeWidth={2.4} />
          </button>
        </div>
      </div>

      {/* Tiny active ability micro-chips tucked at top-left edge */}
      {snapshot.activeAbilities.length > 0 && (
        <div className="mt-0.5 flex flex-wrap items-center gap-1">
          {snapshot.activeAbilities.map((ab) => {
            const color = abilityColorHex(ab.type);
            const pct = Math.max(0, Math.min(1, ab.remainingSeconds / Math.max(0.1, ab.totalSeconds)));
            return (
              <div
                key={ab.type}
                className="hud-pill flex h-5 items-center gap-1 rounded-full px-1.5 font-body text-[10px] font-extrabold leading-none"
                style={{ borderColor: `${color}AA`, color }}
              >
                <span>{abilityShortLabel(ab.type)}</span>
                <span className="tabular-nums opacity-95">{Math.ceil(ab.remainingSeconds)}s</span>
                <span className="h-1 w-5 overflow-hidden rounded-full bg-black/45">
                  <span className="block h-full" style={{ width: `${Math.round(pct * 100)}%`, backgroundColor: color }} />
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Essential brief boss warning pill */}
      <BossWarningPill
        visible={Boolean(bossWarningText) || snapshot.scoreBossWarningActive}
        text={bossWarningText ?? GameLocale.tr('POZOR: BOSS ARÉNA!', 'WARNING: BOSS ARENA!')}
      />

      {/* Minimal strip only when player chooses 'Malé' mode; hidden in 'menu' / 'off' */}
      {messagesMode === 'minimal' && (
        <SubtitleQueueOverlay
          compact
          item={subtitleItem}
          visible={subtitleVisible}
          queuedCount={subtitleQueuedCount}
          activeKey={subtitleActiveKey}
          onDismiss={onDismissSubtitle}
        />
      )}

      {/* Subtle top-right corner icon badge for unlocked achievements/skins */}
      <CornerUnlockIcon badge={messagesMode === 'off' ? null : cornerBadge} />
    </div>
  );
};
