import { useCallback, useEffect, useRef, useState } from 'react';
import { RelicFlashData } from '../components/RelicPickupFlash';
import { LocalProgressRepository } from '../data/LocalProgressRepository';
import { getStoryForLevel, WorldStoryScript } from '../data/storyArcData';
import { GameLocale } from '../i18n/locale';

/** Non-blocking ambient story progress tracker & minimal relic pickup flash hook. */
export function useAmbientStory(repo: LocalProgressRepository) {
  const [relicFlash, setRelicFlash] = useState<RelicFlashData | null>(null);
  const [lastEarnedCollectible, setLastEarnedCollectible] = useState<WorldStoryScript['collectible'] | null>(null);
  const timerRef = useRef<number | null>(null);
  const awardedForRef = useRef<string | null>(null);
  const counterRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const resetForRun = useCallback(() => {
    awardedForRef.current = null;
    setRelicFlash(null);
    setLastEarnedCollectible(null);
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const awardStoryCollectible = useCallback(
    (levelId: string, showFlash = true) => {
      if (awardedForRef.current === levelId) return;
      const story = getStoryForLevel(levelId);
      if (!story) return;
      awardedForRef.current = levelId;
      const c = story.collectible;
      setLastEarnedCollectible(c);
      repo.recordStoryProgress(null, c.id);

      if (showFlash) {
        if (timerRef.current) window.clearTimeout(timerRef.current);
        counterRef.current += 1;
        const id = counterRef.current;
        setRelicFlash({ id, icon: c.icon, name: GameLocale.isEnglish ? c.nameEn : c.nameCz });
        timerRef.current = window.setTimeout(() => {
          setRelicFlash((prev) => (prev && prev.id === id ? null : prev));
        }, 2800);
      }
    },
    [repo]
  );

  const markChapterCleared = useCallback(
    (levelId: string) => {
      const story = getStoryForLevel(levelId);
      repo.recordStoryProgress(`${levelId}:end`, story?.collectible.id ?? null);
    },
    [repo]
  );

  return {
    relicFlash,
    lastEarnedCollectible,
    resetForRun,
    awardStoryCollectible,
    markChapterCleared,
  };
}
