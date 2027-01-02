import { useEffect } from 'react';
import { GameEngine } from '../game/engine/GameEngine';

export interface DevVictoryPayload {
  score?: number;
  elapsedSeconds?: number;
  hp?: number;
  coinsRatio?: number;
  enemiesRatio?: number;
}

/**
 * Dev-only test event listener (stripped from production builds via import.meta.env.DEV).
 * Never mutates persistent storage or submits leaderboard scores.
 */
export function useDevGameTestHook(
  engineRef: React.MutableRefObject<GameEngine | null>,
  onTrigger: () => void
): void {
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const handler = (ev: Event) => {
      const eng = engineRef.current;
      if (!eng) return;
      const detail = (ev as CustomEvent<DevVictoryPayload>).detail ?? {};
      if (typeof detail.score === 'number') eng.score = detail.score;
      if (typeof detail.elapsedSeconds === 'number') eng.elapsedSeconds = detail.elapsedSeconds;
      if (typeof detail.hp === 'number') eng.player.hp = detail.hp;
      if (typeof detail.coinsRatio === 'number') {
        const target = Math.ceil(eng.collectibles.length * Math.max(0, Math.min(1, detail.coinsRatio)));
        eng.collectibles.forEach((c, idx) => { c.collected = idx < target; });
      }
      if (typeof detail.enemiesRatio === 'number') {
        const target = Math.ceil(eng.enemies.length * Math.max(0, Math.min(1, detail.enemiesRatio)));
        eng.enemies.forEach((e, idx) => { e.convertedToFlatEarther = idx < target; });
      }
      eng.isPaused = false;
      eng.isGameOver = false;
      eng.isVictory = true;
      onTrigger();
    };
    window.addEventListener('__pipap_test_victory', handler);
    return () => window.removeEventListener('__pipap_test_victory', handler);
  }, [engineRef, onTrigger]);
}
