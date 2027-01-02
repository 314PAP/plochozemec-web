import React, { useState } from 'react';
import { ArrowLeft, Award, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import { computeAchievementBonusScore, evaluateAchievements } from '../data/AchievementEvaluator';
import { strings } from '../i18n/locale';
import { GameProgressSave } from '../types/game';
import { useScreenKeyboard } from './useScreenKeyboard';

export interface AchievementsScreenProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onBack: () => void;
}

const PAGE_SIZE = 6;

export const AchievementsScreen: React.FC<AchievementsScreenProps> = ({ save, isEnglish, onBack }) => {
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
      <div className="fluid-shell mx-auto" style={{ width: 'min(68rem, 100%)' }}>
        <div className="fluid-stack fluid-stack-fill my-auto">
          <div className="fluid-header">
            <div className="flex min-w-0 items-center" style={{ gap: 'var(--ui-gap-sm)' }}>
              <button type="button" onClick={onBack} className="fluid-btn-sm flex shrink-0 cursor-pointer items-center border-2 border-[#35547A] bg-[#16263A] font-body font-extrabold text-[#D8ECFF] hover:border-[#00E5FF]">
                <ArrowLeft className="fluid-icon-sm" />
                <span>{s.navBack}</span>
              </button>
              <h1 className="truncate py-1 font-arcade leading-normal text-[#7DFF9C]" style={{ fontSize: 'var(--ui-text-lg)' }}>
                {s.achievementsTitle}
              </h1>
            </div>
            <div className="shrink-0 font-body font-extrabold text-[#FFE875] tabular-nums" style={{ fontSize: 'var(--ui-text-sm)' }}>
              {unlockedCount}/{items.length}
              <span className="hide-mobile-port ml-2 text-[#7DFF9C]">+{bonusScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}</span>
            </div>
          </div>

          <div className="h-1.5 w-full shrink-0 overflow-hidden rounded-full border border-[#35547A] bg-[#0D1B2A]">
            <div className="h-full bg-gradient-to-r from-[#00E5FF] to-[#39E75F] transition-all duration-300" style={{ width: `${Math.round((unlockedCount / Math.max(1, items.length)) * 100)}%` }} />
          </div>

          <div className="ui-scroll ultra-ach-grid grid min-h-0 flex-1 grid-cols-2 sm:grid-cols-3" style={{ gap: 'var(--ui-gap-sm)' }}>
            {visible.map(({ definition: def, progressCurrent, unlocked }) => {
              const pct = Math.min(100, Math.round((progressCurrent / Math.max(1, def.target)) * 100));
              const title = isEnglish ? def.titleEn : def.title;
              const desc = isEnglish ? def.descriptionEn : def.description;
              return (
                <div
                  key={def.id}
                  className={`flex min-h-0 flex-col justify-between overflow-hidden rounded-xl border-2 ${unlocked ? 'border-[#39E75F]/75 bg-[#0C241E]/90' : 'border-[#35547A] bg-[#0D1B2A]/90'}`}
                  style={{ padding: 'var(--ui-pad-sm) var(--ui-pad)' }}
                >
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <span className="line-clamp-2 font-body font-extrabold leading-tight text-[#F4F8FF]" style={{ fontSize: 'var(--ui-text-sm)' }}>{title}</span>
                      {unlocked ? <CheckCircle2 className="fluid-icon-sm text-[#39E75F]" /> : <Award className="fluid-icon-sm text-[#7F9ABB]" />}
                    </div>
                    <p className="fluid-sub-opt mt-1 line-clamp-2 font-body leading-snug text-[#CBE8FF]" style={{ fontSize: 'var(--ui-text-xs)' }}>{desc}</p>
                  </div>
                  <div className="mt-1.5 shrink-0">
                    <div className="mb-0.5 flex items-center justify-between font-body font-bold tabular-nums" style={{ fontSize: 'var(--ui-text-xs)' }}>
                      <span className={unlocked ? 'text-[#7DFF9C]' : 'text-[#FFE875]'}>{unlocked ? s.achievementsDoneBadge : `${pct}%`}</span>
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
            <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center" style={{ gap: 'var(--ui-gap-sm)' }}>
              <button type="button" disabled={safePage === 0} onClick={() => setPage((p) => Math.max(0, p - 1))} className="fluid-btn-sm flex cursor-pointer items-center justify-center border-2 border-[#35547A] bg-[#0D1B2A]/90 font-body font-extrabold text-[#D8ECFF] disabled:opacity-40">
                <ChevronLeft className="fluid-icon-sm" />
                <span>{isEnglish ? 'Previous' : 'Předchozí'}</span>
              </button>
              <span className="px-2 font-body font-extrabold text-[#FFE875] tabular-nums" style={{ fontSize: 'var(--ui-text-sm)' }}>{safePage + 1}/{totalPages}</span>
              <button type="button" disabled={safePage >= totalPages - 1} onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} className="fluid-btn-sm flex cursor-pointer items-center justify-center border-2 border-[#35547A] bg-[#0D1B2A]/90 font-body font-extrabold text-[#D8ECFF] disabled:opacity-40">
                <span>{isEnglish ? 'Next' : 'Další'}</span>
                <ChevronRight className="fluid-icon-sm" />
              </button>
            </div>
          )}
        </div>
      </div>
    </RetroArcadeBackdrop>
  );
};
