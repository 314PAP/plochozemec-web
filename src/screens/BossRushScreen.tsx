import React from 'react';
import { ArrowLeft, Award, Flame, Play, Timer } from 'lucide-react';
import { PipapDevBadge, RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import { extractUnlockedBossIds, LocalProgressRepository } from '../data/LocalProgressRepository';
import { getLocalizedLevelTitleById } from '../game/engine/levels/levelLocalizationsEn';
import {
  BOSS_RUSH_ORDERED_IDS,
  BOSS_RUSH_REWARD_TIERS,
  formatTimeMillis,
  strings,
} from '../i18n/locale';
import { GameProgressSave } from '../types/game';

export interface BossRushScreenProps {
  save: GameProgressSave;
  repo: LocalProgressRepository;
  isEnglish: boolean;
  onStartBossRush: (unlockedIds: string[]) => void;
  onBack: () => void;
}

export const BossRushScreen: React.FC<BossRushScreenProps> = ({
  save,
  repo,
  isEnglish,
  onStartBossRush,
  onBack,
}) => {
  const s = strings();
  const unlockedBossIds = extractUnlockedBossIds(save.unlockedLevelIds);
  const canStart = unlockedBossIds.length > 0;
  const records = repo.getBossRushRecords().slice(0, 6);

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell flex h-full w-full flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#2B4466] bg-[#0D1B2A]/90 px-3 py-1.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="flex cursor-pointer items-center gap-1 rounded-xl border border-[#2B4466] bg-[#16263A] px-2.5 py-1 font-arcade text-[#A8E6FF] hover:border-[#00E5FF]"
              style={{ fontSize: 'clamp(0.5rem, 1.3vh, 0.65rem)' }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {s.navBack}
            </button>
            <h1
              className="font-arcade text-[#FF9F1C]"
              style={{ fontSize: 'clamp(0.68rem, 2vh, 0.98rem)' }}
            >
              {s.bossRushTitle}
            </h1>
            <PipapDevBadge className="hidden sm:inline-flex" />
          </div>

          <div
            className="flex items-center gap-2 font-arcade text-[#00E5FF]"
            style={{ fontSize: 'clamp(0.5rem, 1.3vh, 0.66rem)' }}
          >
            <Timer className="h-3.5 w-3.5" />
            <span>
              {s.bossRushBestTimeLabel} {formatTimeMillis(save.bossRushBestTimeMillis)}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-[1.2fr_1fr]">
            {/* Left column */}
            <div className="flex flex-col gap-2.5">
              <div className="rounded-2xl border-2 border-[#FF3D57]/60 bg-[#1B101C]/88 p-3">
                <p
                  className="text-[#F4F8FF]"
                  style={{ fontSize: 'clamp(0.68rem, 1.5vh, 0.84rem)' }}
                >
                  {s.bossRushDesc}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {BOSS_RUSH_ORDERED_IDS.map((id, idx) => {
                    const unlocked = unlockedBossIds.includes(id);
                    return (
                      <span
                        key={id}
                        className={`rounded-lg border px-2 py-0.5 font-arcade text-[0.52rem] ${
                          unlocked
                            ? 'border-[#39E75F]/70 bg-[#0D281D] text-[#39E75F]'
                            : 'border-[#2B4466] bg-[#0D1B2A]/60 text-[#6882A3]'
                        }`}
                      >
                        #{idx + 1}{' '}
                        {getLocalizedLevelTitleById(id, id.toUpperCase(), isEnglish)}
                      </span>
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={!canStart}
                  onClick={() => canStart && onStartBossRush(unlockedBossIds)}
                  className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 py-2.5 font-arcade transition ${
                    canStart
                      ? 'cursor-pointer border-[#FFD600] bg-gradient-to-r from-[#5A1822] to-[#7A2A0E] text-[#FFD600] shadow-[0_0_20px_rgba(255,61,87,0.3)] hover:brightness-110'
                      : 'cursor-not-allowed border-[#2B4466] bg-[#121D2D] text-[#6882A3]'
                  }`}
                  style={{ fontSize: 'clamp(0.6rem, 1.6vh, 0.8rem)' }}
                >
                  {canStart ? <Play className="h-4 w-4 fill-current" /> : <Flame className="h-4 w-4" />}
                  {canStart
                    ? `${s.bossRushStartBtn} (${unlockedBossIds.length}/6)`
                    : s.bossRushNeedBoss}
                </button>
                {!canStart && (
                  <p className="mt-1.5 text-center text-xs text-[#FFD600]/80">
                    {s.bossRushLockedHint}
                  </p>
                )}
              </div>

              {/* Records */}
              <div className="rounded-2xl border border-[#2B4466] bg-[#0D1B2A]/88 p-3">
                <h2 className="mb-2 font-arcade text-xs text-[#00E5FF]">
                  {s.bossRushTopRecordsHeader}
                </h2>
                {records.length === 0 ? (
                  <p className="text-xs text-[#A8E6FF]/75">{s.leaderboardEmptyBossRush}</p>
                ) : (
                  <div className="space-y-1.5">
                    {records.map((rec, i) => (
                      <div
                        key={`${rec.userId}_${rec.updatedAtMillis}_${i}`}
                        className="flex items-center justify-between rounded-xl border border-[#2B4466] bg-[#16263A]/70 px-2.5 py-1.5 text-xs"
                      >
                        <span className="font-arcade text-[#F4F8FF]">
                          #{i + 1} {rec.displayName} ({rec.bossesClearedCount})
                        </span>
                        <span className="font-arcade text-[#00E5FF]">
                          {formatTimeMillis(rec.bestTimeMillis)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right column: reward tiers */}
            <div className="rounded-2xl border border-[#2B4466] bg-[#0D1B2A]/88 p-3">
              <h2 className="mb-2 flex items-center gap-1.5 font-arcade text-xs text-[#FFD600]">
                <Award className="h-4 w-4" />
                {s.bossRushRewardsHeader}
              </h2>
              <div className="space-y-2">
                {BOSS_RUSH_REWARD_TIERS.map((tier) => {
                  const unlocked = save.bossRushUnlockedRewards.includes(tier.id);
                  return (
                    <div
                      key={tier.id}
                      className={`rounded-xl border p-2.5 ${
                        unlocked ? 'bg-[#0F2420]/85' : 'bg-[#101C2C]/75 opacity-80'
                      }`}
                      style={{ borderColor: unlocked ? tier.badgeColorHex : '#2B4466' }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-arcade text-[0.6rem]"
                          style={{ color: tier.badgeColorHex }}
                        >
                          {isEnglish ? tier.badgeEn : tier.badgeCz}
                        </span>
                        <span className="font-arcade text-[0.55rem] text-[#39E75F]">
                          +{tier.bonusScore}
                        </span>
                      </div>
                      <p className="mt-1 text-[0.7rem] text-[#D8EBFF]">
                        {isEnglish ? tier.descriptionEn : tier.descriptionCz}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </RetroArcadeBackdrop>
  );
};
