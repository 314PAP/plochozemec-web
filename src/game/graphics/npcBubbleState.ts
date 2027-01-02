export interface ProximityBubbleEntry {
  enteredAtSec: number;
  dismissed: boolean;
}

export interface ProximityBubbleConfig {
  showRadiusPx: number;
  resetRadiusPx: number;
  ttlSeconds: number;
  fadeOutSeconds: number;
}

export const NPC_BUBBLE_CONFIG: ProximityBubbleConfig = {
  showRadiusPx: 195,
  resetRadiusPx: 235,
  ttlSeconds: 4.2,
  fadeOutSeconds: 0.75,
};

export const SIGN_LABEL_CONFIG: ProximityBubbleConfig = {
  showRadiusPx: 260,
  resetRadiusPx: 320,
  ttlSeconds: 4.0,
  fadeOutSeconds: 0.7,
};

export function computeBubbleAlpha(
  elapsedInSession: number,
  distancePx: number,
  cfg: ProximityBubbleConfig
): number {
  if (distancePx >= cfg.showRadiusPx) return 0;
  if (elapsedInSession < 0 || elapsedInSession >= cfg.ttlSeconds) return 0;

  const distFade = Math.min(1, (cfg.showRadiusPx - distancePx) / 48);
  const fadeIn = Math.min(1, elapsedInSession / 0.22);
  const remaining = cfg.ttlSeconds - elapsedInSession;
  const fadeOut = remaining < cfg.fadeOutSeconds ? Math.max(0, remaining / cfg.fadeOutSeconds) : 1;
  return Math.max(0, Math.min(1, Math.min(distFade, fadeIn, fadeOut)));
}

export class ProximityBubbleTracker {
  private entries = new Map<string, ProximityBubbleEntry>();
  private lastLevelKey = '';

  reset(): void {
    this.entries.clear();
    this.lastLevelKey = '';
  }

  sample(
    levelKey: string,
    id: string,
    distancePx: number,
    nowSec: number,
    cfg: ProximityBubbleConfig
  ): number {
    if (levelKey !== this.lastLevelKey) {
      this.entries.clear();
      this.lastLevelKey = levelKey;
    }

    const existing = this.entries.get(id);
    if (!existing) {
      if (distancePx < cfg.showRadiusPx) {
        this.entries.set(id, { enteredAtSec: nowSec, dismissed: false });
        return computeBubbleAlpha(0, distancePx, cfg);
      }
      return 0;
    }

    // Handle level restart / clock rewind cleanly
    if (nowSec < existing.enteredAtSec - 0.1) {
      this.entries.delete(id);
      return 0;
    }

    // Leaving far enough resets the entry so returning later can show it again
    if (distancePx >= cfg.resetRadiusPx) {
      this.entries.delete(id);
      return 0;
    }

    // Stepping outside the show radius hides immediately without resetting if hovering nearby
    if (distancePx >= cfg.showRadiusPx) {
      return 0;
    }

    if (existing.dismissed) {
      return 0;
    }

    const age = nowSec - existing.enteredAtSec;
    if (age >= cfg.ttlSeconds) {
      existing.dismissed = true;
      return 0;
    }

    return computeBubbleAlpha(age, distancePx, cfg);
  }
}
