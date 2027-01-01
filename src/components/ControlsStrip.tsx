import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, ArrowUp, Hand, Pause } from 'lucide-react';
import { GameLocale } from '../i18n/locale';

export interface ControlsStripProps {
  isEnglish: boolean;
  variant?: 'menu' | 'gameplay';
  /** Auto-hide duration in ms for non-blocking gameplay hint (e.g. 8000 on world_1) */
  autoHideMs?: number;
  resetKey?: string;
}

function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  });
  useEffect(() => {
    const mq = window.matchMedia?.('(pointer: coarse)');
    if (!mq) return;
    const update = () => setIsTouch(mq.matches || navigator.maxTouchPoints > 0);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);
  return isTouch;
}

export const ControlsStrip: React.FC<ControlsStripProps> = ({
  isEnglish,
  variant = 'menu',
  autoHideMs = 7000,
  resetKey,
}) => {
  const isTouch = useIsTouchDevice();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (variant !== 'gameplay') return;
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), autoHideMs);
    return () => window.clearTimeout(t);
  }, [variant, autoHideMs, resetKey]);

  const items = [
    {
      icon: <ArrowLeftRight className="h-4 w-4 shrink-0 text-[#5CEEFF] sm:h-5 sm:w-5" />,
      label: isEnglish ? 'Move' : 'Pohyb',
      keyHint: isTouch ? '◀ ▶' : '← → / A, D',
    },
    {
      icon: <ArrowUp className="h-4 w-4 shrink-0 text-[#7DFF9C] sm:h-5 sm:w-5" />,
      label: isEnglish ? 'Jump (2×)' : 'Skok (2×)',
      keyHint: isTouch ? (isEnglish ? 'Tap 2×' : 'Klepni 2×') : isEnglish ? 'W / Space' : 'W / Mezerník',
    },
    {
      icon: <Hand className="h-4 w-4 shrink-0 text-[#FFE875] sm:h-5 sm:w-5" />,
      label: isEnglish ? 'SLAP!' : 'PLÁC!',
      keyHint: isTouch ? (isEnglish ? 'Hand btn' : 'Ikona ruky') : 'F / Enter',
    },
    {
      icon: <Pause className="h-4 w-4 shrink-0 text-[#D8ECFF] sm:h-5 sm:w-5" />,
      label: isEnglish ? 'Pause' : 'Pauza',
      keyHint: isTouch ? (isEnglish ? 'Top right' : 'Vpravo nahoře') : 'P / Esc',
    },
  ];

  if (variant === 'gameplay') {
    if (!visible) return null;
    return (
      <div
        className="pointer-events-none fixed inset-x-0 z-20 flex justify-center px-2 transition-opacity duration-700"
        style={{
          top: 'calc(max(0.25rem, env(safe-area-inset-top)) + 2.35rem)',
        }}
        aria-live="polite"
      >
        <div className="hud-pill flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl px-3 py-1.5 text-center shadow-md">
          {items.map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-1 font-body text-[12px] font-bold whitespace-nowrap sm:text-[13px]"
            >
              {item.icon}
              <span>{item.label}</span>
              <span className="rounded border border-white/25 bg-black/30 px-1.5 py-0.5 text-[11px] font-extrabold text-[#FFE875]">
                {item.keyHint}
              </span>
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className="grid w-full grid-cols-2 gap-1.5 rounded-xl border border-[#35547A] bg-[#0B1726]/86 p-2 sm:grid-cols-4"
      aria-label={GameLocale.tr('Ovládání hry', 'Game controls')}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="flex min-w-0 items-center gap-2 rounded-lg bg-[#16263A]/80 px-2.5 py-1.5"
        >
          {item.icon}
          <div className="flex min-w-0 flex-col leading-tight text-left">
            <span className="truncate font-body text-[14px] font-extrabold text-[#F4F8FF] sm:text-[15px]">
              {item.label}
            </span>
            <span className="truncate font-body text-[12px] font-bold text-[#FFE875] sm:text-[13px]">
              {item.keyHint}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
