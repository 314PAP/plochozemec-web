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
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#040912]/84 p-4 backdrop-blur-md">
      <div
        className="glass-panel screen-enter w-full max-w-2xl rounded-3xl border-2 p-6 text-center shadow-[0_24px_70px_rgba(0,0,0,0.68)]"
        style={{ borderColor: accent }}
      >
        <div
          className="inline-flex items-center gap-2 rounded-lg border px-4 py-1 font-body text-sm font-extrabold uppercase tracking-wider"
          style={{
            borderColor: `${accent}88`,
            color: accent,
            backgroundColor: `${accent}20`,
          }}
        >
          {isBoss
            ? GameLocale.tr('Souboj s bossem', 'Boss battle')
            : GameLocale.tr('Nová úroveň', 'New stage')}
        </div>

        <h2
          className="mt-3.5 font-arcade leading-tight text-[#FFFFFF] drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
          style={{ fontSize: 'clamp(1.25rem, 3.1vw, 1.9rem)' }}
        >
          {title}
        </h2>

        <p
          className="mt-3.5 font-body font-semibold leading-relaxed text-[#F2F8FF]"
          style={{ fontSize: 'clamp(1.1rem, 2.05vw, 1.48rem)' }}
        >
          {introText}
        </p>

        <div
          className="mt-4 rounded-2xl border-2 border-[#FFD600]/60 bg-[#1B1608]/88 px-5 py-2.5 font-body font-extrabold text-[#FFF08A]"
          style={{ fontSize: 'clamp(1rem, 1.8vw, 1.3rem)' }}
        >
          {goalText}
        </div>

        <button
          type="button"
          autoFocus
          onClick={onStart}
          className="btn-press mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-[#39E75F] bg-gradient-to-r from-[#1FA94B] to-[#39E75F] py-3.5 font-body font-extrabold text-[#06130B] shadow-[0_12px_32px_rgba(57,231,95,0.36)] hover:brightness-110"
          style={{ fontSize: 'clamp(1.08rem, 2vw, 1.36rem)' }}
        >
          <Play className="h-5 w-5 fill-current" />
          {GameLocale.tr('HRÁT ÚROVEŇ', 'PLAY STAGE')}
        </button>

        <p
          className="mt-2.5 hidden font-body font-semibold text-[#CBE8FF] md:block"
          style={{ fontSize: 'clamp(0.86rem, 1.3vw, 1.04rem)' }}
        >
          {GameLocale.tr('Mezerník / Enter = pokračovat', 'Space / Enter = continue')}
        </p>
      </div>
    </div>
  );
};
