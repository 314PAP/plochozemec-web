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
  chapterTitle, lines, lineIndex, isEnglish, onNext, onSkip,
}) => {
  const mountTimeRef = useRef(0);
  const safeIndex = Math.max(0, Math.min(lines.length - 1, lineIndex));
  const line = lines[safeIndex];
  const isLast = safeIndex >= lines.length - 1;

  useEffect(() => { mountTimeRef.current = performance.now(); }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (performance.now() - mountTimeRef.current < 220) return;
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyF') {
        e.preventDefault(); e.stopPropagation(); onNext();
      } else if (e.code === 'Escape') {
        e.preventDefault(); e.stopPropagation(); onSkip();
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
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#060B13]/72 backdrop-blur-xs"
      style={{
        paddingTop: 'var(--ui-safe-top)',
        paddingBottom: 'var(--ui-safe-bot)',
        paddingLeft: 'var(--ui-safe-left)',
        paddingRight: 'var(--ui-safe-right)',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={chapterTitle}
        className="glass-panel fluid-modal-card border-2 shadow-2xl"
        style={{ borderColor: line.accent || '#00E5FF' }}
      >
        <div className="flex shrink-0 items-center justify-between gap-2">
          <span className="truncate font-arcade text-[#FFE875]" style={{ fontSize: 'var(--ui-text-sm)' }}>
            {chapterTitle}
          </span>
          <div className="flex shrink-0 items-center gap-1">
            {lines.map((_, i) => (
              <span
                key={i}
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: i === safeIndex ? '1.1rem' : '0.4rem',
                  backgroundColor: i <= safeIndex ? line.accent || '#00E5FF' : 'rgba(255,255,255,0.22)',
                }}
              />
            ))}
            <span className="ml-1 font-body font-extrabold text-[#CBE8FF] tabular-nums" style={{ fontSize: 'var(--ui-text-xs)' }}>
              {safeIndex + 1}/{lines.length}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center" style={{ gap: 'var(--ui-gap)' }}>
          <div
            className="flex shrink-0 items-center justify-center rounded-2xl border-2 bg-[#0D1B2A]/95 leading-none shadow-md"
            style={{
              borderColor: line.accent || '#00E5FF',
              width: 'clamp(38px, 8dvh, 56px)',
              height: 'clamp(38px, 8dvh, 56px)',
              fontSize: 'clamp(20px, 4.5dvh, 32px)',
            }}
            aria-hidden="true"
          >
            {line.portrait}
          </div>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
            <span className="truncate font-body font-extrabold" style={{ color: line.accent || '#5CEEFF', fontSize: 'var(--ui-text-lg)' }}>
              {speaker}
            </span>
            {line.tag && (
              <span
                className={`rounded-lg border px-2 py-0.5 font-body font-extrabold uppercase tracking-wide ${TAG_COLORS[line.tag]}`}
                style={{ fontSize: 'var(--ui-text-xs)' }}
              >
                {getStoryTagLabel(line.tag, isEnglish)}
              </span>
            )}
          </div>
        </div>

        <p
          className="line-clamp-4 font-body font-semibold leading-snug text-[#F5FAFF]"
          style={{ fontSize: 'var(--ui-text-md)' }}
        >
          „{text}“
        </p>

        <div className="grid shrink-0 grid-cols-[auto_1fr]" style={{ gap: 'var(--ui-gap-sm)' }}>
          <button
            type="button"
            onClick={onSkip}
            className="fluid-btn-lg flex cursor-pointer items-center justify-center border-2 border-[#35547A] bg-[#0D1B2A]/95 font-body font-bold text-[#CBE8FF] hover:border-[#FFD600] hover:text-[#FFE875]"
          >
            <FastForward className="fluid-icon-sm" />
            <span>{isEnglish ? 'Skip' : 'Přeskočit'}</span>
          </button>

          <button
            type="button"
            autoFocus
            onClick={onNext}
            className="fluid-btn-lg flex cursor-pointer items-center justify-center border-2 font-body font-extrabold text-[#06101B] shadow-md transition hover:brightness-110"
            style={{ backgroundColor: line.accent || '#39E75F', borderColor: '#FFFFFF55' }}
          >
            <span>{isLast ? (isEnglish ? 'Continue' : 'Pokračovat') : (isEnglish ? 'Next' : 'Další')}</span>
            <ChevronRight className="fluid-icon" />
          </button>
        </div>

        <div className="fluid-sub-opt shrink-0 text-center font-body font-semibold text-[#9FC2E6]" style={{ fontSize: 'var(--ui-text-xs)' }}>
          {isEnglish ? 'Space / Enter / F = Next · Esc = Skip' : 'Mezerník / Enter / F = Další · Esc = Přeskočit'}
        </div>
      </div>
    </div>
  );
};
