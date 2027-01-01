import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, CloudUpload, Globe, RefreshCw, Timer, Trophy } from 'lucide-react';
import { RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import { LocalProgressRepository } from '../data/LocalProgressRepository';
import {
  fetchOnlineLeaderboard,
  isConfirmedPlayerSave,
  OnlineLeaderboardEntry,
  scheduleOnlineScoreSubmit,
  slugifyPlayerName,
  SubmitOnlineStatus,
  submitOnlineScoreFromSave,
} from '../data/onlineLeaderboard';
import { formatTimeMillis, strings } from '../i18n/locale';
import { useScreenKeyboard } from './useScreenKeyboard';

export interface LeaderboardScreenProps {
  repo: LocalProgressRepository;
  currentUid: string;
  isEnglish: boolean;
  onBack: () => void;
}

const PAGE_SIZE = 5;

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({
  repo,
  currentUid,
  isEnglish,
  onBack,
}) => {
  const s = strings();
  const [tab, setTab] = useState<'score' | 'bossRush'>('score');
  const [page, setPage] = useState(0);
  const [onlineEntries, setOnlineEntries] = useState<OnlineLeaderboardEntry[]>([]);
  const [onlineState, setOnlineState] = useState<'loading' | 'online' | 'offline'>('loading');
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<SubmitOnlineStatus | null>(null);
  const [, setTick] = useState(0);

  const save = repo.getCurrentProgress();
  const canSubmitOnline = isConfirmedPlayerSave(save);
  const mySlug = canSubmitOnline ? slugifyPlayerName(save.playerName) : '';
  const localScores = repo.getLeaderboardEntries();
  const rushRecords = repo.getBossRushRecords();
  useScreenKeyboard({ onBack });

  const loadOnline = useCallback(async () => {
    setOnlineState('loading');
    const res = await fetchOnlineLeaderboard(20);
    if (res.status === 'ok') {
      setOnlineEntries(res.entries);
      setOnlineState('online');
    } else {
      setOnlineEntries([]);
      setOnlineState('offline');
    }
  }, []);

  useEffect(() => {
    void loadOnline();
    if (canSubmitOnline) scheduleOnlineScoreSubmit(save, 600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const switchTab = (next: 'score' | 'bossRush') => { setTab(next); setPage(0); };

  const handleRefresh = () => { setTick((n) => n + 1); void loadOnline(); };

  const handleManualSubmit = async () => {
    const current = repo.getCurrentProgress();
    if (submitting || !isConfirmedPlayerSave(current)) return;
    setSubmitting(true);
    setSubmitStatus(null);
    const result = await submitOnlineScoreFromSave(current);
    setSubmitStatus(result.status);
    await loadOnline();
    setSubmitting(false);
  };

  const showingOnline = onlineState === 'online' && onlineEntries.length > 0;
  const totalCount =
    tab === 'score'
      ? showingOnline ? onlineEntries.length : localScores.length
      : rushRecords.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const start = safePage * PAGE_SIZE;

  const statusText =
    submitStatus === 'submitted'
      ? isEnglish ? 'Score sent online!' : 'Skóre odesláno!'
      : submitStatus === 'already-higher'
        ? isEnglish ? 'Higher score already saved.' : 'Na serveru už je vyšší skóre.'
        : submitStatus === 'error'
          ? isEnglish ? 'Offline mode (saved locally).' : 'Offline režim (uloženo lokálně).'
          : null;

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell mx-auto flex max-w-4xl flex-col justify-center overflow-hidden">
        <div className="my-auto flex w-full flex-col gap-1.5 overflow-hidden sm:gap-2">
          {/* Header with Back + Submit + Refresh (icon + text) */}
          <div className="ui-header !p-1.5">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                className="flex min-h-[56px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] px-3 font-body text-[15px] font-extrabold text-[#D8ECFF] hover:border-[#00E5FF]"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>{s.navBack}</span>
              </button>
              <h1 className="truncate font-arcade text-[#FFE875]" style={{ fontSize: 'clamp(0.9rem, 2vw, 1.25rem)' }}>
                {s.leaderboardTitle}
              </h1>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleManualSubmit()}
                disabled={submitting || !canSubmitOnline}
                className="flex min-h-[56px] cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#39E75F]/75 bg-[#39E75F]/20 px-3 font-body text-[14px] font-extrabold text-[#7DFF9C] hover:bg-[#39E75F]/30 disabled:opacity-45"
              >
                <CloudUpload className="h-5 w-5 shrink-0" />
                <span className="hidden sm:inline">
                  {submitting ? (isEnglish ? 'Sending...' : 'Odesílám...') : isEnglish ? 'Submit' : 'Odeslat'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleRefresh}
                className="flex min-h-[56px] cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#00E5FF]/65 bg-[#16263A] px-3 font-body text-[14px] font-extrabold text-[#5CEEFF] hover:bg-[#00E5FF]/20"
              >
                <RefreshCw className={`h-5 w-5 ${onlineState === 'loading' ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{s.leaderboardRefresh}</span>
              </button>
            </div>
          </div>

          {/* Tabs + online indicator */}
          <div className="grid shrink-0 grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => switchTab('score')}
              className={`flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 font-body text-[15px] font-extrabold ${
                tab === 'score' ? 'border-[#FFD600] bg-[#FFD600]/22 text-[#FFE875]' : 'border-[#35547A] bg-[#0D1B2A]/90 text-[#CBE8FF]'
              }`}
            >
              <Trophy className="h-5 w-5 shrink-0" />
              <span className="truncate">{s.leaderboardTabScore}</span>
            </button>
            <button
              type="button"
              onClick={() => switchTab('bossRush')}
              className={`flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 font-body text-[15px] font-extrabold ${
                tab === 'bossRush' ? 'border-[#FF3D57] bg-[#FF3D57]/22 text-[#FFB35C]' : 'border-[#35547A] bg-[#0D1B2A]/90 text-[#CBE8FF]'
              }`}
            >
              <Timer className="h-5 w-5 shrink-0" />
              <span className="truncate">{s.leaderboardTabBossRush}</span>
            </button>
          </div>

          {/* Compact list (strictly 5 rows per page, zero scroll) */}
          <div className="ui-panel flex flex-col gap-1.5 overflow-hidden p-2 sm:p-3">
            <div className="flex items-center justify-between gap-2 px-1 font-body text-[13px] font-bold text-[#CBE8FF]">
              <span className="inline-flex items-center gap-1.5 truncate">
                <Globe className="h-4 w-4 shrink-0 text-[#5CEEFF]" />
                {statusText ?? (tab === 'score'
                  ? onlineState === 'loading'
                    ? isEnglish ? 'Loading...' : 'Načítám...'
                    : showingOnline
                      ? isEnglish ? 'Online top 20' : 'Online top 20'
                      : isEnglish ? 'Offline local board' : 'Offline lokální žebříček'
                  : isEnglish ? 'Boss Rush records' : 'Rekordy Boss Rush')}
              </span>
              <span className="shrink-0 tabular-nums text-[#FFE875]">
                {safePage + 1}/{totalPages}
              </span>
            </div>

            {tab === 'score' ? (
              showingOnline ? (
                <div className="flex flex-col gap-1.5">
                  {onlineEntries.slice(start, start + PAGE_SIZE).map((entry, i) => {
                    const rank = start + i + 1;
                    const isYou = entry.id === mySlug;
                    return (
                      <div
                        key={entry.id}
                        className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border-2 px-3 py-1.5 ${
                          isYou ? 'border-[#00E5FF] bg-[#00E5FF]/16' : 'border-[#35547A] bg-[#0D1B2A]/90'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="w-8 shrink-0 font-arcade text-[13px] text-[#FFE875] tabular-nums">#{rank}</span>
                          <span className="shrink-0 text-[18px]" aria-hidden="true">{entry.avatar}</span>
                          <div className="min-w-0">
                            <div className="truncate font-body text-[15px] font-extrabold text-[#F4F8FF]">
                              {entry.name} {isYou && <span className="text-[12px] text-[#5CEEFF]">({s.leaderboardYouTag})</span>}
                            </div>
                            <div className="font-body text-[12px] text-[#CBE8FF]">{entry.level}/22</div>
                          </div>
                        </div>
                        <span className="shrink-0 font-arcade text-[14px] text-[#7DFF9C] tabular-nums">
                          {entry.score.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : localScores.length === 0 ? (
                <div className="rounded-xl border border-[#35547A] bg-[#0D1B2A]/90 p-5 text-center font-body text-[16px] text-[#D8ECFF]">
                  {s.leaderboardEmpty}
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {localScores.slice(start, start + PAGE_SIZE).map((entry, i) => {
                    const rank = start + i + 1;
                    const isYou = entry.userId === currentUid;
                    return (
                      <div
                        key={`${entry.userId}_${rank}`}
                        className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border-2 px-3 py-1.5 ${
                          isYou ? 'border-[#00E5FF] bg-[#00E5FF]/16' : 'border-[#35547A] bg-[#0D1B2A]/90'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="w-8 shrink-0 font-arcade text-[13px] text-[#FFE875] tabular-nums">#{rank}</span>
                          <div className="min-w-0">
                            <div className="truncate font-body text-[15px] font-extrabold text-[#F4F8FF]">
                              {entry.displayName} {isYou && <span className="text-[12px] text-[#5CEEFF]">({s.leaderboardYouTag})</span>}
                            </div>
                            <div className="font-body text-[12px] text-[#CBE8FF]">{entry.levelsCleared}/22</div>
                          </div>
                        </div>
                        <span className="shrink-0 font-arcade text-[14px] text-[#7DFF9C] tabular-nums">
                          {entry.totalScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )
            ) : rushRecords.length === 0 ? (
              <div className="rounded-xl border border-[#35547A] bg-[#0D1B2A]/90 p-5 text-center font-body text-[16px] text-[#D8ECFF]">
                {s.leaderboardEmptyBossRush}
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {rushRecords.slice(start, start + PAGE_SIZE).map((rec, i) => (
                  <div
                    key={`${rec.userId}_${rec.updatedAtMillis}_${i}`}
                    className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border-2 border-[#FF3D57]/55 bg-[#1B1220]/90 px-3 py-1.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="w-8 shrink-0 font-arcade text-[13px] text-[#FFB35C] tabular-nums">#{start + i + 1}</span>
                      <div className="min-w-0">
                        <div className="truncate font-body text-[15px] font-extrabold text-[#F4F8FF]">{rec.displayName}</div>
                        <div className="truncate font-body text-[12px] text-[#CBE8FF]">{rec.bossesClearedCount} boss · {rec.rewardTitle}</div>
                      </div>
                    </div>
                    <span className="shrink-0 font-arcade text-[13px] text-[#5CEEFF] tabular-nums">
                      {formatTimeMillis(rec.bestTimeMillis)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pagination buttons (>=56px) */}
          {totalPages > 1 && (
            <div className="grid shrink-0 grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="flex min-h-[56px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#0D1B2A]/90 font-body text-[15px] font-extrabold text-[#D8ECFF] hover:border-[#00E5FF] disabled:opacity-40"
              >
                <ChevronLeft className="h-5 w-5" />
                <span>{isEnglish ? 'Previous' : 'Předchozí'}</span>
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="flex min-h-[56px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#0D1B2A]/90 font-body text-[15px] font-extrabold text-[#D8ECFF] hover:border-[#00E5FF] disabled:opacity-40"
              >
                <span>{isEnglish ? 'Next' : 'Další'}</span>
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </RetroArcadeBackdrop>
  );
};
