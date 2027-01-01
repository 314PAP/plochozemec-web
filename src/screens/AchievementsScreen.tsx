import React from 'react';
import { ArrowLeft, Award, CheckCircle2 } from 'lucide-react';
import { PipapDevBadge, RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import {
  computeAchievementBonusScore,
  evaluateAchievements,
} from '../data/AchievementEvaluator';
import { strings } from '../i18n/locale';
import { GameProgressSave } from '../types/game';
import { KeyboardHintBadge, useScreenKeyboard } from './useScreenKeyboard';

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
  useScreenKeyboard({ onBack });

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell flex flex-col gap-1.5">
        <div className="ui-header">
          <div className="flex items-center gap-2 min-w-0">
            <button type="button" onClick={onBack} className="ui-btn-min flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#35547A] bg-[#16263A] px-2.5 font-body text-[13px] font-bold text-[#D8ECFF] hover:border-[#00E5FF]">
              <ArrowLeft className="h-4 w-4" />
              <span className="hide-mobile-port">{s.navBack}</span>
            </button>
            <h1 className="truncate font-arcade text-[#7DFF9C]" style={{ fontSize: 'clamp(0.86rem, 2vw, 1.25rem)' }}>
              {s.achievementsTitle}
            </h1>
            <PipapDevBadge className="hidden lg:inline-flex" />
            <KeyboardHintBadge className="hidden xl:inline-flex" />
          </div>

          <div className="flex shrink-0 items-center gap-2 font-body text-[13px] font-bold text-[#FFE875] tabular-nums">
            <span>{unlockedCount}/{items.length}</span>
            <span className="hide-mobile-port text-[#7DFF9C]">+{bonusScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}</span>
          </div>
        </div>

        <div className="h-2 w-full shrink-0 overflow-hidden rounded-full border border-[#35547A] bg-[#0D1B2A]">
          <div
            className="h-full bg-gradient-to-r from-[#00E5FF] to-[#39E75F] transition-all duration-300"
            style={{ width: `${Math.round((unlockedCount / Math.max(1, items.length)) * 100)}%` }}
          />
        </div>

        <div className="ui-scroll pr-0.5">
          <div className="grid grid-cols-1 gap-2 pb-1 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(({ definition: def, progressCurrent, unlocked }) => {
              const pct = Math.min(100, Math.round((progressCurrent / Math.max(1, def.target)) * 100));
              const title = isEnglish ? def.titleEn : def.title;
              const desc = isEnglish ? def.descriptionEn : def.description;
              const badge = isEnglish ? def.rewardBadgeEn : def.rewardBadgeCz;
              return (
                <div
                  key={def.id}
                  className={`flex flex-col justify-between rounded-2xl border-2 p-3.5 ${
                    unlocked
                      ? 'border-[#39E75F]/75 bg-[#0C241E]/90'
                      : 'border-[#35547A] bg-[#0D1B2A]/90'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="font-body font-extrabold leading-snug text-[#F4F8FF]"
                        style={{ fontSize: 'clamp(0.92rem, 1.5vw, 1.1rem)' }}
                      >
                        {title}
                      </span>
                      {unlocked ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#39E75F]" />
                      ) : (
                        <Award className="h-5 w-5 shrink-0 text-[#7F9ABB]" />
                      )}
                    </div>
                    <p
                      className="mt-1 font-body font-medium leading-snug text-[#CBE8FF]"
                      style={{ fontSize: 'clamp(0.84rem, 1.35vw, 0.98rem)' }}
                    >
                      {desc}
                    </p>
                  </div>

                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between font-body text-sm font-bold tabular-nums">
                      <span className={unlocked ? 'text-[#7DFF9C]' : 'text-[#FFE875]'}>
                        {unlocked ? s.achievementsDoneBadge : badge}
                      </span>
                      <span className="text-[#D8ECFF]">
                        {progressCurrent}/{def.target}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#1C2C42]">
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
