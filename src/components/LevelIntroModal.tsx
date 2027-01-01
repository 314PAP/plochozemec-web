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
  title, introText, goalText, isBoss, onStart,
}) => {
  const accent = isBoss ? '#FF4D7A' : '#00E5FF';
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#040912]/82 p-2 backdrop-blur-sm">
      <div className="glass-panel fluid-modal-card screen-enter border-2 text-center shadow-2xl" style={{ borderColor: accent }}>
        <div className="ui-scroll flex flex-col items-center pr-0.5" style={{ gap: 'var(--ui-gap)' }}>
          <div
            className="inline-flex items-center rounded-lg border px-2.5 py-0.5 font-body font-extrabold uppercase tracking-wider"
            style={{ borderColor: `${accent}88`, color: accent, backgroundColor: `${accent}20`, fontSize: 'var(--ui-text-xs)' }}
          >
            {isBoss ? GameLocale.tr('Boss souboj', 'Boss battle') : GameLocale.tr('Nová úroveň', 'New stage')}
          </div>
          <h2 className="font-arcade leading-tight text-[#FFFFFF]" style={{ fontSize: 'var(--ui-text-lg)' }}>
            {title}
          </h2>
          <p className="font-body font-semibold leading-snug text-[#F2F8FF]" style={{ fontSize: 'var(--ui-text-md)' }}>
            {introText}
          </p>
          <div
            className="w-full rounded-xl border border-[#FFD600]/65 bg-[#1B1608]/88 font-body font-bold text-[#FFF08A]"
            style={{ padding: 'var(--ui-pad-sm) var(--ui-pad)', fontSize: 'var(--ui-text-sm)' }}
          >
            {goalText}
          </div>
        </div>

        <button
          type="button"
          autoFocus
          onClick={onStart}
          className="fluid-btn-lg btn-press inline-flex w-full shrink-0 cursor-pointer items-center justify-center border-2 border-[#39E75F] bg-gradient-to-r from-[#1FA94B] to-[#39E75F] font-body font-extrabold text-[#06130B] hover:brightness-110"
        >
          <Play className="fluid-icon fill-current" />
          <span>{GameLocale.tr('HRÁT ÚROVEŇ', 'PLAY STAGE')}</span>
        </button>

        <p className="fluid-sub-opt shrink-0 font-body font-semibold text-[#CBE8FF]" style={{ fontSize: 'var(--ui-text-xs)' }}>
          {GameLocale.tr('Mezerník / Enter = pokračovat', 'Space / Enter = continue')}
        </p>
      </div>
    </div>
  );
};
