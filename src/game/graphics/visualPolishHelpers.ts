import { Platform, WorldTheme } from '../../types/game';

/**
 * Finds the nearest walkable non-faded platform top directly beneath a world point.
 * Returns null when no surface lies within maxDrop units below bottomY.
 */
export function findGroundBelowRect(
  platforms: Platform[],
  centerX: number,
  bottomY: number,
  maxDrop = 160
): { y: number; drop: number } | null {
  let bestY: number | null = null;
  for (const p of platforms) {
    if (p.isFadedOut) continue;
    if (centerX < p.x - 4 || centerX > p.x + p.width + 4) continue;
    if (p.y < bottomY - 6) continue;
    const drop = p.y - bottomY;
    if (drop > maxDrop) continue;
    if (bestY === null || p.y < bestY) {
      bestY = p.y;
    }
  }
  if (bestY === null) return null;
  return { y: bestY, drop: Math.max(0, bestY - bottomY) };
}

/**
 * Epilepsy-safe calm oscillation helper. Caps speed below flickering thresholds
 * and settles to a stable midpoint when prefers-reduced-motion is enabled.
 */
export function calmPulse(
  elapsedSeconds: number,
  angularFreqRadPerSec: number,
  minValue: number,
  maxValue: number,
  reducedMotion: boolean,
  phaseOffset = 0
): number {
  const safeMin = Math.min(minValue, maxValue);
  const safeMax = Math.max(minValue, maxValue);
  if (reducedMotion) return (safeMin + safeMax) * 0.5;
  // Cap at ~6 rad/s (~0.95 Hz) so nothing ever approaches photosensitive flicker rates
  const clampedFreq = Math.min(6, Math.max(0, angularFreqRadPerSec));
  const wave = Math.sin(elapsedSeconds * clampedFreq + phaseOffset) * 0.5 + 0.5;
  return safeMin + (safeMax - safeMin) * wave;
}

export type BiomeSilhouetteKind = 'ice' | 'water' | 'tech' | 'studio' | 'boss' | 'meadow';

export function resolveBiomeSilhouetteKind(theme: WorldTheme): BiomeSilhouetteKind {
  switch (theme) {
    case WorldTheme.ICE_WALL:
    case WorldTheme.PENGUIN_FORTRESS:
    case WorldTheme.SILICON_TUNDRA:
    case WorldTheme.BOSS_ANTARCTICA:
      return 'ice';
    case WorldTheme.GLASS_OCEAN:
    case WorldTheme.BERMUDA_VOID:
      return 'water';
    case WorldTheme.FOUCAULT_LAB:
    case WorldTheme.PERSPECTIVE_TOWER:
    case WorldTheme.STAR_PROJECTOR:
    case WorldTheme.SATELLITE_FACTORY:
    case WorldTheme.SOLAR_CLOCKWORK:
    case WorldTheme.BOSS_CARTOGRAPHER:
      return 'tech';
    case WorldTheme.MOON_STUDIO:
    case WorldTheme.BOSS_STUDIO:
      return 'studio';
    case WorldTheme.BOSS_ORBIT:
    case WorldTheme.BOSS_ARCHITECT:
    case WorldTheme.BOSS_EMPEROR:
    case WorldTheme.EDGE_ABYSS:
      return 'boss';
    default:
      return 'meadow';
  }
}

/**
 * Returns a lightweight SVG path (viewBox 0 0 240 48) depicting each biome's
 * subtle horizon silhouette for world-select cards.
 */
export function biomeCardSilhouettePath(kind: BiomeSilhouetteKind): string {
  switch (kind) {
    case 'ice':
      return 'M0 48 L0 36 L28 16 L46 32 L78 8 L108 30 L138 14 L168 32 L198 12 L222 28 L240 20 L240 48 Z';
    case 'water':
      return 'M0 48 L0 30 Q30 22 60 30 T120 30 T180 30 T240 30 L240 48 Z';
    case 'tech':
      return 'M0 48 L0 34 L22 34 L22 22 L42 22 A14 14 0 0 1 70 22 L90 22 L90 34 L120 34 L120 14 L148 14 L148 34 L176 34 L176 20 A16 16 0 0 1 208 20 L220 20 L220 34 L240 34 L240 48 Z';
    case 'studio':
      return 'M0 48 L0 36 L34 36 L34 26 L56 14 L78 26 L78 36 L112 36 A18 12 0 0 1 148 36 L178 36 L186 18 L204 18 L212 36 L240 36 L240 48 Z';
    case 'boss':
      return 'M0 48 L0 38 L24 18 L48 34 L82 6 L108 28 L120 10 L132 28 L158 6 L192 34 L216 18 L240 38 L240 48 Z';
    case 'meadow':
    default:
      return 'M0 48 L0 34 Q42 18 84 32 T168 28 Q208 20 240 32 L240 48 Z';
  }
}

/**
 * Returns subtle bottom-corner ambient gradient CSS for the level transition veil.
 */
export function buildTransitionVeilColor(skyTopHex: string): string {
  const clean = /^#[0-9a-fA-F]{6}$/.test(skyTopHex) ? skyTopHex : '#080E17';
  return clean;
}
