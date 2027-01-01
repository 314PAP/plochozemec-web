import { useEffect } from 'react';
import { GameStateManager } from '../game/engine/GameStateManager';

export interface GameModalKeyboardOptions {
  introOpen: boolean;
  showEndModal: boolean;
  isPaused: boolean;
  isVictory: boolean;
  bossRushMode: boolean;
  bossRushCompleted: boolean;
  nextLevelId: string | null;
  hasSubtitle: boolean;
  stateManager: GameStateManager;
  onStartFromIntro: () => void;
  onResumeFromPause: () => void;
  onSelectLevel: (levelId: string) => void;
  onBumpRunSeed: () => void;
  onBackToMap: () => void;
  onDismissSubtitle: () => void;
}

/** Full PC keyboard navigation for intro / pause / end modals with repeat guard & debounce. */
export function useGameModalKeyboard(opts: GameModalKeyboardOptions) {
  const {
    introOpen, showEndModal, isPaused, isVictory, bossRushMode, bossRushCompleted,
    nextLevelId, hasSubtitle, stateManager, onStartFromIntro, onResumeFromPause,
    onSelectLevel, onBumpRunSeed, onBackToMap, onDismissSubtitle,
  } = opts;

  useEffect(() => {
    const modalOpenAt = performance.now() + 260;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) {
        if (e.key === ' ' || e.key === 'Enter') e.preventDefault();
        return;
      }
      if (introOpen && !showEndModal) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (performance.now() >= modalOpenAt) onStartFromIntro();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          onBackToMap();
        }
        return;
      }
      if (showEndModal) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (performance.now() < modalOpenAt) return;
          const isWin = isVictory || bossRushCompleted;
          if (isWin && nextLevelId && !bossRushMode) {
            stateManager.startGame(nextLevelId);
            onSelectLevel(nextLevelId);
            onBumpRunSeed();
          } else {
            onSelectLevel(stateManager.restartLevel());
            onBumpRunSeed();
          }
        } else if (e.key === 'Escape') {
          e.preventDefault();
          onBackToMap();
        }
        return;
      }
      if (isPaused) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          if (performance.now() >= modalOpenAt) onResumeFromPause();
        }
        return;
      }
      if (hasSubtitle && e.key.toLowerCase() === 'h') {
        onDismissSubtitle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    introOpen, showEndModal, isPaused, isVictory, bossRushMode, bossRushCompleted,
    nextLevelId, hasSubtitle, stateManager, onStartFromIntro, onResumeFromPause,
    onSelectLevel, onBumpRunSeed, onBackToMap, onDismissSubtitle,
  ]);
}
