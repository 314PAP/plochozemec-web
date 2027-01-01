import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import { DominikSpriteCanvas } from '../game/graphics/DominikRenderer';
import { DOMINIK_SKINS, isSkinUnlocked, strings } from '../i18n/locale';
import { GameProgressSave, PlayerActionState } from '../types/game';
import { useScreenKeyboard } from './useScreenKeyboard';

export interface SkinsScreenProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onSelectSkin: (skinId: string) => void;
  onBack: () => void;
}

const PAGE_SIZE = 5;

export const SkinsScreen: React.FC<SkinsScreenProps> = ({
  save,
  isEnglish,
  onSelectSkin,
  onBack,
}) => {
  const s = strings();
  const [elapsed, setElapsed] = useState(0);
  const [page, setPage] = useState(0);
  useScreenKeyboard({ onBack });

  useEffect(() => {
    const id = window.setInterval(() => setElapsed((t) => t + 0.1), 100);
    return () => window.clearInterval(id);
  }, []);

  const collectedCount = save.collectedItemIds.length;
  const unlockedTotal = DOMINIK_SKINS.filter((sk) => isSkinUnlocked(sk, collectedCount)).length;
  const totalPages = Math.max(1, Math.ceil(DOMINIK_SKINS.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visible = DOMINIK_SKINS.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell mx-auto flex max-w-5xl flex-col justify-center overflow-hidden">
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
              <h1 className="truncate font-arcade text-[#E0BDFF]" style={{ fontSize: 'clamp(0.9rem, 2vw, 1.25rem)' }}>
                {s.skinsTitle}
              </h1>
            </div>
            <div className="shrink-0 pr-2 font-body text-[14px] font-extrabold text-[#FFE875] tabular-nums sm:text-[15px]">
              {unlockedTotal}/{DOMINIK_SKINS.length}
            </div>
          </div>

          {/* 5 skins per page — zero scroll on portrait, landscape & desktop */}
          <div className="grid grid-cols-2 gap-1.5 overflow-hidden sm:grid-cols-5 sm:gap-2">
            {visible.map((spec, idx) => {
              const unlocked = isSkinUnlocked(spec, collectedCount);
              const active = save.selectedSkinId === spec.id;
              return (
                <div
                  key={spec.id}
                  className={`flex flex-col justify-between rounded-xl border-2 p-2.5 transition ${
                    idx === visible.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                  } ${
                    active
                      ? 'border-[#39E75F] bg-[#0D2620]/92'
                      : unlocked
                        ? 'border-[#35547A] bg-[#0D1B2A]/92 hover:border-[#00E5FF]'
                        : 'border-[#22354E] bg-[#0A131E]/82 opacity-75'
                  }`}
                >
                  <div className="flex flex-col items-center text-center">
                    <span className="font-body text-[12px] font-bold" style={{ color: spec.primaryColorHex }}>
                      {isEnglish ? spec.tierLabelEn : spec.tierLabelCz}
                    </span>
                    <div className={`my-1 ${unlocked ? '' : 'grayscale opacity-50'}`}>
                      <DominikSpriteCanvas
                        skin={spec.id}
                        elapsedSeconds={elapsed}
                        actionState={active ? PlayerActionState.RUNNING : PlayerActionState.IDLE}
                        size={56}
                      />
                    </div>
                    <h2 className="line-clamp-1 font-body text-[14px] font-extrabold leading-tight text-[#F4F8FF]">
                      {isEnglish ? spec.titleEn : spec.titleCz}
                    </h2>
                  </div>

                  <div className="mt-2">
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => onSelectSkin(spec.id)}
                        className={`flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-1 rounded-xl border-2 font-body text-[14px] font-extrabold transition ${
                          active
                            ? 'border-[#39E75F] bg-[#39E75F]/22 text-[#7DFF9C]'
                            : 'border-[#00E5FF]/65 bg-[#00E5FF]/16 text-[#5CEEFF] hover:bg-[#00E5FF]/26'
                        }`}
                      >
                        {active && <Check className="h-4 w-4" />}
                        <span>{active ? s.skinsActiveButton : s.skinsSelectButton}</span>
                      </button>
                    ) : (
                      <div className="flex min-h-[48px] w-full items-center justify-center gap-1 rounded-xl border border-[#35547A] bg-[#16263A]/70 font-body text-[13px] font-bold text-[#9BB2CE]">
                        <Lock className="h-3.5 w-3.5" />
                        <span>{spec.requiredCollectibles}</span>
                      </div>
                    )}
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
                {safePage * PAGE_SIZE + 1}–{Math.min(DOMINIK_SKINS.length, (safePage + 1) * PAGE_SIZE)}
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
