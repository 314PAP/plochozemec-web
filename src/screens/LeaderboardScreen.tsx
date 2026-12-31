import React, { useState } from 'react';
import { ArrowLeft, RefreshCw, Timer, Trophy } from 'lucide-react';
import { PipapDevBadge, RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import { LocalProgressRepository } from '../data/LocalProgressRepository';
import { formatTimeMillis, strings } from '../i18n/locale';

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
  const [, setTick] = useState(0);

  const scores = repo.getLeaderboardEntries();
  const rushRecords = repo.getBossRushRecords();

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell flex h-full w-full flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#2B4466] bg-[#0D1B2A]/90 px-3 py-1.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="flex cursor-pointer items-center gap-1 rounded-xl border border-[#2B4466] bg-[#16263A] px-2.5 py-1 font-arcade text-[#A8E6FF] hover:border-[#00E5FF]"
              style={{ fontSize: 'clamp(0.5rem, 1.3vh, 0.65rem)' }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {s.navBack}
            </button>
            <h1
              className="font-arcade text-[#FFD600]"
              style={{ fontSize: 'clamp(0.68rem, 2vh, 0.98rem)' }}
            >
              {s.leaderboardTitle}
            </h1>
            <PipapDevBadge className="hidden sm:inline-flex" />
          </div>

          <button
            type="button"
            onClick={() => setTick((n) => n + 1)}
            className="flex cursor-pointer items-center gap-1 rounded-xl border border-[#00E5FF]/55 bg-[#16263A] px-2.5 py-1 font-arcade text-[#00E5FF] hover:bg-[#00E5FF]/20"
            style={{ fontSize: 'clamp(0.48rem, 1.2vh, 0.62rem)' }}
          >
            <RefreshCw className="h-3 w-3" />
            {s.leaderboardRefresh}
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('score')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-xl border-2 px-3 py-1 font-arcade ${
              tab === 'score'
                ? 'border-[#FFD600] bg-[#FFD600]/20 text-[#FFD600]'
                : 'border-[#2B4466] bg-[#0D1B2A]/85 text-[#A8E6FF]'
            }`}
            style={{ fontSize: 'clamp(0.5rem, 1.3vh, 0.66rem)' }}
          >
            <Trophy className="h-3.5 w-3.5" />
            {s.leaderboardTabScore}
          </button>
          <button
            type="button"
            onClick={() => setTab('bossRush')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-xl border-2 px-3 py-1 font-arcade ${
              tab === 'bossRush'
                ? 'border-[#FF3D57] bg-[#FF3D57]/20 text-[#FF9F1C]'
                : 'border-[#2B4466] bg-[#0D1B2A]/85 text-[#A8E6FF]'
            }`}
            style={{ fontSize: 'clamp(0.5rem, 1.3vh, 0.66rem)' }}
          >
            <Timer className="h-3.5 w-3.5" />
            {s.leaderboardTabBossRush}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          {tab === 'score' ? (
            scores.length === 0 ? (
              <div className="rounded-2xl border border-[#2B4466] bg-[#0D1B2A]/85 p-6 text-center text-sm text-[#A8E6FF]">
                {s.leaderboardEmpty}
              </div>
            ) : (
              <div className="space-y-1.5">
                {scores.map((entry, idx) => {
                  const isYou = entry.userId === currentUid;
                  return (
                    <div
                      key={`${entry.userId}_${idx}`}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 ${
                        isYou
                          ? 'border-[#00E5FF] bg-[#0E2B3D]/90'
                          : 'border-[#2B4466] bg-[#0D1B2A]/85'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 font-arcade text-sm text-[#FFD600]">#{idx + 1}</span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate font-arcade text-xs text-[#F4F8FF]">
                              {entry.displayName}
                            </span>
                            {isYou && (
                              <span className="rounded bg-[#00E5FF]/25 px-1.5 py-0.5 font-arcade text-[0.5rem] text-[#00E5FF]">
                                {s.leaderboardYouTag}
                              </span>
                            )}
                          </div>
                          <div className="text-[0.68rem] text-[#A8E6FF]/80">
                            {s.leaderboardStatPrefix}: {entry.levelsCleared}/22 •{' '}
                            {s.menuGlobersLabel}: {entry.savedGlobersCount}
                          </div>
                        </div>
                      </div>
                      <span className="font-arcade text-sm text-[#39E75F]">
                        {entry.totalScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}
                      </span>
                    </div>
                  );
                })}
              </div>
            )
          ) : rushRecords.length === 0 ? (
            <div className="rounded-2xl border border-[#2B4466] bg-[#0D1B2A]/85 p-6 text-center text-sm text-[#A8E6FF]">
              {s.leaderboardEmptyBossRush}
            </div>
          ) : (
            <div className="space-y-1.5">
              {rushRecords.map((rec, idx) => (
                <div
                  key={`${rec.userId}_${rec.updatedAtMillis}_${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#FF3D57]/45 bg-[#1B1220]/85 px-3 py-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 font-arcade text-sm text-[#FF9F1C]">#{idx + 1}</span>
                    <div className="min-w-0">
                      <div className="truncate font-arcade text-xs text-[#F4F8FF]">
                        {rec.displayName}
                      </div>
                      <div className="text-[0.68rem] text-[#A8E6FF]/80">
                        {rec.bossesClearedCount} boss • {rec.rewardTitle}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-arcade text-xs text-[#00E5FF]">
                      {formatTimeMillis(rec.bestTimeMillis)}
                    </div>
                    <div className="font-arcade text-[0.58rem] text-[#FFD600]">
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
