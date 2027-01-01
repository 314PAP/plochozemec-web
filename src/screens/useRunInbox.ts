import { useCallback, useEffect, useRef, useState } from 'react';
import { CornerIconBadge, RunInboxItem } from '../components/RunInboxPanel';

export function useRunInbox() {
  const [items, setItems] = useState<RunInboxItem[]>([]);
  const [cornerBadge, setCornerBadge] = useState<CornerIconBadge | null>(null);
  const [bossWarningText, setBossWarningText] = useState<string | null>(null);

  const badgeTimerRef = useRef<number | null>(null);
  const bossTimerRef = useRef<number | null>(null);
  const seqRef = useRef(0);
  const seenRef = useRef<Set<string>>(new Set());

  useEffect(() => () => {
    if (badgeTimerRef.current !== null) window.clearTimeout(badgeTimerRef.current);
    if (bossTimerRef.current !== null) window.clearTimeout(bossTimerRef.current);
  }, []);

  const flashCornerBadge = useCallback((badge: CornerIconBadge, durationMs = 2600) => {
    setCornerBadge(badge);
    if (badgeTimerRef.current !== null) window.clearTimeout(badgeTimerRef.current);
    badgeTimerRef.current = window.setTimeout(() => {
      badgeTimerRef.current = null;
      setCornerBadge(null);
    }, durationMs);
  }, []);

  const showBossWarning = useCallback((text: string, durationMs = 2400) => {
    const clean = text.trim();
    if (!clean) return;
    setBossWarningText(clean);
    if (bossTimerRef.current !== null) window.clearTimeout(bossTimerRef.current);
    bossTimerRef.current = window.setTimeout(() => {
      bossTimerRef.current = null;
      setBossWarningText(null);
    }, durationMs);
  }, []);

  const pushItem = useCallback((item: Omit<RunInboxItem, 'id'>, showIcon = true) => {
    const key = `${item.kind}::${item.title}::${item.body}`;
    if (seenRef.current.has(key)) return;
    seenRef.current.add(key);
    seqRef.current += 1;
    const id = `inbox_${seqRef.current}`;
    setItems((prev) => [...prev, { ...item, id }].slice(-12));
    if (showIcon && (item.kind === 'achievement' || item.kind === 'skin')) {
      flashCornerBadge({ kind: item.kind, accent: item.accent });
    }
  }, [flashCornerBadge]);

  const resetInbox = useCallback(() => {
    seenRef.current.clear();
    setItems([]);
    setCornerBadge(null);
    setBossWarningText(null);
    if (badgeTimerRef.current !== null) {
      window.clearTimeout(badgeTimerRef.current);
      badgeTimerRef.current = null;
    }
    if (bossTimerRef.current !== null) {
      window.clearTimeout(bossTimerRef.current);
      bossTimerRef.current = null;
    }
  }, []);

  return { items, cornerBadge, bossWarningText, pushItem, showBossWarning, resetInbox };
}
