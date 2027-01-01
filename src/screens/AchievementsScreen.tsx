import React, { useState } from 'react';
import { ArrowLeft, Award, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import {
  computeAchievementBonusScore,
  evaluateAchievements,
} from '../data/AchievementEvaluator';
import { strings } from '../i18n/locale';
import { GameProgressSave } from '../types/game';
import { useScreenKeyboard } from './useScreenKeyboard';

export interface AchievementsScreenProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onBack: () => void;
}

const PAGE_SIZE = 6;

export const AchievementsScreen: React.FC<AchievementsScreenProps> = ({
  save,
  isEnglish,
  onBack,
}) => {
  const s = strings();
  const [page, setPage] = useState(0);
  const { items } = evaluateAchievements(save);
  const unlockedCount = items.filter((i) => i.unlocked).length;
  const bonusScore = computeAchievementBonusScore(save);
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visible = items.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);
  useScreenKeyboard({ onBack });

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell mx-auto flex max-w-5xl flex-col justify-center overflow-hidden">
        <div className="my-auto flex w-full flex-col gap-1.5 overflow-hidden sm:gap-2">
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
              <h1 className="truncate font-arcade text-[#7DFF9C]" style={{ fontSize: 'clamp(0.9rem, 2vw, 1.25rem)' }}>
                {s.achievementsTitle}
              </h1>
            </div>
            <div className="shrink-0 pr-2 font-body text-[14px] font-extrabold text-[#FFE875] tabular-nums sm:text-[15px]">
              {unlockedCount}/{items.length}
              <span className="hide-mobile-port ml-2 text-[#7DFF9C]">+{bonusScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}</span>
            </div>
          </div>

          <div className="h-2 w-full shrink-0 overflow-hidden rounded-full border border-[#35547A] bg-[#0D1B2A]">
            <div
              className="h-full bg-gradient-to-r from-[#00E5FF] to-[#39E75F] transition-all duration-300"
              style={{ width: `${Math.round((unlockedCount / Math.max(1, items.length)) * 100)}%` }}
            />
          </div>

          {/* 6 items per page — 2x3 portrait / 3x2 landscape & desktop, zero scroll */}
          <div className="grid grid-cols-2 gap-1.5 overflow-hidden sm:grid-cols-3 sm:gap-2">
            {visible.map(({ definition: def, progressCurrent, unlocked }) => {
              const pct = Math.min(100, Math.round((progressCurrent / Math.max(1, def.target)) * 100));
              const title = isEnglish ? def.titleEn : def.title;
              const desc = isEnglish ? def.descriptionEn : def.description;
              return (
                <div
                  key={def.id}
                  className={`flex flex-col justify-between rounded-xl border-2 p-2.5 sm:p-3 ${
                    unlocked ? 'border-[#39E75F]/75 bg-[#0C241E]/90' : 'border-[#35547A] bg-[#0D1B2A]/90'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-1.5">
                      <span className="line-clamp-2 font-body text-[14px] font-extrabold leading-tight text-[#F4F8FF] sm:text-[15px]">
                        {title}
                      </span>
                      {unlocked ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#39E75F]" />
                      ) : (
                        <Award className="h-5 w-5 shrink-0 text-[#7F9ABB]" />
                      )}
                    </div>
                    <p className="hide-short-land mt-1 line-clamp-2 font-body text-[12px] leading-snug text-[#CBE8FF] sm:text-[13px]">
                      {desc}
                    </p>
                  </div>

                  <div className="mt-2">
                    <div className="mb-1 flex items-center justify-between font-body text-[12px] font-bold tabular-nums">
                      <span className={unlocked ? 'text-[#7DFF9C]' : 'text-[#FFE875]'}>
                        {unlocked ? s.achievementsDoneBadge : `${pct}%`}
                      </span>
                      <span className="text-[#D8ECFF]">{progressCurrent}/{def.target}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1C2C42]">
                      <div className={`h-full ${unlocked ? 'bg-[#39E75F]' : 'bg-[#00E5FF]'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-1.5">
              <button
                type="button"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="flex min-h-[56px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#0D1B2A]/90 font-body text-[15px] font-extrabold text-[#D8ECFF] hover:border-[#00E5FF] disabled:opacity-40"
              >
                <ChevronLeft className="h-5 w-5" />
                <span>{isEnglish ? 'Previous' : 'Předchozí'}</span>
              </button>
              <span className="px-2 font-body text-[14px] font-extrabold text-[#FFE875] tabular-nums">
                {safePage + 1}/{totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="flex min-h-[56px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#0D1B2A]/90 font-body text-[15px] font-extrabold text-[#D8ECFF] hover:border-[#00E5FF] disabled:opacity-40"
              >
                <span>{isEnglish ? 'Next' : 'Další'}</span>
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </RetroArcadeBackdrop>
  );
};
