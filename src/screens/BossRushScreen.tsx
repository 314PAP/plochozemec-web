import React, { useState } from 'react';
import { ArrowLeft, Award, Flame, Play, Timer } from 'lucide-react';
import { RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import { extractUnlockedBossIds, LocalProgressRepository } from '../data/LocalProgressRepository';
import { getLocalizedLevelTitleById } from '../game/engine/levels/levelLocalizationsEn';
import { BOSS_RUSH_ORDERED_IDS, BOSS_RUSH_REWARD_TIERS, formatTimeMillis, strings } from '../i18n/locale';
import { GameProgressSave } from '../types/game';
import { useScreenKeyboard } from './useScreenKeyboard';

export interface BossRushScreenProps {
  save: GameProgressSave;
  repo: LocalProgressRepository;
  isEnglish: boolean;
  onStartBossRush: (unlockedIds: string[]) => void;
  onBack: () => void;
}

export const BossRushScreen: React.FC<BossRushScreenProps> = ({ save, repo, isEnglish, onStartBossRush, onBack }) => {
  const s = strings();
  const [tab, setTab] = useState<'arenas' | 'rewards'>('arenas');
  const unlockedBossIds = extractUnlockedBossIds(save.unlockedLevelIds);
  const canStart = unlockedBossIds.length > 0;
  const bestRecord = repo.getBossRushRecords()[0];

  useScreenKeyboard({ onBack, onPrimary: () => { if (canStart) onStartBossRush(unlockedBossIds); } });

  return (
    <RetroArcadeBackdrop>
      <div className="fluid-shell mx-auto" style={{ width: 'min(54rem, 100%)' }}>
        <div className="fluid-stack my-auto">
          <div className="fluid-header">
            <div className="flex min-w-0 items-center" style={{ gap: 'var(--ui-gap-sm)' }}>
              <button type="button" onClick={onBack} className="fluid-btn-sm flex shrink-0 cursor-pointer items-center border-2 border-[#35547A] bg-[#16263A] font-body font-extrabold text-[#D8ECFF] hover:border-[#00E5FF]">
                <ArrowLeft className="fluid-icon-sm" />
                <span>{s.navBack}</span>
              </button>
              <h1 className="truncate py-1 font-arcade leading-normal text-[#FFB35C]" style={{ fontSize: 'var(--ui-text-lg)' }}>
                {s.bossRushTitle}
              </h1>
            </div>
            <div className="flex shrink-0 items-center gap-1 font-body font-extrabold text-[#5CEEFF] tabular-nums" style={{ fontSize: 'var(--ui-text-sm)' }}>
              <Timer className="fluid-icon-sm" />
              <span>{formatTimeMillis(save.bossRushBestTimeMillis)}</span>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-2" style={{ gap: 'var(--ui-gap-sm)' }}>
            <button type="button" onClick={() => setTab('arenas')} className={`fluid-btn flex cursor-pointer items-center justify-center border-2 font-body font-extrabold ${tab === 'arenas' ? 'border-[#FF3D57] bg-[#FF3D57]/22 text-[#FFB35C]' : 'border-[#35547A] bg-[#0D1B2A]/90 text-[#CBE8FF]'}`}>
              <Flame className="fluid-icon-sm" />
              <span>{isEnglish ? 'Arenas' : 'Arény'}</span>
            </button>
            <button type="button" onClick={() => setTab('rewards')} className={`fluid-btn flex cursor-pointer items-center justify-center border-2 font-body font-extrabold ${tab === 'rewards' ? 'border-[#FFD600] bg-[#FFD600]/22 text-[#FFE875]' : 'border-[#35547A] bg-[#0D1B2A]/90 text-[#CBE8FF]'}`}>
              <Award className="fluid-icon-sm" />
              <span>{isEnglish ? 'Rewards' : 'Odměny'}</span>
            </button>
          </div>

          <div className="fluid-panel">
            {tab === 'arenas' ? (
              <>
                <p className="fluid-sub-opt font-body leading-snug text-[#F4F8FF]" style={{ fontSize: 'var(--ui-text-sm)' }}>
                  {s.bossRushDesc}
                </p>
                <div className="ultra-boss-arenas-grid grid grid-cols-2 sm:grid-cols-3" style={{ gap: 'var(--ui-gap-sm)' }}>
                  {BOSS_RUSH_ORDERED_IDS.map((id, idx) => {
                    const unlocked = unlockedBossIds.includes(id);
                    return (
                      <div key={id} className={`rounded-xl border-2 font-body font-bold ${unlocked ? 'border-[#39E75F]/70 bg-[#0D281D] text-[#7DFF9C]' : 'border-[#35547A] bg-[#0D1B2A]/70 text-[#89A2C2]'}`} style={{ padding: 'var(--ui-pad-sm) var(--ui-pad)', fontSize: 'var(--ui-text-xs)' }}>
                        <span className="line-clamp-1">{idx + 1}. {getLocalizedLevelTitleById(id, id.toUpperCase(), isEnglish)}</span>
                      </div>
                    );
                  })}
                </div>
                {bestRecord && (
                  <div className="flex items-center justify-between rounded-xl border border-[#35547A] bg-[#0D1B2A]/85 font-body font-bold" style={{ padding: 'var(--ui-pad-sm) var(--ui-pad)', fontSize: 'var(--ui-text-xs)' }}>
                    <span className="truncate text-[#CBE8FF]">{isEnglish ? 'Best:' : 'Rekord:'} {bestRecord.displayName} ({bestRecord.bossesClearedCount})</span>
                    <span className="font-arcade text-[#5CEEFF] tabular-nums">{formatTimeMillis(bestRecord.bestTimeMillis)}</span>
                  </div>
                )}
                <button
                  type="button"
                  disabled={!canStart}
                  onClick={() => canStart && onStartBossRush(unlockedBossIds)}
                  className={`fluid-btn-lg flex w-full items-center justify-center border-2 font-body font-extrabold transition ${
                    canStart ? 'cursor-pointer border-[#FFD600] bg-gradient-to-r from-[#5A1822] to-[#7A2A0E] text-[#FFE875] hover:brightness-110' : 'cursor-not-allowed border-[#35547A] bg-[#121D2D] text-[#89A2C2]'
                  }`}
                >
                  {canStart ? <Play className="fluid-icon fill-current" /> : <Flame className="fluid-icon" />}
                  <span>{canStart ? `${s.bossRushStartBtn} (${unlockedBossIds.length}/6)` : s.bossRushNeedBoss}</span>
                </button>
              </>
            ) : (
              <div className="ultra-boss-rewards-grid grid grid-cols-1 sm:grid-cols-2" style={{ gap: 'var(--ui-gap-sm)' }}>
                {BOSS_RUSH_REWARD_TIERS.map((tier) => {
                  const unlocked = save.bossRushUnlockedRewards.includes(tier.id);
                  return (
                    <div key={tier.id} className={`rounded-xl border-2 ${unlocked ? 'bg-[#0F2420]/90' : 'bg-[#101C2C]/80 opacity-85'}`} style={{ borderColor: unlocked ? tier.badgeColorHex : '#35547A', padding: 'var(--ui-pad-sm) var(--ui-pad)' }}>
                      <div className="flex items-center justify-between gap-2 font-body font-extrabold" style={{ fontSize: 'var(--ui-text-sm)' }}>
                        <span style={{ color: tier.badgeColorHex }}>{isEnglish ? tier.badgeEn : tier.badgeCz}</span>
                        <span className="text-[#7DFF9C] tabular-nums">+{tier.bonusScore}</span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 font-body leading-snug text-[#E6F2FF]" style={{ fontSize: 'var(--ui-text-xs)' }}>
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
