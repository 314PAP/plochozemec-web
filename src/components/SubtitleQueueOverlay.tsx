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
}

export const SubtitleQueueOverlay: React.FC<SubtitleQueueOverlayProps> = ({
  item,
  visible,
  queuedCount,
  activeKey,
  onDismiss,
}) => {
  if (!item) return null;

  return (
    <div className="pointer-events-auto mx-auto mt-1 max-w-[min(94vw,46rem)] px-1">
      <button
        type="button"
        onClick={onDismiss}
        title={GameLocale.tr('Klepni pro přeskočení', 'Tap to dismiss')}
        className={`relative w-full cursor-pointer overflow-hidden rounded-2xl border-2 bg-[#07111E]/94 px-4 py-2.5 pr-10 text-left shadow-[0_12px_34px_rgba(0,0,0,0.52)] backdrop-blur-md transition-all duration-300 ${
          visible ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
        }`}
        style={{ borderColor: item.accent }}
      >
        <div className="flex flex-wrap items-center gap-2">
          {item.title && (
            <span
              className="font-arcade leading-tight"
              style={{ color: item.accent, fontSize: 'clamp(0.84rem, 1.85vw, 1.08rem)' }}
            >
              {item.title}
            </span>
          )}
          {queuedCount > 0 && (
            <span className="rounded-full border border-white/25 bg-white/10 px-2 py-0.5 font-body text-xs font-bold text-[#D8ECFF] tabular-nums">
              +{queuedCount}
            </span>
          )}
        </div>
        {item.body && (
          <p
            className="mt-1 font-body font-semibold leading-snug text-[#F5FAFF]"
            style={{ fontSize: 'clamp(0.92rem, 1.7vw, 1.12rem)' }}
          >
            {item.body}
          </p>
        )}

        <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-[#CBE8FF]">
          <X className="h-3.5 w-3.5" />
        </span>

        {/* Smooth countdown bar */}
        <span className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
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
