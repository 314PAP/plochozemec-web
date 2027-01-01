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
      className="hud-pill pointer-events-none fixed right-[max(0.45rem,env(safe-area-inset-right))] top-[calc(max(0.25rem,env(safe-area-inset-top))+2.5rem)] z-20 flex h-8 w-8 items-center justify-center rounded-full shadow-md screen-enter"
      style={{ borderColor: badge.accent, color: badge.accent }}
    >
      <Icon className="h-4 w-4" />
    </div>
  );
};

export const BossWarningPill: React.FC<{ visible: boolean; text: string }> = ({ visible, text }) => {
  if (!visible) return null;
  return (
    <div
      className="hud-pill-boss pointer-events-none mx-auto mt-0.5 inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 font-arcade tracking-wide shadow-md whitespace-nowrap"
      style={{ fontSize: 'clamp(0.68rem, 1.3vw, 0.86rem)' }}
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
