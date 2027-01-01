import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CloudUpload, Globe, RefreshCw, Timer, Trophy } from 'lucide-react';
import { PipapDevBadge, RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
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
import { KeyboardHintBadge, useScreenKeyboard } from './useScreenKeyboard';

export interface LeaderboardScreenProps {
  repo: LocalProgressRepository;
  currentUid: string;
  isEnglish: boolean;
  onBack: () => void;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({
  repo,
  currentUid,
  isEnglish,
  onBack,
}) => {
  const s = strings();
  const [tab, setTab] = useState<'score' | 'bossRush'>('score');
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
    if (canSubmitOnline) {
      scheduleOnlineScoreSubmit(save, 600);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRefresh = () => {
    setTick((n) => n + 1);
    void loadOnline();
  };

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
  const statusBanner =
    submitStatus === 'submitted'
      ? {
          text: isEnglish ? 'Score submitted online!' : 'Skóre odesláno online!',
          cls: 'border-[#39E75F] bg-[#39E75F]/20 text-[#7DFF9C]',
        }
      : submitStatus === 'already-higher'
        ? {
            text: isEnglish
              ? 'A higher score is already saved online.'
              : 'Na serveru už je uloženo vyšší skóre.',
            cls: 'border-[#FFD600] bg-[#FFD600]/20 text-[#FFE875]',
          }
        : submitStatus === 'error'
          ? {
              text: isEnglish
                ? 'Submit failed (offline mode).'
                : 'Odeslání selhalo (offline režim).',
              cls: 'border-[#FF3D57] bg-[#FF3D57]/20 text-[#FF8A9B]',
            }
          : null;

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell flex flex-col gap-1.5">
        <div className="ui-header">
          <div className="flex items-center gap-2 min-w-0">
            <button type="button" onClick={onBack} className="ui-btn-min flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#35547A] bg-[#16263A] px-2.5 font-body text-[13px] font-bold text-[#D8ECFF] hover:border-[#00E5FF]">
              <ArrowLeft className="h-4 w-4" />
              <span className="hide-mobile-port">{s.navBack}</span>
            </button>
            <h1 className="truncate font-arcade text-[#FFE875]" style={{ fontSize: 'clamp(0.86rem, 2vw, 1.25rem)' }}>
              {s.leaderboardTitle}
            </h1>
            <PipapDevBadge className="hidden lg:inline-flex" />
            <KeyboardHintBadge className="hidden xl:inline-flex" />
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleManualSubmit()}
              disabled={submitting || !canSubmitOnline}
              className="ui-btn-min flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#39E75F]/75 bg-[#39E75F]/20 px-2.5 font-body text-[13px] font-bold text-[#7DFF9C] hover:bg-[#39E75F]/30 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CloudUpload className="h-4 w-4 shrink-0" />
              <span className="hide-mobile-port">
                {submitting
                  ? isEnglish ? 'Sending...' : 'Odesílám...'
                  : isEnglish ? 'Submit score online' : 'Odeslat skóre online'}
              </span>
              <span className="sm:hidden">{isEnglish ? 'Submit' : 'Odeslat'}</span>
            </button>
            <button
              type="button"
              onClick={handleRefresh}
              aria-label={s.leaderboardRefresh}
              className="ui-btn-min flex min-w-[44px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#00E5FF]/60 bg-[#16263A] px-2.5 font-body text-[13px] font-bold text-[#5CEEFF] hover:bg-[#00E5FF]/20"
            >
              <RefreshCw className={`h-4 w-4 ${onlineState === 'loading' ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">{s.leaderboardRefresh}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => setTab('score')}
              className={`flex cursor-pointer items-center gap-2 rounded-xl border-2 px-4 py-1.5 font-body font-bold ${
                tab === 'score'
                  ? 'border-[#FFD600] bg-[#FFD600]/20 text-[#FFE875]'
                  : 'border-[#35547A] bg-[#0D1B2A]/90 text-[#CBE8FF]'
              }`}
              style={{ fontSize: 'clamp(0.86rem, 1.45vw, 1.02rem)' }}
            >
              <Trophy className="h-4 w-4" />
              {s.leaderboardTabScore}
            </button>
            <button
              type="button"
              onClick={() => setTab('bossRush')}
              className={`flex cursor-pointer items-center gap-2 rounded-xl border-2 px-4 py-1.5 font-body font-bold ${
                tab === 'bossRush'
                  ? 'border-[#FF3D57] bg-[#FF3D57]/20 text-[#FFB35C]'
                  : 'border-[#35547A] bg-[#0D1B2A]/90 text-[#CBE8FF]'
              }`}
              style={{ fontSize: 'clamp(0.86rem, 1.45vw, 1.02rem)' }}
            >
              <Timer className="h-4 w-4" />
              {s.leaderboardTabBossRush}
            </button>
          </div>

          {tab === 'score' && (
            <div className="flex items-center gap-1.5 rounded-xl border border-[#35547A] bg-[#0D1B2A]/90 px-3 py-1 font-body text-xs font-bold text-[#CBE8FF]">
              <Globe className="h-3.5 w-3.5 text-[#5CEEFF]" />
              {onlineState === 'loading'
                ? isEnglish ? 'Loading online leaderboard...' : 'Načítám online žebříček...'
                : showingOnline
                  ? isEnglish ? 'Online leaderboard (top 20)' : 'Online žebříček (top 20)'
                  : isEnglish ? 'Offline fallback (localStorage)' : 'Offline záloha (localStorage)'}
            </div>
          )}
        </div>

        {statusBanner && (
          <div className={`rounded-xl border-2 px-3.5 py-2 font-body text-sm font-bold ${statusBanner.cls}`}>
            {statusBanner.text}
          </div>
        )}

        <div className="ui-scroll pr-0.5">
          {tab === 'score' ? (
            showingOnline ? (
              <div className="space-y-2">
                {onlineEntries.map((entry, idx) => {
                  const isYou = entry.id === mySlug;
                  return (
                    <div
                      key={entry.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-2.5 ${
                        isYou
                          ? 'border-[#00E5FF] bg-[#00E5FF]/15'
                          : 'border-[#35547A] bg-[#0D1B2A]/90'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-9 font-arcade text-base text-[#FFE875] tabular-nums">
                          #{idx + 1}
                        </span>
                        <span className="shrink-0 text-xl" aria-hidden="true">
                          {entry.avatar}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span aria-label="Online" className="text-sm">🌐</span>
                            <span
                              className="truncate font-body font-extrabold text-[#F4F8FF]"
                              style={{ fontSize: 'clamp(0.95rem, 1.5vw, 1.12rem)' }}
                            >
                              {entry.name}
                            </span>
                            {isYou && (
                              <span className="font-body text-xs font-bold text-[#5CEEFF]">
                                ({s.leaderboardYouTag})
                              </span>
                            )}
                          </div>
                          <div className="font-body text-sm text-[#CBE8FF]">
                            {s.leaderboardStatPrefix}: {entry.level}/22
                          </div>
                        </div>
                      </div>
                      <span
                        className="font-arcade text-[#7DFF9C] tabular-nums"
                        style={{ fontSize: 'clamp(0.95rem, 1.6vw, 1.2rem)' }}
                      >
                        {entry.score.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : localScores.length === 0 ? (
              <div className="rounded-2xl border-2 border-[#35547A] bg-[#0D1B2A]/90 p-8 text-center font-body text-base text-[#D8ECFF]">
                {s.leaderboardEmpty}
              </div>
            ) : (
              <div className="space-y-2">
                {localScores.map((entry, idx) => {
                  const isYou = entry.userId === currentUid;
                  return (
                    <div
                      key={`${entry.userId}_${idx}`}
                      className={`flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-2.5 ${
                        isYou
                          ? 'border-[#00E5FF] bg-[#00E5FF]/15'
                          : 'border-[#35547A] bg-[#0D1B2A]/90'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-9 font-arcade text-base text-[#FFE875] tabular-nums">
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className="truncate font-body font-extrabold text-[#F4F8FF]"
                              style={{ fontSize: 'clamp(0.95rem, 1.5vw, 1.12rem)' }}
                            >
                              {entry.displayName}
                            </span>
                            {isYou && (
                              <span className="font-body text-xs font-bold text-[#5CEEFF]">
                                ({s.leaderboardYouTag})
                              </span>
                            )}
                          </div>
                          <div className="font-body text-sm text-[#CBE8FF]">
                            {s.leaderboardStatPrefix}: {entry.levelsCleared}/22 ·{' '}
                            {s.menuGlobersLabel}: {entry.savedGlobersCount}
                          </div>
                        </div>
                      </div>
                      <span
                        className="font-arcade text-[#7DFF9C] tabular-nums"
                        style={{ fontSize: 'clamp(0.95rem, 1.6vw, 1.2rem)' }}
                      >
                        {entry.totalScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}
                      </span>
                    </div>
                  );
                })}
              </div>
            )
          ) : rushRecords.length === 0 ? (
            <div className="rounded-2xl border-2 border-[#35547A] bg-[#0D1B2A]/90 p-8 text-center font-body text-base text-[#D8ECFF]">
              {s.leaderboardEmptyBossRush}
            </div>
          ) : (
            <div className="space-y-2">
              {rushRecords.map((rec, idx) => (
                <div
                  key={`${rec.userId}_${rec.updatedAtMillis}_${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#FF3D57]/55 bg-[#1B1220]/90 px-4 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="w-9 font-arcade text-base text-[#FFB35C] tabular-nums">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-body text-base font-extrabold text-[#F4F8FF]">
                        {rec.displayName}
                      </div>
                      <div className="font-body text-sm text-[#CBE8FF]">
                        {rec.bossesClearedCount} boss · {rec.rewardTitle}
                      </div>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="font-arcade text-sm text-[#5CEEFF]">
                      {formatTimeMillis(rec.bestTimeMillis)}
                    </div>
                    <div className="font-body text-sm font-bold text-[#FFE875]">
                      {rec.totalScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')} b
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </RetroArcadeBackdrop>
  );
};
