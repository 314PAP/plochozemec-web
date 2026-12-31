import React, { useState } from 'react';
import { ArrowLeft, RefreshCw, Timer, Trophy } from 'lucide-react';
import { PipapDevBadge, RetroArcadeBackdrop } from '../components/ArcadeUiComponents';
import { LocalProgressRepository } from '../data/LocalProgressRepository';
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
  const [, setTick] = useState(0);

  const scores = repo.getLeaderboardEntries();
  const rushRecords = repo.getBossRushRecords();
  useScreenKeyboard({ onBack });

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell flex h-full w-full flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#35547A] bg-[#0D1B2A]/92 px-3.5 py-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] px-3 py-1.5 font-body font-bold text-[#D8ECFF] hover:border-[#00E5FF]"
              style={{ fontSize: 'clamp(0.84rem, 1.4vw, 1rem)' }}
            >
              <ArrowLeft className="h-4 w-4" />
              {s.navBack}
            </button>
            <h1
              className="font-arcade text-[#FFE875]"
              style={{ fontSize: 'clamp(1rem, 2.3vw, 1.38rem)' }}
            >
              {s.leaderboardTitle}
            </h1>
            <PipapDevBadge className="hidden sm:inline-flex" />
            <KeyboardHintBadge className="hidden lg:inline-flex" />
          </div>

          <button
            type="button"
            onClick={() => setTick((n) => n + 1)}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#00E5FF]/60 bg-[#16263A] px-3 py-1.5 font-body text-sm font-bold text-[#5CEEFF] hover:bg-[#00E5FF]/20"
          >
            <RefreshCw className="h-4 w-4" />
            {s.leaderboardRefresh}
          </button>
        </div>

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

        <div className="flex-1 overflow-y-auto pr-1">
          {tab === 'score' ? (
            scores.length === 0 ? (
              <div className="rounded-2xl border-2 border-[#35547A] bg-[#0D1B2A]/90 p-8 text-center font-body text-base text-[#D8ECFF]">
                {s.leaderboardEmpty}
              </div>
            ) : (
              <div className="space-y-2">
                {scores.map((entry, idx) => {
                  const isYou = entry.userId === currentUid;
                  return (
                    <div
                      key={`${entry.userId}_${idx}`}
                      className={`flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-2.5 ${
                        isYou
                          ? 'border-[#00E5FF] bg-[#0E2B3D]/92'
                          : 'border-[#35547A] bg-[#0D1B2A]/90'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 font-arcade text-base text-[#FFE875] tabular-nums">#{idx + 1}</span>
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
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 font-arcade text-base text-[#FFB35C] tabular-nums">#{idx + 1}</span>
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
