import type { ReadingSpeed } from '../../types/game';

export const READING_SPEED_OPTIONS: ReadingSpeed[] = ['slow', 'normal', 'fast'];

export function readingSpeedMultiplier(speed: ReadingSpeed | undefined): number {
  if (speed === 'slow') return 1.4;
  if (speed === 'fast') return 0.7;
  return 1.0;
}

export function computeSubtitleDurationMs(
  title: string,
  body: string,
  speed: ReadingSpeed | undefined = 'normal'
): number {
  const combinedLen = `${title ?? ''} ${body ?? ''}`.trim().length;
  // Minimum 3.5 s + ~70 ms per character, scaled by reading speed preference
  const baseMs = Math.max(3500, 3500 + combinedLen * 70);
  const scaled = Math.round(baseMs * readingSpeedMultiplier(speed));
  return Math.max(2600, Math.min(14000, scaled));
}

export function computeBubbleDurationSeconds(
  text: string,
  speed: ReadingSpeed | undefined = 'normal'
): number {
  const baseSec = 3.5 + (text ?? '').trim().length * 0.07;
  return Math.max(2.6, Math.min(10.5, baseSec * readingSpeedMultiplier(speed)));
}

export function sanitizeReadingSpeed(raw: unknown): ReadingSpeed {
  if (raw === 'slow' || raw === 'fast') return raw;
  return 'normal';
}

export function getReadingSpeedLabel(speed: ReadingSpeed, isEnglish: boolean): string {
  if (speed === 'slow') return isEnglish ? 'Slow' : 'Pomalu';
  if (speed === 'fast') return isEnglish ? 'Fast' : 'Rychle';
  return isEnglish ? 'Normal' : 'Normal';
}
