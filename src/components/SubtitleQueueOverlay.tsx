import React from 'react';
import { X } from 'lucide-react';
import { GameLocale } from '../i18n/locale';
import type { SubtitleQueueItem } from '../screens/useSubtitleQueue';

export interface SubtitleQueueOverlayProps {
  item: SubtitleQueueItem | null;
  visible: boolean;
  queuedCount: number;
  activeKey: number;
  onDismiss: () => void;
  compact?: boolean;
}

export const SubtitleQueueOverlay: React.FC<SubtitleQueueOverlayProps> = ({
  item,
  visible,
  queuedCount,
  activeKey,
  onDismiss,
  compact = false,
}) => {
  if (!item) return null;

  if (compact) {
    return (
      <div className="pointer-events-auto mx-auto mt-0.5 max-w-[min(86vw,34rem)] px-1">
        <button
          type="button"
          onClick={onDismiss}
          className={`relative flex w-full cursor-pointer items-center gap-2 overflow-hidden rounded-xl border bg-[#060E1B]/86 px-3 py-1 pr-7 text-left backdrop-blur-sm transition-all duration-250 ${
            visible ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0'
          }`}
          style={{ borderColor: `${item.accent}AA` }}
        >
          <span
            className="truncate font-body text-xs font-bold text-[#F4F8FF] sm:text-sm"
            style={{ color: item.body ? '#F4F8FF' : item.accent }}
          >
            {item.body || item.title}
          </span>
          <X className="absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#CBE8FF]" />
        </button>
      </div>
    );
  }

  return (
    <div className="pointer-events-auto mx-auto mt-1.5 max-w-[min(96vw,58rem)] px-1.5">
      <button
        type="button"
        onClick={onDismiss}
        title={GameLocale.tr('Klepni nebo stiskni H pro přeskočení', 'Tap or press H to dismiss')}
        className={`relative w-full cursor-pointer overflow-hidden rounded-2xl border-2 bg-[#040B16]/96 px-5 py-3 pr-12 text-left shadow-[0_16px_44px_rgba(0,0,0,0.68)] backdrop-blur-lg transition-all duration-300 ${
          visible ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
        }`}
        style={{ borderColor: item.accent }}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          {item.title && (
            <span
              className="font-arcade leading-tight tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]"
              style={{ color: item.accent, fontSize: 'clamp(1rem, 2.05vw, 1.42rem)' }}
            >
              {item.title}
            </span>
          )}
          {queuedCount > 0 && (
            <span className="rounded-lg border border-white/30 bg-white/12 px-2 py-0.5 font-body text-sm font-bold text-[#E6F2FF] tabular-nums">
              +{queuedCount}
            </span>
          )}
          <span className="ml-auto hidden font-body text-xs font-bold text-[#A6C8EB] md:inline">
            {GameLocale.tr('[H] přeskočit', '[H] skip')}
          </span>
        </div>
        {item.body && (
          <p
            className="mt-1.5 font-body font-bold leading-snug text-[#FFFFFF] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
            style={{ fontSize: 'clamp(1.1rem, 2.25vw, 1.56rem)' }}
          >
            {item.body}
          </p>
        )}

        <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/12 text-[#E6F2FF]">
          <X className="h-4 w-4" />
        </span>

        {/* Smooth countdown bar */}
        <span className="absolute inset-x-0 bottom-0 h-1.5 bg-white/12">
          <span
            key={`${item.id}_${activeKey}`}
            className="block h-full subtitle-progress"
            style={{
              backgroundColor: item.accent,
              animationDuration: `${item.durationMs}ms`,
            }}
          />
        </span>
      </button>
    </div>
  );
};
