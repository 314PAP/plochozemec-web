import React from 'react';
import { Play } from 'lucide-react';
import { GameLocale } from '../i18n/locale';

export interface LevelIntroModalProps {
  title: string;
  introText: string;
  goalText: string;
  isBoss: boolean;
  onStart: () => void;
}

export const LevelIntroModal: React.FC<LevelIntroModalProps> = ({
  title,
  introText,
  goalText,
  isBoss,
  onStart,
}) => {
  const accent = isBoss ? '#FF4D7A' : '#00E5FF';
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#040912]/82 p-2.5 backdrop-blur-sm">
      <div
        className="glass-panel ui-modal-card screen-enter rounded-2xl border-2 p-4 text-center shadow-2xl sm:p-5"
        style={{ borderColor: accent }}
      >
        <div className="ui-scroll flex flex-col items-center gap-2 pr-0.5">
          <div
            className="inline-flex items-center rounded-lg border px-3 py-0.5 font-body text-xs font-extrabold uppercase tracking-wider"
            style={{ borderColor: `${accent}88`, color: accent, backgroundColor: `${accent}20` }}
          >
            {isBoss ? GameLocale.tr('Boss souboj', 'Boss battle') : GameLocale.tr('Nová úroveň', 'New stage')}
          </div>

          <h2 className="font-arcade leading-tight text-[#FFFFFF]" style={{ fontSize: 'clamp(1rem, 2.6vw, 1.55rem)' }}>
            {title}
          </h2>

          <p className="font-body font-semibold leading-snug text-[#F2F8FF]" style={{ fontSize: 'clamp(0.9rem, 1.6vw, 1.18rem)' }}>
            {introText}
          </p>

          <div
            className="w-full rounded-xl border border-[#FFD600]/65 bg-[#1B1608]/88 px-3 py-2 font-body font-bold text-[#FFF08A]"
            style={{ fontSize: 'clamp(0.86rem, 1.45vw, 1.05rem)' }}
          >
            {goalText}
          </div>
        </div>

        <button
          type="button"
          autoFocus
          onClick={onStart}
          className="btn-press ui-btn-min mt-3 inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-gradient-to-r from-[#1FA94B] to-[#39E75F] py-2.5 font-body text-base font-extrabold text-[#06130B] hover:brightness-110"
        >
          <Play className="h-5 w-5 fill-current" />
          {GameLocale.tr('HRÁT ÚROVEŇ', 'PLAY STAGE')}
        </button>

        <p className="mt-1.5 hidden shrink-0 font-body text-xs font-semibold text-[#CBE8FF] md:block">
          {GameLocale.tr('Mezerník / Enter = pokračovat', 'Space / Enter = continue')}
        </p>
      </div>
    </div>
  );
};
