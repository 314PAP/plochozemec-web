import React from 'react';
import { Heart, Pause, Shield, Volume2, VolumeX } from 'lucide-react';
import {
  abilityColorHex,
  abilityShortLabel,
  formatTimeMillis,
  GameLocale,
  strings,
} from '../i18n/locale';
import { GameSnapshot } from '../types/game';

function argbToHex(argb: number): string {
  const r = (argb >>> 16) & 0xff;
  const g = (argb >>> 8) & 0xff;
  const b = argb & 0xff;
  return `rgb(${r},${g},${b})`;
}

export interface GameHudBarProps {
  snapshot: GameSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onTogglePause: () => void;
  liveToast: { title: string; body: string; accent: string } | null;
}

export const GameHudBar: React.FC<GameHudBarProps> = ({
  snapshot,
  muted,
  onToggleMute,
  onTogglePause,
  liveToast,
}) => {
  const s = strings();
  const hasBoss = snapshot.activeBossHp !== null && snapshot.activeBossMaxHp !== null;
  const bossRatio =
    hasBoss && snapshot.activeBossMaxHp! > 0
      ? Math.max(0, Math.min(1, snapshot.activeBossHp! / snapshot.activeBossMaxHp!))
      : 0;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-1"
      style={{
        paddingTop: 'max(0.35rem, env(safe-area-inset-top))',
        paddingLeft: 'max(0.6rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.6rem, env(safe-area-inset-right))',
      }}
    >
      {/* Top Row */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        {/* Left: HP + Shield + Boss/Globers */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 rounded-xl border border-[#2B4466] bg-[#0D1B2A]/82 px-2 py-1 backdrop-blur-sm">
            {Array.from({ length: snapshot.player.maxHp }, (_, idx) => (
              <Heart
                key={idx}
                className={`h-[clamp(0.85rem,2.4vh,1.1rem)] w-[clamp(0.85rem,2.4vh,1.1rem)] ${
                  idx < snapshot.player.hp
                    ? 'fill-[#FF3D57] text-[#FF3D57]'
                    : 'fill-transparent text-[#3A4F6A]'
                }`}
              />
            ))}
            {snapshot.player.domeShieldCharges > 0 && (
              <span className="ml-1 inline-flex items-center gap-0.5 rounded-md border border-[#00E5FF]/60 bg-[#00E5FF]/15 px-1 font-arcade text-[#00E5FF]" style={{ fontSize: 'clamp(0.48rem, 1.3vh, 0.62rem)' }}>
                <Shield className="h-3 w-3" />
                {snapshot.player.domeShieldCharges}
              </span>
            )}
          </div>

          {hasBoss ? (
            <div className="flex min-w-[clamp(7.5rem,22vw,13rem)] flex-col rounded-xl border border-[#FF3D57]/75 bg-[#0D1B2A]/85 px-2.5 py-1 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-2 font-arcade text-[#FF9F1C]" style={{ fontSize: 'clamp(0.45rem, 1.2vh, 0.58rem)' }}>
                <span className="truncate text-[#FFD600]">{snapshot.activeBossName}</span>
                <span>
                  {snapshot.activeBossHp}/{snapshot.activeBossMaxHp}
                </span>
              </div>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1C2C42]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF3D57] to-[#FF9F1C] transition-all duration-150"
                  style={{ width: `${Math.round(bossRatio * 100)}%` }}
                />
              </div>
              {snapshot.activeBossShieldActive && (
                <span className="mt-0.5 truncate font-arcade text-[#4CC9F0]" style={{ fontSize: 'clamp(0.4rem, 1vh, 0.5rem)' }}>
                  {snapshot.activeBossStrategyHint}
                </span>
              )}
            </div>
          ) : (
            <div
              className={`flex items-center gap-1.5 rounded-xl border px-2 py-1 font-arcade backdrop-blur-sm ${
                snapshot.portalUnlocked
                  ? 'border-[#39E75F] bg-[#0B2A1A]/85 text-[#39E75F]'
                  : 'border-[#2B4466] bg-[#0D1B2A]/82 text-[#FFD600]'
              }`}
              style={{ fontSize: 'clamp(0.5rem, 1.35vh, 0.65rem)' }}
            >
              <span>
                {snapshot.portalUnlocked
                  ? s.hudPortalReady
                  : `${s.hudGlobers}: ${snapshot.convertedCount}/${snapshot.totalEnemiesCount}`}
              </span>
            </div>
          )}
        </div>

        {/* Center: Boss Rush pill or Combo */}
        <div className="flex items-center gap-1.5">
          {snapshot.bossRushMode && (
            <div
              className="rounded-xl border border-[#FFD600]/75 bg-[#2A1F0A]/85 px-2 py-1 font-arcade text-[#FFD600]"
              style={{ fontSize: 'clamp(0.48rem, 1.3vh, 0.64rem)' }}
            >
              {s.hudBossRushStage} {snapshot.bossRushCurrentStage}/{snapshot.bossRushTotalStages} •{' '}
              {formatTimeMillis(snapshot.bossRushTotalElapsedMillis)}
            </div>
          )}
          {snapshot.comboCount >= 2 && (
            <div className="flex flex-col rounded-xl border border-[#FF2A85]/80 bg-[#2C0E22]/85 px-2 py-0.5">
              <span
                className="font-arcade text-[#FFD600]"
                style={{ fontSize: 'clamp(0.48rem, 1.25vh, 0.62rem)' }}
              >
                {s.hudCombo} x{snapshot.comboCount}
              </span>
              <div className="h-1 w-full overflow-hidden rounded-full bg-[#1C2C42]">
                <div
                  className="h-full bg-[#FF2A85]"
                  style={{ width: `${Math.round(snapshot.comboRemainingFraction * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Right: Score + Mute + Pause */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <div
            className="rounded-xl border border-[#2B4466] bg-[#0D1B2A]/82 px-2.5 py-1 font-arcade text-[#00E5FF] backdrop-blur-sm"
            style={{ fontSize: 'clamp(0.5rem, 1.4vh, 0.68rem)' }}
          >
            {snapshot.score.toLocaleString(GameLocale.isEnglish ? 'en-US' : 'cs-CZ')}
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            className="flex cursor-pointer items-center justify-center rounded-xl border border-[#2B4466] bg-[#0D1B2A]/82 p-1.5 text-[#A8E6FF] hover:border-[#00E5FF] hover:text-white"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="h-4 w-4 text-[#FF3D57]" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onTogglePause}
            className="flex cursor-pointer items-center justify-center rounded-xl border border-[#00E5FF]/55 bg-[#0D1B2A]/82 p-1.5 text-[#00E5FF] hover:bg-[#00E5FF]/20"
            aria-label={s.hudPause}
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Active ability chips */}
      {snapshot.activeAbilities.length > 0 && (
        <div className="flex flex-wrap items-center gap-1">
          {snapshot.activeAbilities.map((ab) => {
            const color = abilityColorHex(ab.type);
            const pct = Math.max(0, Math.min(1, ab.remainingSeconds / Math.max(0.1, ab.totalSeconds)));
            return (
              <div
                key={ab.type}
                className="flex items-center gap-1 rounded-lg border bg-[#0D1B2A]/85 px-1.5 py-0.5 font-arcade"
                style={{
                  borderColor: color,
                  color,
                  fontSize: 'clamp(0.45rem, 1.1vh, 0.56rem)',
                }}
              >
                <span>{abilityShortLabel(ab.type)}</span>
                <span className="text-[#F4F8FF]">{Math.ceil(ab.remainingSeconds)}s</span>
                <span className="h-1 w-6 overflow-hidden rounded-full bg-[#1C2C42]">
                  <span
                    className="block h-full"
                    style={{ width: `${Math.round(pct * 100)}%`, backgroundColor: color }}
                  />
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Story / Unlock Banners (gentle, centered, non-blocking) */}
      {(liveToast || (snapshot.activeBannerTitle && snapshot.bannerRemainingSeconds > 0)) && (
        <div className="mx-auto mt-0.5 max-w-[min(92vw,34rem)]">
          {liveToast ? (
            <div
              className="rounded-xl border-2 bg-[#0D1B2A]/92 px-3 py-1 text-center shadow-lg"
              style={{ borderColor: liveToast.accent }}
            >
              <div
                className="font-arcade"
                style={{ color: liveToast.accent, fontSize: 'clamp(0.5rem, 1.35vh, 0.66rem)' }}
              >
                {liveToast.title}
              </div>
              <div
                className="text-[#F4F8FF]"
                style={{ fontSize: 'clamp(0.58rem, 1.35vh, 0.72rem)' }}
              >
                {liveToast.body}
              </div>
            </div>
          ) : (
            <div
              className="rounded-xl border bg-[#0D1B2A]/86 px-3 py-1 text-center backdrop-blur-sm"
              style={{ borderColor: argbToHex(snapshot.activeBannerAccentHex) }}
            >
              <div
                className="font-arcade"
                style={{
                  color: argbToHex(snapshot.activeBannerAccentHex),
                  fontSize: 'clamp(0.48rem, 1.3vh, 0.64rem)',
                }}
              >
                {snapshot.activeBannerTitle}
              </div>
              {snapshot.activeBannerBody && (
                <div
                  className="text-[#D8EBFF] leading-tight"
                  style={{ fontSize: 'clamp(0.56rem, 1.3vh, 0.7rem)' }}
                >
                  {snapshot.activeBannerBody}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
