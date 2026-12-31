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
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#050A12]/78 p-4 backdrop-blur-md">
      <div
        className="glass-panel screen-enter w-full max-w-xl rounded-3xl border-2 p-5 text-center shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
        style={{ borderColor: accent }}
      >
        <div
          className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-body text-xs font-extrabold uppercase tracking-wider"
          style={{
            borderColor: `${accent}88`,
            color: accent,
            backgroundColor: `${accent}1A`,
          }}
        >
          {isBoss
            ? GameLocale.tr('Souboj s bossem', 'Boss battle')
            : GameLocale.tr('Nová úroveň', 'New stage')}
        </div>

        <h2
          className="mt-3 font-arcade leading-tight text-[#F8FBFF]"
          style={{ fontSize: 'clamp(1.1rem, 2.7vw, 1.55rem)' }}
        >
          {title}
        </h2>

        <p
          className="mt-3 font-body font-medium leading-relaxed text-[#E8F3FF]"
          style={{ fontSize: 'clamp(0.95rem, 1.65vw, 1.16rem)' }}
        >
          {introText}
        </p>

        <div className="mt-3 rounded-2xl border border-[#FFD600]/45 bg-[#1C180B]/70 px-4 py-2 font-body font-bold text-[#FFE875]" style={{ fontSize: 'clamp(0.86rem, 1.45vw, 1.02rem)' }}>
          {goalText}
        </div>

        <button
          type="button"
          autoFocus
          onClick={onStart}
          className="btn-press mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-2 border-[#39E75F] bg-gradient-to-r from-[#1FA94B] to-[#39E75F] py-3 font-body font-extrabold text-[#06130B] shadow-[0_10px_28px_rgba(57,231,95,0.32)] hover:brightness-110"
          style={{ fontSize: 'clamp(1rem, 1.8vw, 1.2rem)' }}
        >
          <Play className="h-5 w-5 fill-current" />
          {GameLocale.tr('HRÁT ÚROVEŇ', 'PLAY STAGE')}
        </button>
      </div>
    </div>
  );
};
