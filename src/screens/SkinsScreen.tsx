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

export const SkinsScreen: React.FC<SkinsScreenProps> = ({ save, isEnglish, onSelectSkin, onBack }) => {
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
      <div className="fluid-shell mx-auto" style={{ width: 'min(68rem, 100%)' }}>
        <div className="fluid-stack fluid-stack-fill my-auto">
          <div className="fluid-header">
            <div className="flex min-w-0 items-center" style={{ gap: 'var(--ui-gap-sm)' }}>
              <button type="button" onClick={onBack} className="fluid-btn-sm flex shrink-0 cursor-pointer items-center border-2 border-[#35547A] bg-[#16263A] font-body font-extrabold text-[#D8ECFF] hover:border-[#00E5FF]">
                <ArrowLeft className="fluid-icon-sm" />
                <span>{s.navBack}</span>
              </button>
              <h1 className="truncate py-1 font-arcade leading-normal text-[#E0BDFF]" style={{ fontSize: 'var(--ui-text-lg)' }}>
                {s.skinsTitle}
              </h1>
            </div>
            <div className="shrink-0 font-body font-extrabold text-[#FFE875] tabular-nums" style={{ fontSize: 'var(--ui-text-sm)' }}>
              {unlockedTotal}/{DOMINIK_SKINS.length}
            </div>
          </div>

          <div className="ui-scroll ultra-skins-grid grid min-h-0 flex-1 grid-cols-2 sm:grid-cols-5" style={{ gap: 'var(--ui-gap-sm)' }}>
            {visible.map((spec, idx) => {
              const unlocked = isSkinUnlocked(spec, collectedCount);
              const active = save.selectedSkinId === spec.id;
              return (
                <div
                  key={spec.id}
                  className={`flex min-h-0 flex-col justify-between overflow-hidden rounded-xl border-2 transition ${idx === visible.length - 1 ? 'col-span-2 sm:col-span-1' : ''} ${
                    active ? 'border-[#39E75F] bg-[#0D2620]/92' : unlocked ? 'border-[#35547A] bg-[#0D1B2A]/92 hover:border-[#00E5FF]' : 'border-[#22354E] bg-[#0A131E]/82 opacity-75'
                  }`}
                  style={{ padding: 'var(--ui-pad-sm)' }}
                >
                  <div className="flex flex-col items-center text-center min-w-0">
                    <span className="truncate font-body font-bold" style={{ color: spec.primaryColorHex, fontSize: 'var(--ui-text-xs)' }}>
                      {isEnglish ? spec.tierLabelEn : spec.tierLabelCz}
                    </span>
                    <div className={`ultra-skin-sprite my-0.5 ${unlocked ? '' : 'grayscale opacity-50'}`}>
                      <DominikSpriteCanvas skin={spec.id} elapsedSeconds={elapsed} actionState={active ? PlayerActionState.RUNNING : PlayerActionState.IDLE} size={46} />
                    </div>
                    <h2 className="line-clamp-1 font-body font-extrabold leading-tight text-[#F4F8FF]" style={{ fontSize: 'var(--ui-text-sm)' }}>
                      {isEnglish ? spec.titleEn : spec.titleCz}
                    </h2>
                  </div>

                  <div className="mt-1 shrink-0">
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => onSelectSkin(spec.id)}
                        className={`fluid-btn-sm flex w-full cursor-pointer items-center justify-center border-2 font-body font-extrabold transition ${
                          active ? 'border-[#39E75F] bg-[#39E75F]/22 text-[#7DFF9C]' : 'border-[#00E5FF]/65 bg-[#00E5FF]/16 text-[#5CEEFF] hover:bg-[#00E5FF]/26'
                        }`}
                      >
                        {active && <Check className="fluid-icon-sm" />}
                        <span className="truncate">{active ? s.skinsActiveButton : s.skinsSelectButton}</span>
                      </button>
                    ) : (
                      <div className="fluid-btn-sm flex w-full items-center justify-center border border-[#35547A] bg-[#16263A]/70 font-body font-bold text-[#9BB2CE]">
                        <Lock className="fluid-icon-sm" />
                        <span>{spec.requiredCollectibles}</span>
                      </div>
                    )}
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
              <span className="px-2 font-body font-extrabold text-[#FFE875] tabular-nums" style={{ fontSize: 'var(--ui-text-sm)' }}>
                {safePage * PAGE_SIZE + 1}–{Math.min(DOMINIK_SKINS.length, (safePage + 1) * PAGE_SIZE)}
              </span>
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
