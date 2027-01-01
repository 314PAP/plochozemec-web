import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckSquare } from 'lucide-react';
import { RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import { KotelCardView } from '../components/KotelCardView';
import { KotelChecklistView } from '../components/KotelChecklistView';
import { KOTEL_CARDS, TOTAL_KOTEL_CARDS } from '../data/kotelStoryData';
import { GameProgressSave } from '../types/game';
import { useScreenKeyboard } from './useScreenKeyboard';

export interface DebateKotelScreenProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onMarkCardRead: (cardId: string) => void;
  onBack: () => void;
}

export const DebateKotelScreen: React.FC<DebateKotelScreenProps> = ({
  save,
  isEnglish,
  onMarkCardRead,
  onBack,
}) => {
  const [index, setIndex] = useState(0);
  const [showChecklist, setShowChecklist] = useState(false);

  const readSet = useMemo(() => new Set(save.readKotelCardIds ?? []), [save.readKotelCardIds]);
  const activeCard = KOTEL_CARDS[Math.max(0, Math.min(KOTEL_CARDS.length - 1, index))];

  // Automatically mark the currently opened card as discovered in per-player progress
  useEffect(() => {
    if (!showChecklist && activeCard && !readSet.has(activeCard.id)) {
      onMarkCardRead(activeCard.id);
    }
  }, [activeCard, showChecklist, readSet, onMarkCardRead]);

  const goPrev = () => {
    setShowChecklist(false);
    setIndex((i) => Math.max(0, i - 1));
  };

  const goNext = () => {
    setShowChecklist(false);
    setIndex((i) => (i < TOTAL_KOTEL_CARDS - 1 ? i + 1 : 0));
  };

  useScreenKeyboard({
    onBack: () => {
      if (showChecklist) setShowChecklist(false);
      else onBack();
    },
    onPrimary: showChecklist ? undefined : goNext,
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showChecklist) return;
      if (e.code === 'ArrowLeft') goPrev();
      else if (e.code === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showChecklist]);

  const pct = Math.round((readSet.size / Math.max(1, TOTAL_KOTEL_CARDS)) * 100);

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell mx-auto flex max-w-5xl flex-col gap-1.5 overflow-hidden">
        {/* Top bar — Back (>=56px) + title + Checklist toggle (>=56px) */}
        <div className="ui-header !p-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="flex min-h-[56px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] px-3 font-body text-[16px] font-extrabold text-[#D8ECFF] hover:border-[#00E5FF]"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>{isEnglish ? 'Back' : 'Zpět'}</span>
            </button>
            <div className="min-w-0 leading-tight">
              <h1
                className="truncate font-arcade text-[#FFE875]"
                style={{ fontSize: 'clamp(0.88rem, 2.2vw, 1.25rem)' }}
              >
                {isEnglish ? 'THE DEBATE KOTEL' : 'KOTEL NÁZORŮ'}
              </h1>
              <div className="flex items-center gap-2 font-body text-[12px] font-bold text-[#CBE8FF] tabular-nums">
                <span>{readSet.size}/{TOTAL_KOTEL_CARDS} ({pct}%)</span>
                <span className="h-1.5 w-16 overflow-hidden rounded-full bg-black/40">
                  <span className="block h-full bg-[#39E75F]" style={{ width: `${pct}%` }} />
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowChecklist((v) => !v)}
            className={`flex min-h-[56px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 px-3 font-body text-[15px] font-extrabold sm:text-[16px] ${
              showChecklist
                ? 'border-[#FFD600] bg-[#FFD600]/22 text-[#FFE875]'
                : 'border-[#00E5FF]/70 bg-[#0D1B2A]/90 text-[#5CEEFF] hover:bg-[#00E5FF]/20'
            }`}
          >
            {showChecklist ? <BookOpen className="h-5 w-5 shrink-0" /> : <CheckSquare className="h-5 w-5 shrink-0" />}
            <span>
              {showChecklist
                ? isEnglish ? 'Card' : 'Karta'
                : isEnglish ? 'Checklist' : 'Seznam'}
            </span>
          </button>
        </div>

        {/* Single card (zero scroll!) or Checklist */}
        {showChecklist ? (
          <KotelChecklistView
            cards={KOTEL_CARDS}
            readSet={readSet}
            activeIndex={index}
            isEnglish={isEnglish}
            onPickCard={(idx) => {
              setIndex(idx);
              setShowChecklist(false);
            }}
          />
        ) : (
          <KotelCardView
            card={activeCard}
            isEnglish={isEnglish}
            isRead={readSet.has(activeCard.id)}
          />
        )}

        {/* Bottom Prev / Counter / Next (>=56px tap targets, plain CZ/EN labels) */}
        <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={index === 0 && !showChecklist}
            className="flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#35547A] bg-[#16263A] px-3 font-body text-[16px] font-extrabold text-[#D8ECFF] hover:border-[#00E5FF] disabled:opacity-40 sm:text-[17px]"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>{isEnglish ? 'Back' : 'Předchozí'}</span>
          </button>

          <span className="px-1 font-arcade text-[14px] text-[#FFE875] tabular-nums sm:text-[16px]">
            {index + 1}/{TOTAL_KOTEL_CARDS}
          </span>

          <button
            type="button"
            onClick={goNext}
            className="flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/22 px-3 font-body text-[16px] font-extrabold text-[#7DFF9C] hover:bg-[#39E75F]/32 sm:text-[17px]"
          >
            <span>
              {index === TOTAL_KOTEL_CARDS - 1
                ? isEnglish ? 'Start over' : 'Od začátku'
                : isEnglish ? 'Next' : 'Další'}
            </span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </RetroArcadeBackdrop>
  );
};
