import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Lock } from 'lucide-react';
import { PipapDevBadge, RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import { DominikSpriteCanvas } from '../game/graphics/DominikRenderer';
import { DOMINIK_SKINS, isSkinUnlocked, strings } from '../i18n/locale';
import { GameProgressSave, PlayerActionState } from '../types/game';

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

  useEffect(() => {
    const id = window.setInterval(() => setElapsed((t) => t + 0.1), 100);
    return () => window.clearInterval(id);
  }, []);

  const collectedCount = save.collectedItemIds.length;
  const unlockedTotal = DOMINIK_SKINS.filter((sk) => isSkinUnlocked(sk, collectedCount)).length;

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
              className="font-arcade text-[#D2A8FF]"
              style={{ fontSize: 'clamp(0.68rem, 2vh, 0.98rem)' }}
            >
              {s.skinsTitle}
            </h1>
            <PipapDevBadge className="hidden sm:inline-flex" />
          </div>
          <div
            className="font-arcade text-[#FFD600]"
            style={{ fontSize: 'clamp(0.5rem, 1.3vh, 0.66rem)' }}
          >
            {s.skinsUnlockedCount}: {unlockedTotal}/{DOMINIK_SKINS.length} • ({collectedCount}{' '}
            {isEnglish ? 'relics' : 'relikvií'})
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-5">
            {DOMINIK_SKINS.map((spec) => {
              const unlocked = isSkinUnlocked(spec, collectedCount);
              const active = save.selectedSkinId === spec.id;
              return (
                <div
                  key={spec.id}
                  className={`flex flex-col justify-between rounded-2xl border-2 p-2.5 transition ${
                    active
                      ? 'border-[#39E75F] bg-[#0D2620]/90 shadow-[0_0_16px_rgba(57,231,95,0.2)]'
                      : unlocked
                        ? 'border-[#2B4466] bg-[#0D1B2A]/90 hover:border-[#00E5FF]'
                        : 'border-[#1F314A] bg-[#0A131E]/80 opacity-70'
                  }`}
                >
                  <div className="flex flex-col items-center text-center">
                    <span
                      className="rounded px-1.5 py-0.5 font-arcade text-[0.46rem]"
                      style={{
                        backgroundColor: `${spec.primaryColorHex}22`,
                        color: spec.primaryColorHex,
                      }}
                    >
                      {isEnglish ? spec.tierLabelEn : spec.tierLabelCz}
                    </span>
                    <div className={`my-1 ${unlocked ? '' : 'grayscale opacity-50'}`}>
                      <DominikSpriteCanvas
                        skin={spec.id}
                        elapsedSeconds={elapsed}
                        actionState={active ? PlayerActionState.RUNNING : PlayerActionState.IDLE}
                        size={62}
                      />
                    </div>
                    <h2
                      className="font-arcade leading-tight text-[#F4F8FF]"
                      style={{ fontSize: 'clamp(0.46rem, 1.2vh, 0.6rem)' }}
                    >
                      {isEnglish ? spec.titleEn : spec.titleCz}
                    </h2>
                    <p
                      className="mt-0.5 text-[#A8E6FF]/80 leading-tight"
                      style={{ fontSize: 'clamp(0.55rem, 1.2vh, 0.66rem)' }}
                    >
                      {isEnglish ? spec.subtitleEn : spec.subtitleCz}
                    </p>
                  </div>

                  <div className="mt-2">
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => onSelectSkin(spec.id)}
                        className={`flex w-full cursor-pointer items-center justify-center gap-1 rounded-xl border py-1 font-arcade transition ${
                          active
                            ? 'border-[#39E75F] bg-[#39E75F]/20 text-[#39E75F]'
                            : 'border-[#00E5FF]/60 bg-[#00E5FF]/15 text-[#00E5FF] hover:bg-[#00E5FF]/25'
                        }`}
                        style={{ fontSize: 'clamp(0.46rem, 1.15vh, 0.58rem)' }}
                      >
                        {active && <Check className="h-3 w-3" />}
                        {active ? s.skinsActiveButton : s.skinsSelectButton}
                      </button>
                    ) : (
                      <div
                        className="flex w-full items-center justify-center gap-1 rounded-xl border border-[#2B4466] bg-[#16263A]/60 py-1 font-arcade text-[#7D97B8]"
                        style={{ fontSize: 'clamp(0.44rem, 1.1vh, 0.55rem)' }}
                      >
                        <Lock className="h-3 w-3" />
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
