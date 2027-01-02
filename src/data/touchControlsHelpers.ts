export type TouchControlsMode = 'auto' | 'always' | 'off';

export const TOUCH_CONTROLS_DEFAULT_MODE: TouchControlsMode = 'auto';
export const TOUCH_CONTROLS_DEFAULT_SCALE = 1.0;
export const TOUCH_CONTROLS_DEFAULT_OPACITY = 0.78;

export function sanitizeTouchControlsMode(v: unknown): TouchControlsMode {
  return v === 'always' || v === 'off' || v === 'auto' ? v : TOUCH_CONTROLS_DEFAULT_MODE;
}

export function sanitizeTouchScale(v: unknown): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return TOUCH_CONTROLS_DEFAULT_SCALE;
  return Math.max(0.7, Math.min(1.35, Math.round(v * 20) / 20));
}

export function sanitizeTouchOpacity(v: unknown): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return TOUCH_CONTROLS_DEFAULT_OPACITY;
  return Math.max(0.25, Math.min(0.95, Math.round(v * 20) / 20));
}

export function shouldShowTouchControls(params: {
  mode: TouchControlsMode;
  isCoarsePointer: boolean;
  hasSeenTouchInput: boolean;
}): boolean {
  if (params.mode === 'always') return true;
  if (params.mode === 'off') return false;
  return params.isCoarsePointer || params.hasSeenTouchInput;
}
