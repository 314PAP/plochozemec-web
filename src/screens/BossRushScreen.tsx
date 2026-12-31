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
import { KeyboardHintBadge, useScreenKeyboard } from './useScreenKeyboard';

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
  useScreenKeyboard({
    onBack,
    onPrimary: () => {
      if (canStart) onStartBossRush(unlockedBossIds);
    },
  });

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell flex h-full w-full flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#35547A] bg-[#0D1B2A]/92 px-3.5 py-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] px-3 py-1.5 font-body font-bold text-[#D8ECFF] hover:border-[#00E5FF]"
              style={{ fontSize: 'clamp(0.84rem, 1.4vw, 1rem)' }}
            >
              <ArrowLeft className="h-4 w-4" />
              {s.navBack}
            </button>
            <h1
              className="font-arcade text-[#FFB35C]"
              style={{ fontSize: 'clamp(1rem, 2.3vw, 1.38rem)' }}
            >
              {s.bossRushTitle}
            </h1>
            <PipapDevBadge className="hidden sm:inline-flex" />
            <KeyboardHintBadge className="hidden lg:inline-flex" />
          </div>

          <div
            className="flex items-center gap-2 font-body font-bold text-[#5CEEFF] tabular-nums"
            style={{ fontSize: 'clamp(0.84rem, 1.4vw, 1rem)' }}
          >
            <Timer className="h-4 w-4" />
            <span>
              {s.bossRushBestTimeLabel} {formatTimeMillis(save.bossRushBestTimeMillis)}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.2fr_1fr]">
            {/* Left column */}
            <div className="flex flex-col gap-3">
              <div className="rounded-2xl border-2 border-[#FF3D57]/65 bg-[#1B101C]/90 p-4">
                <p
                  className="font-body font-medium leading-relaxed text-[#F4F8FF]"
                  style={{ fontSize: 'clamp(0.9rem, 1.45vw, 1.06rem)' }}
                >
                  {s.bossRushDesc}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {BOSS_RUSH_ORDERED_IDS.map((id, idx) => {
                    const unlocked = unlockedBossIds.includes(id);
                    return (
                      <span
                        key={id}
                        className={`rounded-lg border px-2.5 py-1 font-body text-sm font-bold ${
                          unlocked
                            ? 'border-[#39E75F]/70 bg-[#0D281D] text-[#7DFF9C]'
                            : 'border-[#35547A] bg-[#0D1B2A]/60 text-[#89A2C2]'
                        }`}
                      >
                        {idx + 1}. {getLocalizedLevelTitleById(id, id.toUpperCase(), isEnglish)}
                      </span>
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={!canStart}
                  onClick={() => canStart && onStartBossRush(unlockedBossIds)}
                  className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 py-2.5 font-body font-extrabold transition ${
                    canStart
                      ? 'cursor-pointer border-[#FFD600] bg-gradient-to-r from-[#5A1822] to-[#7A2A0E] text-[#FFE875] shadow-[0_0_20px_rgba(255,61,87,0.3)] hover:brightness-110'
                      : 'cursor-not-allowed border-[#35547A] bg-[#121D2D] text-[#89A2C2]'
                  }`}
                  style={{ fontSize: 'clamp(0.92rem, 1.55vw, 1.1rem)' }}
                >
                  {canStart ? <Play className="h-5 w-5 fill-current" /> : <Flame className="h-5 w-5" />}
                  {canStart
                    ? `${s.bossRushStartBtn} (${unlockedBossIds.length}/6)`
                    : s.bossRushNeedBoss}
                </button>
                {!canStart && (
                  <p className="mt-2 text-center font-body text-sm font-medium text-[#FFE875]">
                    {s.bossRushLockedHint}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border-2 border-[#35547A] bg-[#0D1B2A]/90 p-4">
                <h2 className="mb-2.5 font-body text-base font-extrabold text-[#5CEEFF]">
                  {s.bossRushTopRecordsHeader}
                </h2>
                {records.length === 0 ? (
                  <p className="font-body text-sm text-[#CBE8FF]">{s.leaderboardEmptyBossRush}</p>
                ) : (
                  <div className="space-y-2">
                    {records.map((rec, i) => (
                      <div
                        key={`${rec.userId}_${rec.updatedAtMillis}_${i}`}
                        className="flex items-center justify-between rounded-xl border border-[#35547A] bg-[#16263A]/80 px-3 py-2 font-body text-sm font-bold"
                      >
                        <span className="text-[#F4F8FF]">
                          #{i + 1} {rec.displayName} ({rec.bossesClearedCount})
                        </span>
                        <span className="font-arcade text-[#5CEEFF] tabular-nums">
                          {formatTimeMillis(rec.bestTimeMillis)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right column: reward tiers */}
            <div className="rounded-2xl border-2 border-[#35547A] bg-[#0D1B2A]/90 p-4">
              <h2 className="mb-2.5 flex items-center gap-2 font-body text-base font-extrabold text-[#FFE875]">
                <Award className="h-5 w-5" />
                {s.bossRushRewardsHeader}
              </h2>
              <div className="space-y-2.5">
                {BOSS_RUSH_REWARD_TIERS.map((tier) => {
                  const unlocked = save.bossRushUnlockedRewards.includes(tier.id);
                  return (
                    <div
                      key={tier.id}
                      className={`rounded-xl border-2 p-3 ${
                        unlocked ? 'bg-[#0F2420]/90' : 'bg-[#101C2C]/80 opacity-85'
                      }`}
                      style={{ borderColor: unlocked ? tier.badgeColorHex : '#35547A' }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-body text-sm font-extrabold"
                          style={{ color: tier.badgeColorHex }}
                        >
                          {isEnglish ? tier.badgeEn : tier.badgeCz}
                        </span>
                        <span className="font-body text-sm font-bold text-[#7DFF9C] tabular-nums">
                          +{tier.bonusScore}
                        </span>
                      </div>
                      <p className="mt-1 font-body text-sm leading-snug text-[#E6F2FF]">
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
