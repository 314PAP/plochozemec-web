import React from 'react';
import { CheckCircle2, Eye, HelpCircle, HeartHandshake, MessageSquare, User } from 'lucide-react';
import { getKotelKindLabel, KotelCard } from '../data/kotelStoryData';

export interface KotelCardViewProps {
  card: KotelCard;
  isEnglish: boolean;
  isRead: boolean;
}

export const KotelCardView: React.FC<KotelCardViewProps> = ({
  card,
  isEnglish,
  isRead,
}) => {
  const t = isEnglish ? card.en : card.cs;
  const kindLabel = getKotelKindLabel(card.kind, isEnglish);

  return (
    <article
      className="ui-panel flex min-h-0 flex-1 flex-col justify-between overflow-hidden p-3 sm:p-4"
      style={{ borderColor: `${card.accent}BB` }}
    >
      {/* Title + epistemic badge + who says it */}
      <div className="shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span
              className="rounded-lg border px-2 py-0.5 font-body text-[12px] font-extrabold uppercase tracking-wide sm:text-[13px]"
              style={{ borderColor: card.accent, color: card.accent }}
            >
              {kindLabel}
            </span>
            {isRead && (
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#39E75F]/70 bg-[#39E75F]/16 px-2 py-0.5 font-body text-[12px] font-bold text-[#7DFF9C]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isEnglish ? 'Read' : 'Přečteno'}
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 font-body text-[13px] font-bold text-[#CBE8FF] sm:text-[14px]">
            <User className="h-3.5 w-3.5 shrink-0" style={{ color: card.accent }} />
            <span className="truncate">{t.who}</span>
          </span>
        </div>

        <h2
          className="mt-1 font-arcade leading-snug"
          style={{ color: card.accent, fontSize: 'clamp(1rem, 2.35vw, 1.38rem)' }}
        >
          {t.title}
        </h2>
      </div>

      {/* 4 concise structured slots: Claim / Why / What to check / Takeaway (no scroll!) */}
      <div className="mt-2 grid flex-1 grid-cols-1 content-center gap-1.5 sm:grid-cols-2 sm:gap-2.5">
        <div className="rounded-xl border border-[#35547A]/80 bg-[#122235]/88 px-3 py-2">
          <div className="flex items-center gap-1.5 font-body text-[12px] font-extrabold uppercase tracking-wide text-[#5CEEFF] sm:text-[13px]">
            <MessageSquare className="h-3.5 w-3.5 shrink-0" />
            {isEnglish ? 'Claim' : 'Tvrzení'}
          </div>
          <p className="mt-0.5 font-body text-[15px] font-bold leading-snug text-[#F4F8FF] sm:text-[17px]">
            {t.claim}
          </p>
        </div>

        <div className="rounded-xl border border-[#35547A]/80 bg-[#122235]/88 px-3 py-2">
          <div className="flex items-center gap-1.5 font-body text-[12px] font-extrabold uppercase tracking-wide text-[#FFE875] sm:text-[13px]">
            <HelpCircle className="h-3.5 w-3.5 shrink-0" />
            {isEnglish ? 'Why they think it' : 'Proč si to myslí'}
          </div>
          <p className="mt-0.5 font-body text-[15px] font-semibold leading-snug text-[#E6F2FF] sm:text-[16px]">
            {t.why}
          </p>
        </div>

        <div className="rounded-xl border border-[#35547A]/80 bg-[#122235]/88 px-3 py-2">
          <div className="flex items-center gap-1.5 font-body text-[12px] font-extrabold uppercase tracking-wide text-[#E0BDFF] sm:text-[13px]">
            <Eye className="h-3.5 w-3.5 shrink-0" />
            {isEnglish ? 'What to check' : 'Co ověřit'}
          </div>
          <p className="mt-0.5 font-body text-[15px] font-semibold leading-snug text-[#E6F2FF] sm:text-[16px]">
            {t.check}
          </p>
        </div>

        <div
          className="rounded-xl border-2 px-3 py-2"
          style={{ borderColor: `${card.accent}88`, backgroundColor: 'rgba(12, 24, 40, 0.9)' }}
        >
          <div
            className="flex items-center gap-1.5 font-body text-[12px] font-extrabold uppercase tracking-wide sm:text-[13px]"
            style={{ color: card.accent }}
          >
            <HeartHandshake className="h-3.5 w-3.5 shrink-0" />
            {isEnglish ? 'Respectful takeaway' : 'Respektující pointa'}
          </div>
          <p className="mt-0.5 font-body text-[15px] font-bold leading-snug text-[#F4F8FF] sm:text-[16px]">
            {t.takeaway}
          </p>
        </div>
      </div>
    </article>
  );
};
