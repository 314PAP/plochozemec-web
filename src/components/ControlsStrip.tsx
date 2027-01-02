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
      icon: <ArrowLeftRight className="fluid-icon-sm text-[#5CEEFF]" />,
      label: isEnglish ? 'Move' : 'Pohyb',
      keyHint: isTouch ? '◀ ▶' : '← → / A, D',
    },
    {
      icon: <ArrowUp className="fluid-icon-sm text-[#7DFF9C]" />,
      label: isEnglish ? 'Jump (2×)' : 'Skok (2×)',
      keyHint: isTouch ? (isEnglish ? 'Tap 2×' : 'Klepni 2×') : isEnglish ? 'W / Space' : 'W / Mezerník',
    },
    {
      icon: <Hand className="fluid-icon-sm text-[#FFE875]" />,
      label: isEnglish ? 'SLAP!' : 'PLÁC!',
      keyHint: isTouch ? (isEnglish ? 'Hand btn' : 'Ikona ruky') : 'F / Enter',
    },
    {
      icon: <Pause className="fluid-icon-sm text-[#D8ECFF]" />,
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
          top: 'var(--hud-offset-top, calc(max(0.25rem, env(safe-area-inset-top)) + 2.35rem))',
        }}
        aria-live="polite"
      >
        <div
          className="hud-pill flex max-w-full flex-wrap items-center justify-center rounded-2xl text-center shadow-md"
          style={{
            gap: 'var(--ui-gap-sm) var(--ui-gap)',
            padding: 'var(--ui-pad-sm) var(--ui-pad)',
          }}
        >
          {items.map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-1 font-body font-bold whitespace-nowrap"
              style={{ fontSize: 'var(--ui-text-xs)' }}
            >
              {item.icon}
              <span>{item.label}</span>
              <span className="rounded border border-white/25 bg-black/30 px-1.5 py-0.5 font-extrabold text-[#FFE875]">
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
      className="fluid-controls-grid fluid-controls-compact rounded-xl border border-[#35547A] bg-[#0B1726]/88"
      style={{ padding: 'var(--ui-pad-sm)' }}
      aria-label={GameLocale.tr('Ovládání hry', 'Game controls')}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="fluid-ctrl-cell flex min-w-0 items-center rounded-lg bg-[#16263A]/85"
          style={{
            gap: 'var(--ui-gap-sm)',
            padding: 'clamp(3px, 0.7dvh, 7px) clamp(5px, 1dvw, 10px)',
          }}
        >
          {item.icon}
          <div className="fluid-ctrl-line flex min-w-0 flex-col leading-tight text-left">
            <span
              className="truncate font-body font-extrabold text-[#F4F8FF]"
              style={{ fontSize: 'var(--ui-text-sm)' }}
            >
              {item.label}
            </span>
            <span
              className="fluid-ctrl-sub truncate font-body font-bold text-[#FFE875]"
              style={{ fontSize: 'var(--ui-text-xs)' }}
            >
              {item.keyHint}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
