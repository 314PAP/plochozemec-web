import React from 'react';
import { Award, Shirt } from 'lucide-react';
import { GameLocale } from '../i18n/locale';

export interface RunInboxItem {
  id: string;
  kind: 'achievement' | 'skin' | 'note';
  title: string;
  body: string;
  accent: string;
}

export interface CornerIconBadge {
  kind: 'achievement' | 'skin';
  accent: string;
}

export const CornerUnlockIcon: React.FC<{ badge: CornerIconBadge | null }> = ({ badge }) => {
  if (!badge) return null;
  const Icon = badge.kind === 'skin' ? Shirt : Award;
  return (
    <div
      aria-label={
        badge.kind === 'skin'
          ? GameLocale.tr('Nový skin odemčen (detail v menu)', 'New skin unlocked (details in menu)')
          : GameLocale.tr('Úspěch odemčen (detail v menu)', 'Achievement unlocked (details in menu)')
      }
      className="pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-20 flex h-11 w-11 items-center justify-center rounded-full border-2 bg-[#07111F]/92 shadow-[0_6px_22px_rgba(0,0,0,0.55)] screen-enter"
      style={{ borderColor: badge.accent, color: badge.accent }}
    >
      <Icon className="h-5 w-5" />
    </div>
  );
};

export const BossWarningPill: React.FC<{ visible: boolean; text: string }> = ({ visible, text }) => {
  if (!visible) return null;
  return (
    <div className="pointer-events-none mx-auto mt-1 inline-flex items-center gap-2 rounded-xl border-2 border-[#FF9F1C] bg-[#241006]/92 px-3.5 py-1 font-arcade text-[#FFE875] shadow-[0_8px_24px_rgba(0,0,0,0.55)]"
      style={{ fontSize: 'clamp(0.78rem, 1.5vw, 1.02rem)' }}
    >
      {text}
    </div>
  );
};

export const RunInboxList: React.FC<{ items: RunInboxItem[]; maxItems?: number }> = ({
  items,
  maxItems = 4,
}) => {
  if (items.length === 0) return null;
  const shown = items.slice(-maxItems).reverse();
  return (
    <div className="mt-3 space-y-1.5 text-left">
      <div className="font-body text-xs font-extrabold uppercase tracking-wider text-[#A8E6FF]">
        {GameLocale.tr('Odemčeno a poznámky z kola', 'Unlocked & notes from this run')}
      </div>
      {shown.map((item) => (
        <div
          key={item.id}
          className="rounded-xl border bg-[#0C1828]/92 px-3 py-2"
          style={{ borderColor: `${item.accent}88` }}
        >
          <div className="font-body text-sm font-extrabold leading-tight" style={{ color: item.accent }}>
            {item.title}
          </div>
          {item.body && (
            <div className="mt-0.5 font-body text-sm font-medium leading-snug text-[#EAF4FF]">
              {item.body}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export function isShortNumericOrTag(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  if (t.length <= 10 && !/[.!?]/.test(t)) return true;
  if (/^[+\-×x]?\d+/.test(t) && t.length <= 14) return true;
  return false;
}

export function isBossAlertBanner(title: string | null | undefined): boolean {
  if (!title) return false;
  const up = title.toUpperCase();
  return up.includes('BOSS') || up.includes('ARÉNA') || up.includes('ARENA') || up.includes('VAROVÁNÍ') || up.includes('WARNING');
}
