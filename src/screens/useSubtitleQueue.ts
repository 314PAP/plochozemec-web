import { useCallback, useEffect, useRef, useState } from 'react';
import { computeSubtitleDurationMs } from '../game/engine/subtitleTiming';
import type { ReadingSpeed } from '../types/game';

export interface SubtitleQueueItem {
  id: string;
  title: string;
  body: string;
  accent: string;
  durationMs: number;
}

export function useSubtitleQueue(readingSpeed: ReadingSpeed) {
  const [queue, setQueue] = useState<SubtitleQueueItem[]>([]);
  const [visible, setVisible] = useState(false);
  const [activeKey, setActiveKey] = useState(0);
  const timerRef = useRef<number | null>(null);
  const fadeOutRef = useRef<number | null>(null);
  const lastEnqueuedSigRef = useRef<string>('');
  const speedRef = useRef<ReadingSpeed>(readingSpeed);
  speedRef.current = readingSpeed;

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (fadeOutRef.current !== null) {
      window.clearTimeout(fadeOutRef.current);
      fadeOutRef.current = null;
    }
  }, []);

  const dismissCurrent = useCallback(() => {
    clearTimers();
    setVisible(false);
    fadeOutRef.current = window.setTimeout(() => {
      setQueue((prev) => prev.slice(1));
      setActiveKey((k) => k + 1);
    }, 240);
  }, [clearTimers]);

  const enqueue = useCallback((title: string, body: string, accent: string, dedupeKey?: string) => {
    try {
      const cleanTitle = (title ?? '').trim();
      const cleanBody = (body ?? '').trim();
      if (!cleanTitle && !cleanBody) return;
      const sig = dedupeKey ?? `${cleanTitle}::${cleanBody}`;
      if (sig === lastEnqueuedSigRef.current) return;
      lastEnqueuedSigRef.current = sig;
      const durationMs = computeSubtitleDurationMs(cleanTitle, cleanBody, speedRef.current);
      const item: SubtitleQueueItem = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        title: cleanTitle,
        body: cleanBody,
        accent,
        durationMs,
      };
      setQueue((prev) => {
        if (prev.some((p) => p.title === cleanTitle && p.body === cleanBody)) return prev;
        return [...prev.slice(-7), item];
      });
    } catch {
      // Never let subtitle queue errors disrupt active gameplay
    }
  }, []);

  const resetQueue = useCallback(() => {
    clearTimers();
    lastEnqueuedSigRef.current = '';
    setVisible(false);
    setQueue([]);
  }, [clearTimers]);

  const current = queue[0] ?? null;

  useEffect(() => {
    if (!current) {
      setVisible(false);
      return;
    }
    clearTimers();
    const raf = window.requestAnimationFrame(() => setVisible(true));
    timerRef.current = window.setTimeout(() => {
      setVisible(false);
      fadeOutRef.current = window.setTimeout(() => {
        setQueue((prev) => prev.slice(1));
        setActiveKey((k) => k + 1);
      }, 280);
    }, current.durationMs);
    return () => {
      window.cancelAnimationFrame(raf);
      clearTimers();
    };
  }, [current?.id, clearTimers]);

  return {
    current,
    queuedCount: Math.max(0, queue.length - 1),
    visible,
    activeKey,
    enqueue,
    dismissCurrent,
    resetQueue,
  };
}
