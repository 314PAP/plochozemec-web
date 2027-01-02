import { GameProgressSave } from '../../types/game';

export const COMBO_WINDOW_SECONDS = 3.5;
export const COMBO_MAX_MULTIPLIER = 3.0;
export const COMBO_STEP_BONUS = 0.25;

export const COIN_MAGNET_PASSIVE_RADIUS = 92;
export const COIN_MAGNET_POWERUP_RADIUS = 280;
export const COIN_MAGNET_PASSIVE_SPEED = 225;
export const COIN_MAGNET_POWERUP_SPEED = 410;

export const COIN_STREAK_WINDOW_SECONDS = 1.8;
export const COIN_STREAK_MAX_STEPS = 6;
const COIN_STREAK_SEMITONES = [0, 2, 4, 5, 7, 9, 12] as const;

export const MAX_TOTAL_STARS = 22 * 3;

export function computeComboMultiplier(comboCount: number): number {
  if (!Number.isFinite(comboCount) || comboCount < 2) return 1;
  const bonus = Math.min(COMBO_MAX_MULTIPLIER - 1, (Math.floor(comboCount) - 1) * COMBO_STEP_BONUS);
  return Math.round((1 + bonus) * 100) / 100;
}

export function formatComboMultiplierLabel(comboCount: number): string {
  const mult = computeComboMultiplier(comboCount);
  return mult.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
}

export function computeComboBonusPoints(basePoints: number, comboCount: number): number {
  return Math.round(Math.max(0, basePoints) * computeComboMultiplier(comboCount));
}

export function computeCoinMagnetPull(dist: number, magnetActive: boolean): number {
  const radius = magnetActive ? COIN_MAGNET_POWERUP_RADIUS : COIN_MAGNET_PASSIVE_RADIUS;
  const speed = magnetActive ? COIN_MAGNET_POWERUP_SPEED : COIN_MAGNET_PASSIVE_SPEED;
  if (!Number.isFinite(dist) || dist < 4 || dist > radius) return 0;
  if (magnetActive) return speed;
  const ratio = 1 - dist / radius;
  return speed * Math.max(0.45, Math.min(1, ratio * 1.15));
}

export function computeCoinStreakPitchRatio(streakCount: number): number {
  const idx = Math.max(0, Math.min(COIN_STREAK_MAX_STEPS, Math.floor(streakCount) - 1));
  const semitones = COIN_STREAK_SEMITONES[idx] ?? 0;
  return Math.round(Math.pow(2, semitones / 12) * 1000) / 1000;
}

export interface LevelStarsInput {
  isVictory: boolean;
  hp: number;
  collectedCoins: number;
  totalCoins: number;
  enemiesSlapped: number;
  totalEnemies: number;
  elapsedSeconds: number;
  isBonusBoss?: boolean;
}

export function computeLevelStarsDetailed(input: LevelStarsInput): number {
  if (!input.isVictory) return 0;
  const coinsOk =
    input.totalCoins <= 0 || input.collectedCoins >= Math.ceil(input.totalCoins * 0.65);
  const enemiesOk =
    input.totalEnemies <= 0 || input.enemiesSlapped >= input.totalEnemies;
  const targetTime = input.isBonusBoss ? 75 : 95;
  const fastEnough = input.elapsedSeconds > 0 && input.elapsedSeconds <= targetTime;
  const healthy = input.hp >= 3;

  if (coinsOk && enemiesOk && (healthy || fastEnough)) return 3;
  if (coinsOk || input.hp >= 2 || (enemiesOk && fastEnough)) return 2;
  return 1;
}

export function computeIsNewBestScore(currentScore: number, prevBestScore: number): boolean {
  return currentScore > 0 && currentScore > Math.max(0, prevBestScore);
}

export function computeIsNewBestTime(currentMs: number, prevBestMs: number): boolean {
  if (!Number.isFinite(currentMs) || currentMs <= 0) return false;
  if (!Number.isFinite(prevBestMs) || prevBestMs <= 0) return true;
  return currentMs < prevBestMs;
}

export function computeTotalStars(save: GameProgressSave): number {
  return Object.values(save.levelRecords).reduce((sum, rec) => {
    const s = Number.isFinite(rec.stars) ? Math.max(0, Math.min(3, Math.floor(rec.stars))) : 0;
    return sum + s;
  }, 0);
}
