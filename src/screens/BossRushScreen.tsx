import React, { useState } from 'react';
import { ArrowLeft, Award, Flame, Play, Timer } from 'lucide-react';
import { RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import { extractUnlockedBossIds, LocalProgressRepository } from '../data/LocalProgressRepository';
import { getLocalizedLevelTitleById } from '../game/engine/levels/levelLocalizationsEn';
import {
  BOSS_RUSH_ORDERED_IDS,
  BOSS_RUSH_REWARD_TIERS,
  formatTimeMillis,
  strings,
} from '../i18n/locale';
import { GameProgressSave } from '../types/game';
import { useScreenKeyboard } from './useScreenKeyboard';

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
  const [tab, setTab] = useState<'arenas' | 'rewards'>('arenas');
  const unlockedBossIds = extractUnlockedBossIds(save.unlockedLevelIds);
  const canStart = unlockedBossIds.length > 0;
  const bestRecord = repo.getBossRushRecords()[0];

  useScreenKeyboard({
    onBack,
    onPrimary: () => { if (canStart) onStartBossRush(unlockedBossIds); },
  });

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell mx-auto flex max-w-4xl flex-col justify-center overflow-hidden">
        <div className="my-auto flex w-full flex-col gap-1.5 overflow-hidden sm:gap-2.5">
          {/* Header */}
          <div className="ui-header !p-1.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={onBack}
                className="flex min-h-[56px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] px-3.5 font-body text-[16px] font-extrabold text-[#D8ECFF] hover:border-[#00E5FF]"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>{s.navBack}</span>
              </button>
              <h1 className="truncate font-arcade text-[#FFB35C]" style={{ fontSize: 'clamp(0.9rem, 2vw, 1.25rem)' }}>
                {s.bossRushTitle}
              </h1>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 pr-2 font-body text-[14px] font-extrabold text-[#5CEEFF] tabular-nums">
              <Timer className="h-4 w-4 shrink-0" />
              <span>{formatTimeMillis(save.bossRushBestTimeMillis)}</span>
            </div>
          </div>

          {/* 2 crisp tabs: Arenas | Rewards */}
          <div className="grid shrink-0 grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setTab('arenas')}
              className={`flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 font-body text-[16px] font-extrabold ${
                tab === 'arenas' ? 'border-[#FF3D57] bg-[#FF3D57]/22 text-[#FFB35C]' : 'border-[#35547A] bg-[#0D1B2A]/90 text-[#CBE8FF]'
              }`}
            >
              <Flame className="h-5 w-5 shrink-0" />
              <span>{isEnglish ? 'Arenas' : 'Arény'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('rewards')}
              className={`flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 font-body text-[16px] font-extrabold ${
                tab === 'rewards' ? 'border-[#FFD600] bg-[#FFD600]/22 text-[#FFE875]' : 'border-[#35547A] bg-[#0D1B2A]/90 text-[#CBE8FF]'
              }`}
            >
              <Award className="h-5 w-5 shrink-0" />
              <span>{isEnglish ? 'Rewards' : 'Odměny'}</span>
            </button>
          </div>

          {/* Tab content — single screen, zero scroll */}
          <div className="ui-panel flex flex-col gap-2.5 overflow-hidden p-3 sm:p-4">
            {tab === 'arenas' ? (
              <>
                <p className="hide-short-land font-body text-[15px] leading-snug text-[#F4F8FF]">
                  {s.bossRushDesc}
                </p>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {BOSS_RUSH_ORDERED_IDS.map((id, idx) => {
                    const unlocked = unlockedBossIds.includes(id);
                    return (
                      <div
                        key={id}
                        className={`rounded-xl border-2 px-2.5 py-2 font-body text-[13px] font-bold sm:text-[14px] ${
                          unlocked
                            ? 'border-[#39E75F]/70 bg-[#0D281D] text-[#7DFF9C]'
                            : 'border-[#35547A] bg-[#0D1B2A]/70 text-[#89A2C2]'
                        }`}
                      >
                        <span className="line-clamp-1">
                          {idx + 1}. {getLocalizedLevelTitleById(id, id.toUpperCase(), isEnglish)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {bestRecord && (
                  <div className="flex items-center justify-between rounded-xl border border-[#35547A] bg-[#0D1B2A]/85 px-3 py-1.5 font-body text-[14px] font-bold">
                    <span className="truncate text-[#CBE8FF]">
                      {isEnglish ? 'Best:' : 'Rekord:'} {bestRecord.displayName} ({bestRecord.bossesClearedCount})
                    </span>
                    <span className="font-arcade text-[13px] text-[#5CEEFF] tabular-nums">
                      {formatTimeMillis(bestRecord.bestTimeMillis)}
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  disabled={!canStart}
                  onClick={() => canStart && onStartBossRush(unlockedBossIds)}
                  className={`flex min-h-[60px] w-full items-center justify-center gap-2 rounded-xl border-2 font-body text-[18px] font-extrabold transition ${
                    canStart
                      ? 'cursor-pointer border-[#FFD600] bg-gradient-to-r from-[#5A1822] to-[#7A2A0E] text-[#FFE875] hover:brightness-110'
                      : 'cursor-not-allowed border-[#35547A] bg-[#121D2D] text-[#89A2C2]'
                  }`}
                >
                  {canStart ? <Play className="h-5 w-5 fill-current" /> : <Flame className="h-5 w-5" />}
                  <span>
                    {canStart ? `${s.bossRushStartBtn} (${unlockedBossIds.length}/6)` : s.bossRushNeedBoss}
                  </span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {BOSS_RUSH_REWARD_TIERS.map((tier) => {
                  const unlocked = save.bossRushUnlockedRewards.includes(tier.id);
                  return (
                    <div
                      key={tier.id}
                      className={`rounded-xl border-2 p-2.5 sm:p-3 ${
                        unlocked ? 'bg-[#0F2420]/90' : 'bg-[#101C2C]/80 opacity-85'
                      }`}
                      style={{ borderColor: unlocked ? tier.badgeColorHex : '#35547A' }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-body text-[14px] font-extrabold" style={{ color: tier.badgeColorHex }}>
                          {isEnglish ? tier.badgeEn : tier.badgeCz}
                        </span>
                        <span className="font-body text-[14px] font-bold text-[#7DFF9C] tabular-nums">
                          +{tier.bonusScore}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 font-body text-[13px] leading-snug text-[#E6F2FF]">
                        {isEnglish ? tier.descriptionEn : tier.descriptionCz}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </RetroArcadeBackdrop>
  );
};
