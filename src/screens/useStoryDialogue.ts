import { useCallback, useEffect, useRef, useState } from 'react';
import { StoryToastData } from '../components/CheckpointFactToast';
import { LocalProgressRepository } from '../data/LocalProgressRepository';
import { getStoryForLevel, StoryDialogueLine, WorldStoryScript } from '../data/storyArcData';
import { GameLocale } from '../i18n/locale';

export type StoryPhase = 'start' | 'boss' | 'end' | null;

export interface ActiveStoryDialogue {
  phase: Exclude<StoryPhase, null>;
  levelId: string;
  chapterTitle: string;
  lines: StoryDialogueLine[];
  lineIndex: number;
  onFinished?: () => void;
}

export function useStoryDialogue(repo: LocalProgressRepository) {
  const [active, setActive] = useState<ActiveStoryDialogue | null>(null);
  const [toast, setToast] = useState<StoryToastData | null>(null);
  const [lastEarnedCollectible, setLastEarnedCollectible] = useState<WorldStoryScript['collectible'] | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const shownBossForRef = useRef<string | null>(null);
  const checkpointShownForRef = useRef<string | null>(null);
  const collectibleAwardedForRef = useRef<string | null>(null);
  const toastCounterRef = useRef(0);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((icon: string, label: string, text: string, accent: string, durationMs = 6200) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastCounterRef.current += 1;
    const id = toastCounterRef.current;
    setToast({ id, icon, label, text, accent });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, durationMs);
  }, []);

  const resetForRun = useCallback(() => {
    shownBossForRef.current = null;
    checkpointShownForRef.current = null;
    collectibleAwardedForRef.current = null;
    setActive(null);
    setToast(null);
    setLastEarnedCollectible(null);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  const openStart = useCallback(
    (levelId: string, onFinished?: () => void): boolean => {
      const story = getStoryForLevel(levelId);
      if (!story || story.startLines.length === 0) return false;
      setActive({
        phase: 'start',
        levelId,
        chapterTitle: GameLocale.isEnglish ? story.chapterEn : story.chapterCz,
        lines: story.startLines,
        lineIndex: 0,
        onFinished,
      });
      return true;
    },
    []
  );

  const openBoss = useCallback(
    (levelId: string, onFinished?: () => void): boolean => {
      if (shownBossForRef.current === levelId) return false;
      const story = getStoryForLevel(levelId);
      if (!story?.bossIntroLines || story.bossIntroLines.length === 0) return false;
      shownBossForRef.current = levelId;
      setActive({
        phase: 'boss',
        levelId,
        chapterTitle: GameLocale.isEnglish
          ? story.bossNameEn ?? story.chapterEn
          : story.bossNameCz ?? story.chapterCz,
        lines: story.bossIntroLines,
        lineIndex: 0,
        onFinished,
      });
      return true;
    },
    []
  );

  const openEnd = useCallback(
    (levelId: string, onFinished?: () => void): boolean => {
      const story = getStoryForLevel(levelId);
      if (!story || story.endLines.length === 0) return false;
      setActive({
        phase: 'end',
        levelId,
        chapterTitle: GameLocale.isEnglish ? story.chapterEn : story.chapterCz,
        lines: story.endLines,
        lineIndex: 0,
        onFinished,
      });
      return true;
    },
    []
  );

  const activeRef = useRef<ActiveStoryDialogue | null>(null);
  activeRef.current = active;

  const finishDialogue = useCallback(
    (current: ActiveStoryDialogue) => {
      repo.recordStoryProgress(`${current.levelId}:${current.phase}`, null);
      const cb = current.onFinished;
      activeRef.current = null;
      setActive(null);
      if (cb) cb();
    },
    [repo]
  );

  const nextLine = useCallback(() => {
    const prev = activeRef.current;
    if (!prev) return;
    if (prev.lineIndex + 1 < prev.lines.length) {
      setActive({ ...prev, lineIndex: prev.lineIndex + 1 });
    } else {
      finishDialogue(prev);
    }
  }, [finishDialogue]);

  const skipDialogue = useCallback(() => {
    const prev = activeRef.current;
    if (!prev) return;
    finishDialogue(prev);
  }, [finishDialogue]);

  const triggerCheckpointFact = useCallback(
    (levelId: string) => {
      if (checkpointShownForRef.current === levelId) return;
      const story = getStoryForLevel(levelId);
      if (!story) return;
      checkpointShownForRef.current = levelId;
      showToast(
        '📌',
        GameLocale.tr('Fakt', 'Fact'),
        GameLocale.isEnglish ? story.checkpointFactEn : story.checkpointFactCz,
        '#00E5FF',
        6500
      );
    },
    [showToast]
  );

  const awardStoryCollectible = useCallback(
    (levelId: string, showBannerToast = true) => {
      if (collectibleAwardedForRef.current === levelId) return;
      const story = getStoryForLevel(levelId);
      if (!story) return;
      collectibleAwardedForRef.current = levelId;
      const c = story.collectible;
      setLastEarnedCollectible(c);
      repo.recordStoryProgress(null, c.id);
      if (showBannerToast) {
        showToast(
          c.icon,
          GameLocale.tr('Relikvie', 'Relic'),
          GameLocale.isEnglish ? c.nameEn : c.nameCz,
          '#FFD600',
          5600
        );
      }
    },
    [repo, showToast]
  );

  return {
    active,
    toast,
    lastEarnedCollectible,
    resetForRun,
    openStart,
    openBoss,
    openEnd,
    nextLine,
    skipDialogue,
    triggerCheckpointFact,
    awardStoryCollectible,
  };
}
