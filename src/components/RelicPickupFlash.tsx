import React from 'react';

export interface RelicFlashData {
  id: number;
  icon: string;
  name: string;
}

export interface RelicPickupFlashProps {
  flash: RelicFlashData | null;
}

/** Tiny non-blocking auto-fading icon + name flash below HUD on story relic pickup (no facts, no click). */
export const RelicPickupFlash: React.FC<RelicPickupFlashProps> = ({ flash }) => {
  if (!flash) return null;

  return (
    <div
      key={flash.id}
      className="pointer-events-none fixed left-1/2 z-20 -translate-x-1/2"
      style={{ top: 'calc(max(6px, env(safe-area-inset-top)) + clamp(38px, 6.5dvh, 48px))' }}
    >
      <div
        className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD600]/80 bg-[#0A1320]/86 px-3 py-1 font-body font-extrabold text-[#FFE875] shadow-md backdrop-blur-sm"
        style={{ fontSize: 'var(--ui-text-sm)' }}
      >
        <span aria-hidden="true">{flash.icon}</span>
        <span className="truncate">{flash.name}</span>
      </div>
    </div>
  );
};
