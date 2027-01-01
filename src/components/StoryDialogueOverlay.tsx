import React, { useEffect, useRef } from 'react';
import { ChevronRight, FastForward } from 'lucide-react';
import { getStoryTagLabel, StoryDialogueLine, StoryEpistemicTag } from '../data/storyArcData';

export interface StoryDialogueOverlayProps {
  chapterTitle: string;
  lines: StoryDialogueLine[];
  lineIndex: number;
  isEnglish: boolean;
  onNext: () => void;
  onSkip: () => void;
}

const TAG_COLORS: Record<StoryEpistemicTag, string> = {
  obs: 'border-[#39E75F]/75 bg-[#39E75F]/18 text-[#7DFF9C]',
  model: 'border-[#00E5FF]/75 bg-[#00E5FF]/18 text-[#7BEFFF]',
  text: 'border-[#FFD600]/75 bg-[#FFD600]/18 text-[#FFE875]',
  belief: 'border-[#D2A8FF]/75 bg-[#D2A8FF]/18 text-[#E8CFFF]',
  story: 'border-[#FFB35C]/75 bg-[#FFB35C]/18 text-[#FFD39B]',
};

export const StoryDialogueOverlay: React.FC<StoryDialogueOverlayProps> = ({
  chapterTitle,
  lines,
  lineIndex,
  isEnglish,
  onNext,
  onSkip,
}) => {
  const mountTimeRef = useRef(0);
  const safeIndex = Math.max(0, Math.min(lines.length - 1, lineIndex));
  const line = lines[safeIndex];
  const isLast = safeIndex >= lines.length - 1;

  useEffect(() => {
    mountTimeRef.current = performance.now();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (performance.now() - mountTimeRef.current < 220) return;
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyF') {
        e.preventDefault();
        e.stopPropagation();
        onNext();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onNext, onSkip]);

  if (!line) return null;
  const speaker = isEnglish ? line.speakerEn : line.speakerCz;
  const text = isEnglish ? line.textEn : line.textCz;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#060B13]/72 p-2.5 backdrop-blur-xs"
      style={{
        paddingTop: 'max(0.6rem, env(safe-area-inset-top))',
        paddingBottom: 'max(0.6rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(0.6rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.6rem, env(safe-area-inset-right))',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={chapterTitle}
        className="glass-panel ui-modal-card flex w-full max-w-2xl flex-col gap-3 rounded-2xl border-2 p-3.5 shadow-2xl sm:p-5"
        style={{
          borderColor: line.accent || '#00E5FF',
          maxHeight: 'calc(100dvh - 1.25rem)',
        }}
      >
        {/* Top row: chapter title + step counter */}
        <div className="flex items-center justify-between gap-2">
          <span
            className="truncate font-arcade text-[#FFE875]"
            style={{ fontSize: 'clamp(0.75rem, 2.2vw, 0.95rem)' }}
          >
            {chapterTitle}
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            {lines.map((_, i) => (
              <span
                key={i}
                className="h-2 rounded-full transition-all"
                style={{
                  width: i === safeIndex ? '1.3rem' : '0.45rem',
                  backgroundColor: i <= safeIndex ? line.accent || '#00E5FF' : 'rgba(255,255,255,0.22)',
                }}
              />
            ))}
            <span className="ml-1 font-body text-[14px] font-extrabold text-[#CBE8FF] tabular-nums">
              {safeIndex + 1}/{lines.length}
            </span>
          </div>
        </div>

        {/* Speaker + Portrait + Optional epistemic tag */}
        <div className="flex items-center gap-3">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 bg-[#0D1B2A]/95 text-[28px] leading-none shadow-md sm:h-14 sm:w-14 sm:text-[32px]"
            style={{ borderColor: line.accent || '#00E5FF' }}
            aria-hidden="true"
          >
            {line.portrait}
          </div>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <span
              className="truncate font-body font-extrabold"
              style={{
                color: line.accent || '#5CEEFF',
                fontSize: 'clamp(1.05rem, 2.6vw, 1.25rem)',
              }}
            >
              {speaker}
            </span>
            {line.tag && (
              <span
                className={`rounded-lg border px-2 py-0.5 font-body text-[12px] font-extrabold uppercase tracking-wide ${TAG_COLORS[line.tag]}`}
              >
                {getStoryTagLabel(line.tag, isEnglish)}
              </span>
            )}
          </div>
        </div>

        {/* Single crisp dialogue line (>=18px readable) */}
        <p
          className="font-body font-semibold leading-snug text-[#F5FAFF]"
          style={{ fontSize: 'clamp(1.125rem, 2.8vw, 1.35rem)' }}
        >
          „{text}“
        </p>

        {/* Controls: Skip (always visible) + Next / Start (>=56px) */}
        <div className="grid grid-cols-[auto_1fr] gap-2 pt-1">
          <button
            type="button"
            onClick={onSkip}
            className="flex min-h-[56px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#0D1B2A]/95 px-4 font-body text-[16px] font-bold text-[#CBE8FF] hover:border-[#FFD600] hover:text-[#FFE875]"
          >
            <FastForward className="h-5 w-5 shrink-0" />
            <span>{isEnglish ? 'Skip' : 'Přeskočit'}</span>
          </button>

          <button
            type="button"
            autoFocus
            onClick={onNext}
            className="flex min-h-[56px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 px-5 font-body text-[18px] font-extrabold text-[#06101B] shadow-md transition hover:brightness-110"
            style={{
              backgroundColor: line.accent || '#39E75F',
              borderColor: '#FFFFFF55',
            }}
          >
            <span>
              {isLast
                ? isEnglish
                  ? 'Continue'
                  : 'Pokračovat'
                : isEnglish
                ? 'Next'
                : 'Další'}
            </span>
            <ChevronRight className="h-5 w-5 shrink-0" />
          </button>
        </div>

        <div className="hide-short-land text-center font-body text-[13px] font-semibold text-[#9FC2E6]">
          {isEnglish
            ? 'Space / Enter / F = Next · Esc = Skip'
            : 'Mezerník / Enter / F = Další · Esc = Přeskočit'}
        </div>
      </div>
    </div>
  );
};
