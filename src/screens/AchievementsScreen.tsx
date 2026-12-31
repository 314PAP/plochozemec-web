import React from 'react';
import { ArrowLeft, Award, CheckCircle2 } from 'lucide-react';
import { PipapDevBadge, RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import {
  computeAchievementBonusScore,
  evaluateAchievements,
} from '../data/AchievementEvaluator';
import { strings } from '../i18n/locale';
import { GameProgressSave } from '../types/game';

export interface AchievementsScreenProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onBack: () => void;
}

export const AchievementsScreen: React.FC<AchievementsScreenProps> = ({
  save,
  isEnglish,
  onBack,
}) => {
  const s = strings();
  const { items } = evaluateAchievements(save);
  const unlockedCount = items.filter((i) => i.unlocked).length;
  const bonusScore = computeAchievementBonusScore(save);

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
              className="font-arcade text-[#39E75F]"
              style={{ fontSize: 'clamp(0.68rem, 2vh, 0.98rem)' }}
            >
              {s.achievementsTitle}
            </h1>
            <PipapDevBadge className="hidden sm:inline-flex" />
          </div>

          <div
            className="flex items-center gap-2 font-arcade text-[#FFD600]"
            style={{ fontSize: 'clamp(0.5rem, 1.3vh, 0.66rem)' }}
          >
            <span>
              {s.achievementsUnlockedCount}: {unlockedCount}/{items.length}
            </span>
            <span className="text-[#39E75F]">
              {s.achievementsBonusLabel} +{bonusScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}
            </span>
          </div>
        </div>

        {/* Summary bar */}
        <div className="h-2.5 w-full overflow-hidden rounded-full border border-[#2B4466] bg-[#0D1B2A]">
          <div
            className="h-full bg-gradient-to-r from-[#00E5FF] to-[#39E75F] transition-all duration-300"
            style={{ width: `${Math.round((unlockedCount / Math.max(1, items.length)) * 100)}%` }}
          />
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
            {items.map(({ definition: def, progressCurrent, unlocked }) => {
              const pct = Math.min(100, Math.round((progressCurrent / Math.max(1, def.target)) * 100));
              const title = isEnglish ? def.titleEn : def.title;
              const desc = isEnglish ? def.descriptionEn : def.description;
              const badge = isEnglish ? def.rewardBadgeEn : def.rewardBadgeCz;
              return (
                <div
                  key={def.id}
                  className={`flex flex-col justify-between rounded-2xl border-2 p-2.5 ${
                    unlocked
                      ? 'border-[#39E75F]/75 bg-[#0C241E]/88'
                      : 'border-[#2B4466] bg-[#0D1B2A]/88'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="font-arcade leading-snug text-[#F4F8FF]"
                        style={{ fontSize: 'clamp(0.5rem, 1.3vh, 0.64rem)' }}
                      >
                        {title}
                      </span>
                      {unlocked ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#39E75F]" />
                      ) : (
                        <Award className="h-4 w-4 shrink-0 text-[#6882A3]" />
                      )}
                    </div>
                    <p
                      className="mt-1 text-[#A8E6FF]/85"
                      style={{ fontSize: 'clamp(0.6rem, 1.35vh, 0.74rem)' }}
                    >
                      {desc}
                    </p>
                  </div>

                  <div className="mt-2">
                    <div className="mb-1 flex items-center justify-between font-arcade text-[0.52rem]">
                      <span className={unlocked ? 'text-[#39E75F]' : 'text-[#FFD600]'}>
                        {unlocked ? s.achievementsDoneBadge : badge}
                      </span>
                      <span className="text-[#A8E6FF]">
                        {progressCurrent}/{def.target}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1C2C42]">
                      <div
                        className={`h-full ${unlocked ? 'bg-[#39E75F]' : 'bg-[#00E5FF]'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </RetroArcadeBackdrop>
  );
};
