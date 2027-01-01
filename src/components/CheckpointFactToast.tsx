import React from 'react';

export interface StoryToastData {
  id: number;
  icon: string;
  label: string;
  text: string;
  accent: string;
}

export interface CheckpointFactToastProps {
  toast: StoryToastData | null;
}

export const CheckpointFactToast: React.FC<CheckpointFactToastProps> = ({ toast }) => {
  if (!toast) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-20 flex justify-center px-3"
      style={{ top: 'calc(var(--ui-safe-top) + 2.45rem)' }}
      aria-live="polite"
    >
      <div
        className="flex max-w-xl items-center gap-2 rounded-xl border-2 bg-[#08121E]/88 shadow-lg backdrop-blur-sm"
        style={{
          borderColor: toast.accent,
          padding: 'var(--ui-pad-sm) var(--ui-pad)',
        }}
      >
        <span className="shrink-0 leading-none" style={{ fontSize: 'var(--ui-text-lg)' }} aria-hidden="true">
          {toast.icon}
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <span
            className="mr-1.5 font-body font-extrabold uppercase tracking-wide"
            style={{ color: toast.accent, fontSize: 'var(--ui-text-xs)' }}
          >
            {toast.label}:
          </span>
          <span
            className="line-clamp-2 font-body font-semibold text-[#F2F8FF]"
            style={{ fontSize: 'var(--ui-text-sm)' }}
          >
            {toast.text}
          </span>
        </div>
      </div>
    </div>
  );
};
