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
    if (res.status === 'ok') { setOnlineEntries(res.entries); setOnlineState('online'); }
    else { setOnlineEntries([]); setOnlineState('offline'); }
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
    setSubmitting(true); setSubmitStatus(null);
    const result = await submitOnlineScoreFromSave(current);
    setSubmitStatus(result.status);
    await loadOnline();
    setSubmitting(false);
  };

  const showingOnline = onlineState === 'online' && onlineEntries.length > 0;
  const totalCount = tab === 'score' ? (showingOnline ? onlineEntries.length : localScores.length) : rushRecords.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const start = safePage * PAGE_SIZE;

  const statusText =
    submitStatus === 'submitted' ? (isEnglish ? 'Score sent online!' : 'Skóre odesláno!')
      : submitStatus === 'already-higher' ? (isEnglish ? 'Higher score already saved.' : 'Na serveru už je vyšší skóre.')
        : submitStatus === 'error' ? (isEnglish ? 'Offline mode (local).' : 'Offline režim (lokálně).')
          : null;

  return (
    <RetroArcadeBackdrop>
      <div className="fluid-shell mx-auto" style={{ width: 'min(62rem, 100%)' }}>
        <div className="fluid-stack my-auto">
          <div className="fluid-header">
            <div className="flex min-w-0 items-center" style={{ gap: 'var(--ui-gap-sm)' }}>
              <button type="button" onClick={onBack} className="fluid-btn-sm flex shrink-0 cursor-pointer items-center border-2 border-[#35547A] bg-[#16263A] font-body font-extrabold text-[#D8ECFF] hover:border-[#00E5FF]">
                <ArrowLeft className="fluid-icon-sm" />
                <span>{s.navBack}</span>
              </button>
              <h1 className="truncate pt-1 pb-0.5 font-arcade leading-normal text-[#FFE875]" style={{ fontSize: 'var(--ui-text-lg)' }}>
                {s.leaderboardTitle}
              </h1>
            </div>

            <div className="flex shrink-0 items-center" style={{ gap: 'var(--ui-gap-sm)' }}>
              <button type="button" onClick={() => void handleManualSubmit()} disabled={submitting || !canSubmitOnline} className="fluid-btn-sm flex cursor-pointer items-center border-2 border-[#39E75F]/75 bg-[#39E75F]/20 font-body font-extrabold text-[#7DFF9C] hover:bg-[#39E75F]/30 disabled:opacity-45">
                <CloudUpload className="fluid-icon-sm" />
                <span className="hidden sm:inline">{submitting ? '...' : isEnglish ? 'Submit' : 'Odeslat'}</span>
              </button>
              <button type="button" onClick={handleRefresh} className="fluid-btn-sm flex cursor-pointer items-center border-2 border-[#00E5FF]/65 bg-[#16263A] font-body font-extrabold text-[#5CEEFF] hover:bg-[#00E5FF]/20">
                <RefreshCw className={`fluid-icon-sm ${onlineState === 'loading' ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{s.leaderboardRefresh}</span>
              </button>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-2" style={{ gap: 'var(--ui-gap-sm)' }}>
            <button type="button" onClick={() => switchTab('score')} className={`fluid-btn flex cursor-pointer items-center justify-center border-2 font-body font-extrabold ${tab === 'score' ? 'border-[#FFD600] bg-[#FFD600]/22 text-[#FFE875]' : 'border-[#35547A] bg-[#0D1B2A]/90 text-[#CBE8FF]'}`}>
              <Trophy className="fluid-icon-sm" />
              <span className="truncate">{s.leaderboardTabScore}</span>
            </button>
            <button type="button" onClick={() => switchTab('bossRush')} className={`fluid-btn flex cursor-pointer items-center justify-center border-2 font-body font-extrabold ${tab === 'bossRush' ? 'border-[#FF3D57] bg-[#FF3D57]/22 text-[#FFB35C]' : 'border-[#35547A] bg-[#0D1B2A]/90 text-[#CBE8FF]'}`}>
              <Timer className="fluid-icon-sm" />
              <span className="truncate">{s.leaderboardTabBossRush}</span>
            </button>
          </div>

          <div className="fluid-panel">
            <div className="flex shrink-0 items-center justify-between gap-2 font-body font-bold text-[#CBE8FF]" style={{ fontSize: 'var(--ui-text-sm)' }}>
              <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                <Globe className="fluid-icon-sm text-[#5CEEFF]" />
                {statusText ?? (tab === 'score'
                  ? onlineState === 'loading' ? (isEnglish ? 'Loading...' : 'Načítám...') : showingOnline ? 'Online top 20' : (isEnglish ? 'Offline local' : 'Offline lokální')
                  : isEnglish ? 'Boss Rush' : 'Boss Rush')}
              </span>
              <span className="shrink-0 tabular-nums text-[#FFE875]">{safePage + 1}/{totalPages}</span>
            </div>

            {tab === 'score' ? (
              showingOnline ? (
                <div className="flex flex-1 flex-col justify-start" style={{ gap: 'var(--ui-gap-sm)' }}>
                  {onlineEntries.slice(start, start + PAGE_SIZE).map((entry, i) => {
                    const rank = start + i + 1;
                    const isYou = entry.id === mySlug;
                    const rankBadge = rank === 1 ? 'bg-[#FFD600]/25 text-[#FFE875] border-[#FFD600]/75' : rank === 2 ? 'bg-[#CBD5E1]/20 text-[#F1F5F9] border-[#CBD5E1]/65' : rank === 3 ? 'bg-[#F59E0B]/20 text-[#FCD34D] border-[#F59E0B]/65' : 'bg-[#16263A] text-[#CBE8FF] border-[#35547A]';
                    return (
                      <div key={entry.id} className={`flex items-center justify-between gap-2.5 rounded-xl border-2 px-3 ${isYou ? 'border-[#00E5FF] bg-[#00E5FF]/18' : 'border-[#35547A] bg-[#0D1B2A]/92'}`} style={{ minHeight: 'var(--ui-row-h)', paddingTop: '4px', paddingBottom: '4px' }}>
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className={`inline-flex w-9 shrink-0 items-center justify-center rounded-lg border font-body font-extrabold tabular-nums ${rankBadge}`} style={{ fontSize: 'var(--ui-text-sm)' }}>#{rank}</span>
                          <span className="shrink-0" style={{ fontSize: 'var(--ui-text-lg)' }} aria-hidden="true">{entry.avatar}</span>
                          <span className="truncate font-body font-extrabold text-[#F4F8FF]" style={{ fontSize: 'var(--ui-text-base)' }}>
                            {entry.name} {isYou && <span className="text-[#5CEEFF]">({s.leaderboardYouTag})</span>}
                            <span className="ml-2 font-bold text-[#CBE8FF]/90" style={{ fontSize: 'var(--ui-text-sm)' }}>{entry.level}/22</span>
                          </span>
                        </div>
                        <span className="shrink-0 font-body font-extrabold tracking-tight text-[#7DFF9C] tabular-nums" style={{ fontSize: 'var(--ui-text-md)' }}>
                          {entry.score.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : localScores.length === 0 ? (
                <div className="flex items-center justify-center rounded-xl border border-[#35547A] bg-[#0D1B2A]/90 px-4 py-8 text-center font-body text-[#D8ECFF]" style={{ fontSize: 'var(--ui-text-base)' }}>
                  {s.leaderboardEmpty}
                </div>
              ) : (
                <div className="flex flex-1 flex-col justify-start" style={{ gap: 'var(--ui-gap-sm)' }}>
                  {localScores.slice(start, start + PAGE_SIZE).map((entry, i) => {
                    const rank = start + i + 1;
                    const isYou = entry.userId === currentUid;
                    return (
                      <div key={`${entry.userId}_${rank}`} className={`flex items-center justify-between gap-2.5 rounded-xl border-2 px-3 ${isYou ? 'border-[#00E5FF] bg-[#00E5FF]/18' : 'border-[#35547A] bg-[#0D1B2A]/92'}`} style={{ minHeight: 'var(--ui-row-h)' }}>
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="w-8 shrink-0 font-body font-extrabold text-[#FFE875] tabular-nums" style={{ fontSize: 'var(--ui-text-sm)' }}>#{rank}</span>
                          <span className="truncate font-body font-extrabold text-[#F4F8FF]" style={{ fontSize: 'var(--ui-text-base)' }}>
                            {entry.displayName} <span className="ml-1.5 font-bold text-[#CBE8FF]/90" style={{ fontSize: 'var(--ui-text-sm)' }}>{entry.levelsCleared}/22</span>
                          </span>
                        </div>
                        <span className="shrink-0 font-body font-extrabold tracking-tight text-[#7DFF9C] tabular-nums" style={{ fontSize: 'var(--ui-text-md)' }}>
                          {entry.totalScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )
            ) : rushRecords.length === 0 ? (
              <div className="flex items-center justify-center rounded-xl border border-[#35547A] bg-[#0D1B2A]/90 px-4 py-8 text-center font-body text-[#D8ECFF]" style={{ fontSize: 'var(--ui-text-base)' }}>
                {s.leaderboardEmptyBossRush}
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-start" style={{ gap: 'var(--ui-gap-sm)' }}>
                {rushRecords.slice(start, start + PAGE_SIZE).map((rec, i) => (
                  <div key={`${rec.userId}_${rec.updatedAtMillis}_${i}`} className="flex items-center justify-between gap-2.5 rounded-xl border-2 border-[#FF3D57]/55 bg-[#1B1220]/90 px-3" style={{ minHeight: 'var(--ui-row-h)' }}>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="w-8 shrink-0 font-body font-extrabold text-[#FFB35C] tabular-nums" style={{ fontSize: 'var(--ui-text-sm)' }}>#{start + i + 1}</span>
                      <span className="truncate font-body font-extrabold text-[#F4F8FF]" style={{ fontSize: 'var(--ui-text-base)' }}>
                        {rec.displayName} · {rec.bossesClearedCount}
                      </span>
                    </div>
                    <span className="shrink-0 font-body font-extrabold text-[#5CEEFF] tabular-nums" style={{ fontSize: 'var(--ui-text-md)' }}>
                      {formatTimeMillis(rec.bestTimeMillis)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <div className="grid shrink-0 grid-cols-2" style={{ gap: 'var(--ui-gap-sm)' }}>
              <button type="button" disabled={safePage === 0} onClick={() => setPage((p) => Math.max(0, p - 1))} className="fluid-btn-sm flex cursor-pointer items-center justify-center border-2 border-[#35547A] bg-[#0D1B2A]/90 font-body font-extrabold text-[#D8ECFF] disabled:opacity-40">
                <ChevronLeft className="fluid-icon-sm" />
                <span>{isEnglish ? 'Previous' : 'Předchozí'}</span>
              </button>
              <button type="button" disabled={safePage >= totalPages - 1} onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} className="fluid-btn-sm flex cursor-pointer items-center justify-center border-2 border-[#35547A] bg-[#0D1B2A]/90 font-body font-extrabold text-[#D8ECFF] disabled:opacity-40">
                <span>{isEnglish ? 'Next' : 'Další'}</span>
                <ChevronRight className="fluid-icon-sm" />
              </button>
            </div>
          )}
        </div>
      </div>
    </RetroArcadeBackdrop>
  );
};
