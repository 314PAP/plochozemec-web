import { useEffect, useState } from 'react';
import {
  shouldShowTouchControls,
  TOUCH_CONTROLS_DEFAULT_MODE,
  TOUCH_CONTROLS_DEFAULT_SCALE,
  TouchControlsMode,
} from '../data/touchControlsHelpers';

export function useTouchMode(
  mode: TouchControlsMode | undefined,
  scale: number | undefined,
): { showTouchControls: boolean; touchClearancePx: number } {
  const [isCoarsePointer, setIsCoarsePointer] = useState(() =>
    typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches),
  );
  const [hasSeenTouch, setHasSeenTouch] = useState(false);
  const [isUltraShort, setIsUltraShort] = useState(() =>
    typeof window !== 'undefined' && window.innerHeight <= 260,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia?.('(pointer: coarse)');
    const onMq = () => setIsCoarsePointer(Boolean(mq?.matches));
    const onPtr = (e: PointerEvent) => { if (e.pointerType === 'touch') setHasSeenTouch(true); };
    const onResize = () => setIsUltraShort(window.innerHeight <= 260);
    mq?.addEventListener?.('change', onMq);
    window.addEventListener('pointerdown', onPtr, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      mq?.removeEventListener?.('change', onMq);
      window.removeEventListener('pointerdown', onPtr);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const showTouchControls = shouldShowTouchControls({
    mode: mode ?? TOUCH_CONTROLS_DEFAULT_MODE,
    isCoarsePointer,
    hasSeenTouchInput: hasSeenTouch,
  });
  const effectiveScale = scale ?? TOUCH_CONTROLS_DEFAULT_SCALE;
  const touchClearancePx = showTouchControls
    ? (isUltraShort ? Math.round(38 * effectiveScale + 6) : Math.round(78 * effectiveScale + 18))
    : 16;

  return { showTouchControls, touchClearancePx };
}
