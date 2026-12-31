import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Lock } from 'lucide-react';
import { PipapDevBadge, RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import { DominikSpriteCanvas } from '../game/graphics/DominikRenderer';
import { DOMINIK_SKINS, isSkinUnlocked, strings } from '../i18n/locale';
import { GameProgressSave, PlayerActionState } from '../types/game';
import { KeyboardHintBadge, useScreenKeyboard } from './useScreenKeyboard';

export interface SkinsScreenProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onSelectSkin: (skinId: string) => void;
  onBack: () => void;
}

export const SkinsScreen: React.FC<SkinsScreenProps> = ({
  save,
  isEnglish,
  onSelectSkin,
  onBack,
}) => {
  const s = strings();
  const [elapsed, setElapsed] = useState(0);
  useScreenKeyboard({ onBack });

  useEffect(() => {
    const id = window.setInterval(() => setElapsed((t) => t + 0.1), 100);
    return () => window.clearInterval(id);
  }, []);

  const collectedCount = save.collectedItemIds.length;
  const unlockedTotal = DOMINIK_SKINS.filter((sk) => isSkinUnlocked(sk, collectedCount)).length;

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
              className="font-arcade text-[#E0BDFF]"
              style={{ fontSize: 'clamp(1rem, 2.3vw, 1.38rem)' }}
            >
              {s.skinsTitle}
            </h1>
            <PipapDevBadge className="hidden sm:inline-flex" />
            <KeyboardHintBadge className="hidden lg:inline-flex" />
          </div>
          <div
            className="font-body font-bold text-[#FFE875] tabular-nums"
            style={{ fontSize: 'clamp(0.84rem, 1.4vw, 1rem)' }}
          >
            {s.skinsUnlockedCount}: {unlockedTotal}/{DOMINIK_SKINS.length} · {collectedCount}{' '}
            {isEnglish ? 'relics' : 'relikvií'}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-5">
            {DOMINIK_SKINS.map((spec) => {
              const unlocked = isSkinUnlocked(spec, collectedCount);
              const active = save.selectedSkinId === spec.id;
              return (
                <div
                  key={spec.id}
                  className={`flex flex-col justify-between rounded-2xl border-2 p-3 transition ${
                    active
                      ? 'border-[#39E75F] bg-[#0D2620]/92 shadow-[0_0_16px_rgba(57,231,95,0.2)]'
                      : unlocked
                        ? 'border-[#35547A] bg-[#0D1B2A]/92 hover:border-[#00E5FF]'
                        : 'border-[#22354E] bg-[#0A131E]/82 opacity-75'
                  }`}
                >
                  <div className="flex flex-col items-center text-center">
                    <span
                      className="font-body text-xs font-bold"
                      style={{ color: spec.primaryColorHex }}
                    >
                      {isEnglish ? spec.tierLabelEn : spec.tierLabelCz}
                    </span>
                    <div className={`my-1.5 ${unlocked ? '' : 'grayscale opacity-50'}`}>
                      <DominikSpriteCanvas
                        skin={spec.id}
                        elapsedSeconds={elapsed}
                        actionState={active ? PlayerActionState.RUNNING : PlayerActionState.IDLE}
                        size={74}
                      />
                    </div>
                    <h2
                      className="font-body font-extrabold leading-tight text-[#F4F8FF]"
                      style={{ fontSize: 'clamp(0.88rem, 1.35vw, 1.02rem)' }}
                    >
                      {isEnglish ? spec.titleEn : spec.titleCz}
                    </h2>
                    <p
                      className="mt-1 font-body leading-snug text-[#CBE8FF]"
                      style={{ fontSize: 'clamp(0.78rem, 1.15vw, 0.9rem)' }}
                    >
                      {isEnglish ? spec.subtitleEn : spec.subtitleCz}
                    </p>
                  </div>

                  <div className="mt-2.5">
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => onSelectSkin(spec.id)}
                        className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 py-1.5 font-body text-sm font-bold transition ${
                          active
                            ? 'border-[#39E75F] bg-[#39E75F]/20 text-[#7DFF9C]'
                            : 'border-[#00E5FF]/65 bg-[#00E5FF]/15 text-[#5CEEFF] hover:bg-[#00E5FF]/25'
                        }`}
                      >
                        {active && <Check className="h-4 w-4" />}
                        {active ? s.skinsActiveButton : s.skinsSelectButton}
                      </button>
                    ) : (
                      <div className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#35547A] bg-[#16263A]/70 py-1.5 font-body text-sm font-semibold text-[#9BB2CE]">
                        <Lock className="h-3.5 w-3.5" />
                        {spec.requiredCollectibles} {isEnglish ? 'relics' : 'rel.'}
                      </div>
                    )}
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
