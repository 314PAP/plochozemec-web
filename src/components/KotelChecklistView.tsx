import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { getKotelCategoryLabel, KotelCard } from '../data/kotelStoryData';

export interface KotelChecklistViewProps {
  cards: KotelCard[];
  readSet: Set<string>;
  activeIndex: number;
  isEnglish: boolean;
  onPickCard: (index: number) => void;
}

export const KotelChecklistView: React.FC<KotelChecklistViewProps> = ({
  cards,
  readSet,
  activeIndex,
  isEnglish,
  onPickCard,
}) => (
  <div className="ui-panel flex min-h-0 flex-1 flex-col overflow-hidden p-2.5 sm:p-3">
    <div className="mb-2 flex shrink-0 items-center justify-between gap-2">
      <h2 className="font-body text-[17px] font-extrabold text-[#FFE875]">
        {isEnglish ? 'Viewpoint Checklist' : 'Přehled objevených pohledů'}
      </h2>
      <span className="font-arcade text-[14px] text-[#7DFF9C] tabular-nums">
        {readSet.size}/{cards.length}
      </span>
    </div>
    <div className="ui-scroll pr-1">
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card, idx) => {
          const isRead = readSet.has(card.id);
          const isCurrent = idx === activeIndex;
          const title = isEnglish ? card.en.title : card.cs.title;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onPickCard(idx)}
              className={`flex min-h-[56px] cursor-pointer items-center gap-2 rounded-xl border-2 px-3 py-2 text-left transition ${
                isCurrent
                  ? 'border-[#00E5FF] bg-[#00E5FF]/20 text-[#F4F8FF]'
                  : isRead
                    ? 'border-[#39E75F]/65 bg-[#0B2A1A]/75 text-[#E6F2FF]'
                    : 'border-[#35547A] bg-[#122235]/90 text-[#D8ECFF] hover:border-[#00E5FF]'
              }`}
            >
              {isRead ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#7DFF9C]" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 opacity-50" />
              )}
              <div className="flex min-w-0 flex-col leading-tight">
                <span className="truncate font-body text-[15px] font-bold">{title}</span>
                <span className="truncate font-body text-[12px] font-semibold" style={{ color: card.accent }}>
                  {getKotelCategoryLabel(card.category, isEnglish)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  </div>
);
