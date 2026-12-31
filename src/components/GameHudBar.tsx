import React from 'react';
import { Clock, Coins, Flag, Heart, Pause, Shield, Volume2, VolumeX } from 'lucide-react';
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
  const elapsedMs = Math.max(0, Math.round(snapshot.elapsedSeconds * 1000));
  const comboMultiplier =
    snapshot.comboCount >= 2
      ? (1 + Math.min(2, (snapshot.comboCount - 1) * 0.25)).toFixed(2).replace(/\.00$/, '').replace(/0$/, '')
      : '1';

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-1.5"
      style={{
        paddingTop: 'max(0.45rem, env(safe-area-inset-top))',
        paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
      }}
    >
      {/* Top Bar — bold, readable on both Samsung landscape and large PC screens */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left: HP + Coins + Goal / Boss */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#0B1726]/88 px-3 py-1.5 shadow-md backdrop-blur-sm">
            {Array.from({ length: snapshot.player.maxHp }, (_, idx) => (
              <Heart
                key={idx}
                className={`h-[clamp(1.1rem,2.9vh,1.45rem)] w-[clamp(1.1rem,2.9vh,1.45rem)] ${
                  idx < snapshot.player.hp
                    ? 'fill-[#FF3D57] text-[#FF3D57] drop-shadow-[0_0_6px_rgba(255,61,87,0.55)]'
                    : 'fill-transparent text-[#466184]'
                }`}
              />
            ))}
            {snapshot.player.domeShieldCharges > 0 && (
              <span
                className="ml-1 inline-flex items-center gap-1 rounded-md border border-[#00E5FF]/70 bg-[#00E5FF]/20 px-1.5 py-0.5 font-body font-bold text-[#9BF3FF] tabular-nums"
                style={{ fontSize: 'clamp(0.78rem, 1.8vh, 0.95rem)' }}
              >
                <Shield className="h-3.5 w-3.5" />
                {snapshot.player.domeShieldCharges}
              </span>
            )}
          </div>

          <div
            className="flex items-center gap-1.5 rounded-xl border-2 border-[#FFD600]/65 bg-[#1B170B]/88 px-3 py-1.5 font-body font-bold text-[#FFE875] shadow-md backdrop-blur-sm tabular-nums"
            style={{ fontSize: 'clamp(0.82rem, 2vh, 1.08rem)' }}
            title={GameLocale.tr('Sebrané mince / relikvie', 'Collected coins / relics')}
          >
            <Coins className="h-[clamp(1rem,2.4vh,1.25rem)] w-[clamp(1rem,2.4vh,1.25rem)] text-[#FFD600]" />
            <span>
              {snapshot.collectedItemsCount}/{snapshot.totalCollectiblesCount}
            </span>
          </div>

          {hasBoss ? (
            <div className="flex min-w-[clamp(9.5rem,24vw,17rem)] flex-col rounded-xl border-2 border-[#FF3D57]/80 bg-[#1B0D14]/90 px-3 py-1.5 shadow-md backdrop-blur-sm">
              <div
                className="flex items-center justify-between gap-2 font-body font-bold text-[#FFD600] tabular-nums"
                style={{ fontSize: 'clamp(0.75rem, 1.8vh, 0.98rem)' }}
              >
                <span className="truncate">{snapshot.activeBossName}</span>
                <span className="shrink-0 text-[#FF8A9B]">
                  {snapshot.activeBossHp}/{snapshot.activeBossMaxHp}
                </span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#24344B]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF3D57] to-[#FFB703] transition-all duration-150"
                  style={{ width: `${Math.round(bossRatio * 100)}%` }}
                />
              </div>
              {snapshot.activeBossShieldActive && (
                <span
                  className="mt-0.5 truncate font-body font-semibold text-[#7CE4FF]"
                  style={{ fontSize: 'clamp(0.7rem, 1.5vh, 0.85rem)' }}
                >
                  {snapshot.activeBossStrategyHint}
                </span>
              )}
            </div>
          ) : (
            <div
              className={`flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 font-body font-bold shadow-md backdrop-blur-sm whitespace-nowrap tabular-nums ${
                snapshot.portalUnlocked
                  ? 'border-[#39E75F] bg-[#0B2A1A]/92 text-[#7DFF9C]'
                  : 'border-[#35547A] bg-[#0B1726]/88 text-[#FFE875]'
              }`}
              style={{ fontSize: 'clamp(0.8rem, 2vh, 1.05rem)' }}
            >
              <span>
                {snapshot.portalUnlocked
                  ? s.hudPortalReady
                  : `${s.hudGlobers}: ${snapshot.convertedCount}/${snapshot.totalEnemiesCount}`}
              </span>
            </div>
          )}

          {snapshot.checkpointReached && !hasBoss && (
            <div
              className="hidden items-center gap-1 rounded-xl border border-[#39E75F]/70 bg-[#0B2A1A]/88 px-2.5 py-1 font-body font-bold text-[#7DFF9C] sm:flex"
              style={{ fontSize: 'clamp(0.72rem, 1.6vh, 0.88rem)' }}
            >
              <Flag className="h-3.5 w-3.5" />
              CP
            </div>
          )}
        </div>

        {/* Center: Combo Multiplier / Boss Rush */}
        <div className="flex items-center gap-2">
          {snapshot.bossRushMode && (
            <div
              className="rounded-xl border-2 border-[#FFD600]/80 bg-[#2A1F0A]/90 px-3 py-1.5 font-body font-bold text-[#FFE875] tabular-nums"
              style={{ fontSize: 'clamp(0.78rem, 1.9vh, 1rem)' }}
            >
              {s.hudBossRushStage} {snapshot.bossRushCurrentStage}/{snapshot.bossRushTotalStages} ·{' '}
              {formatTimeMillis(snapshot.bossRushTotalElapsedMillis)}
            </div>
          )}
          {snapshot.comboCount >= 2 && (
            <div className="flex flex-col rounded-xl border-2 border-[#FF4D9A] bg-[#310E25]/92 px-3 py-1 shadow-[0_0_16px_rgba(255,42,133,0.3)]">
              <span
                className="font-arcade text-[#FFE875] whitespace-nowrap"
                style={{ fontSize: 'clamp(0.74rem, 1.9vh, 0.96rem)' }}
              >
                {s.hudCombo} ×{comboMultiplier}
              </span>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1C2C42]">
                <div
                  className="h-full bg-[#FF4D9A]"
                  style={{ width: `${Math.round(snapshot.comboRemainingFraction * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Right: Timer + Score + Mute + Pause */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div
            className="hidden items-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#0B1726]/88 px-3 py-1.5 font-body font-bold text-[#C8E4FF] shadow-md backdrop-blur-sm tabular-nums md:flex"
            style={{ fontSize: 'clamp(0.8rem, 1.9vh, 1.02rem)' }}
          >
            <Clock className="h-[clamp(0.95rem,2.2vh,1.18rem)] w-[clamp(0.95rem,2.2vh,1.18rem)] text-[#00E5FF]" />
            {formatTimeMillis(elapsedMs)}
          </div>

          <div
            className="rounded-xl border-2 border-[#00E5FF]/65 bg-[#0B1726]/90 px-3 py-1.5 font-arcade text-[#5CEEFF] shadow-md backdrop-blur-sm tabular-nums"
            style={{ fontSize: 'clamp(0.82rem, 2.2vh, 1.12rem)' }}
          >
            {snapshot.score.toLocaleString(GameLocale.isEnglish ? 'en-US' : 'cs-CZ')}
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className="flex h-[clamp(2.45rem,6vh,2.9rem)] w-[clamp(2.45rem,6vh,2.9rem)] cursor-pointer items-center justify-center rounded-xl border-2 border-[#35547A] bg-[#0B1726]/90 text-[#D8ECFF] transition hover:border-[#00E5FF] hover:text-white"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="h-5 w-5 text-[#FF3D57]" /> : <Volume2 className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            className="flex h-[clamp(2.45rem,6vh,2.9rem)] w-[clamp(2.45rem,6vh,2.9rem)] cursor-pointer items-center justify-center rounded-xl border-2 border-[#00E5FF]/70 bg-[#0B1726]/90 text-[#5CEEFF] transition hover:bg-[#00E5FF]/20"
            aria-label={s.hudPause}
          >
            <Pause className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Active ability chips */}
      {snapshot.activeAbilities.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {snapshot.activeAbilities.map((ab) => {
            const color = abilityColorHex(ab.type);
            const pct = Math.max(0, Math.min(1, ab.remainingSeconds / Math.max(0.1, ab.totalSeconds)));
            return (
              <div
                key={ab.type}
                className="flex items-center gap-1.5 rounded-lg border-2 bg-[#0B1726]/90 px-2.5 py-1 font-body font-bold"
                style={{
                  borderColor: color,
                  color,
                  fontSize: 'clamp(0.75rem, 1.65vh, 0.92rem)',
                }}
              >
                <span>{abilityShortLabel(ab.type)}</span>
                <span className="text-[#F4F8FF] tabular-nums">{Math.ceil(ab.remainingSeconds)}s</span>
                <span className="h-1.5 w-8 overflow-hidden rounded-full bg-[#1C2C42]">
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

      {/* High-readability banners & toasts */}
      {(liveToast || (snapshot.activeBannerTitle && snapshot.bannerRemainingSeconds > 0)) && (
        <div className="mx-auto mt-1 max-w-[min(92vw,42rem)]">
          {liveToast ? (
            <div
              className="rounded-xl border-2 bg-[#0B1726]/94 px-4 py-2 text-center shadow-xl"
              style={{ borderColor: liveToast.accent }}
            >
              <div
                className="font-arcade"
                style={{ color: liveToast.accent, fontSize: 'clamp(0.82rem, 1.9vh, 1.05rem)' }}
              >
                {liveToast.title}
              </div>
              <div
                className="mt-0.5 font-body font-semibold text-[#F4F8FF]"
                style={{ fontSize: 'clamp(0.86rem, 1.9vh, 1.06rem)' }}
              >
                {liveToast.body}
              </div>
            </div>
          ) : (
            <div
              className="rounded-xl border-2 bg-[#0B1726]/90 px-4 py-2 text-center shadow-lg backdrop-blur-sm"
              style={{ borderColor: argbToHex(snapshot.activeBannerAccentHex) }}
            >
              <div
                className="font-arcade"
                style={{
                  color: argbToHex(snapshot.activeBannerAccentHex),
                  fontSize: 'clamp(0.8rem, 1.85vh, 1.02rem)',
                }}
              >
                {snapshot.activeBannerTitle}
              </div>
              {snapshot.activeBannerBody && (
                <div
                  className="mt-0.5 font-body font-medium leading-snug text-[#E6F2FF]"
                  style={{ fontSize: 'clamp(0.84rem, 1.85vh, 1.04rem)' }}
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
