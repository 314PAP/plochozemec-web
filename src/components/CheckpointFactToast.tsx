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
      style={{
        top: 'calc(max(0.25rem, env(safe-area-inset-top)) + 2.55rem)',
      }}
      aria-live="polite"
    >
      <div
        className="flex max-w-xl items-center gap-2 rounded-xl border-2 bg-[#08121E]/88 px-3 py-1.5 shadow-lg backdrop-blur-sm"
        style={{ borderColor: toast.accent }}
      >
        <span className="shrink-0 text-[20px] leading-none" aria-hidden="true">
          {toast.icon}
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <span
            className="mr-1.5 font-body text-[12px] font-extrabold uppercase tracking-wide"
            style={{ color: toast.accent }}
          >
            {toast.label}:
          </span>
          <span className="font-body text-[13px] font-semibold text-[#F2F8FF] sm:text-[14px]">
            {toast.text}
          </span>
        </div>
      </div>
    </div>
  );
};
