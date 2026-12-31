import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Flame,
  Lock,
  Play,
  Settings,
  Shirt,
  Trophy,
} from 'lucide-react';
import {
  ArcadeStarsRow,
  computeLevelStars,
  DailyFactTickerCard,
  PipapDevBadge,
  RetroArcadeBackdrop,
} from '../components/ArcadeUiComponents';
import { getBonusBossLevels, getMainCampaignLevels } from '../game/engine/LevelFactory';
import {
  getLocalizedLevelSubtitle,
  getLocalizedLevelTitle,
} from '../game/engine/levels/levelLocalizationsEn';
import { strings } from '../i18n/locale';
import { GameProgressSave, SubMenuTab } from '../types/game';

export interface WorldMapScreenProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onBackMenu: () => void;
  onSelectLevel: (levelId: string) => void;
  onOpenSubMenu: (tab: SubMenuTab) => void;
}

export const WorldMapScreen: React.FC<WorldMapScreenProps> = ({
  save,
  isEnglish,
  onBackMenu,
  onSelectLevel,
  onOpenSubMenu,
}) => {
  const s = strings();
  const [tab, setTab] = useState<'main' | 'boss'>('main');
  const mainLevels = getMainCampaignLevels();
  const bossLevels = getBonusBossLevels();
  const unlockedSet = new Set(save.unlockedLevelIds);
  const visibleLevels = tab === 'main' ? mainLevels : bossLevels;

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell flex h-full w-full flex-col gap-2">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#2B4466] bg-[#0D1B2A]/90 px-3 py-1.5 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackMenu}
              className="flex cursor-pointer items-center gap-1 rounded-xl border border-[#2B4466] bg-[#16263A] px-2.5 py-1 font-arcade text-[#A8E6FF] hover:border-[#00E5FF]"
              style={{ fontSize: 'clamp(0.5rem, 1.3vh, 0.65rem)' }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {s.navMenu}
            </button>
            <h1
              className="font-arcade text-[#00E5FF]"
              style={{ fontSize: 'clamp(0.68rem, 2vh, 0.98rem)' }}
            >
              {s.mapTitle}
            </h1>
            <PipapDevBadge className="hidden md:inline-flex" />
          </div>

          <div className="flex items-center gap-1">
            {[
              { tab: SubMenuTab.BOSS_RUSH, icon: <Flame className="h-3.5 w-3.5" />, cls: 'text-[#FF9F1C]' },
              { tab: SubMenuTab.LEADERBOARD, icon: <Trophy className="h-3.5 w-3.5" />, cls: 'text-[#FFD600]' },
              { tab: SubMenuTab.ACHIEVEMENTS, icon: <Award className="h-3.5 w-3.5" />, cls: 'text-[#39E75F]' },
              { tab: SubMenuTab.SKINS, icon: <Shirt className="h-3.5 w-3.5" />, cls: 'text-[#D2A8FF]' },
              { tab: SubMenuTab.SETTINGS, icon: <Settings className="h-3.5 w-3.5" />, cls: 'text-[#A8E6FF]' },
            ].map((item) => (
              <button
                key={item.tab}
                type="button"
                onClick={() => onOpenSubMenu(item.tab)}
                className={`cursor-pointer rounded-lg border border-[#2B4466] bg-[#16263A] p-1.5 hover:border-[#00E5FF] ${item.cls}`}
                aria-label={item.tab}
              >
                {item.icon}
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('main')}
            className={`cursor-pointer rounded-xl border-2 px-3 py-1 font-arcade transition ${
              tab === 'main'
                ? 'border-[#00E5FF] bg-[#00E5FF]/20 text-[#00E5FF]'
                : 'border-[#2B4466] bg-[#0D1B2A]/80 text-[#A8E6FF]/80 hover:border-[#00E5FF]/50'
            }`}
            style={{ fontSize: 'clamp(0.5rem, 1.35vh, 0.68rem)' }}
          >
            {s.mapTabMain}
          </button>
          <button
            type="button"
            onClick={() => setTab('boss')}
            className={`cursor-pointer rounded-xl border-2 px-3 py-1 font-arcade transition ${
              tab === 'boss'
                ? 'border-[#FF3D57] bg-[#FF3D57]/20 text-[#FFD600]'
                : 'border-[#2B4466] bg-[#0D1B2A]/80 text-[#A8E6FF]/80 hover:border-[#FF3D57]/50'
            }`}
            style={{ fontSize: 'clamp(0.5rem, 1.35vh, 0.68rem)' }}
          >
            {s.mapTabBoss}
          </button>
          {tab === 'boss' && (
            <span
              className="hidden truncate text-[#FFD600]/90 sm:inline"
              style={{ fontSize: 'clamp(0.6rem, 1.4vh, 0.76rem)' }}
            >
              {s.mapBossBanner}
            </span>
          )}
        </div>

        {/* Level grid (scrollable) */}
        <div className="flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
            {visibleLevels.map((level) => {
              const unlocked = unlockedSet.has(level.id);
              const rec = save.levelRecords[level.id];
              const stars = rec
                ? Math.max(rec.stars, computeLevelStars(rec.bestScore, rec.completed, level.isBonusBoss))
                : 0;
              return (
                <button
                  key={level.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onSelectLevel(level.id)}
                  className={`flex flex-col justify-between rounded-2xl border-2 p-2.5 text-left transition ${
                    !unlocked
                      ? 'cursor-not-allowed border-[#1F314A] bg-[#0B1522]/75 opacity-60'
                      : level.isBonusBoss
                        ? 'cursor-pointer border-[#FF3D57]/70 bg-[#22101A]/85 hover:border-[#FFD600] hover:bg-[#2F1522]'
                        : rec?.completed
                          ? 'cursor-pointer border-[#39E75F]/65 bg-[#0D2124]/88 hover:border-[#39E75F]'
                          : 'cursor-pointer border-[#00E5FF]/55 bg-[#0D1B2A]/90 hover:border-[#00E5FF]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-1.5">
                      <span
                        className="font-arcade leading-tight text-[#F4F8FF]"
                        style={{ fontSize: 'clamp(0.5rem, 1.35vh, 0.66rem)' }}
                      >
                        {getLocalizedLevelTitle(level, isEnglish)}
                      </span>
                      {unlocked ? (
                        <ArcadeStarsRow stars={stars} sizeClass="h-3 w-3" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#6882A3]" />
                      )}
                    </div>
                    <p
                      className="mt-0.5 truncate text-[#A8E6FF]/80"
                      style={{ fontSize: 'clamp(0.58rem, 1.3vh, 0.72rem)' }}
                    >
                      {getLocalizedLevelSubtitle(level, isEnglish)}
                    </p>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-1 border-t border-[#2B4466]/60 pt-1.5">
                    <span
                      className="font-arcade text-[#FFD600]"
                      style={{ fontSize: 'clamp(0.46rem, 1.15vh, 0.58rem)' }}
                    >
                      {rec?.bestScore
                        ? `${s.mapRecordPrefix} ${rec.bestScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}`
                        : `TIER ${level.difficultyTier}`}
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-arcade ${
                        unlocked
                          ? 'bg-[#00E5FF]/20 text-[#00E5FF]'
                          : 'bg-[#1F314A] text-[#7D97B8]'
                      }`}
                      style={{ fontSize: 'clamp(0.44rem, 1.1vh, 0.56rem)' }}
                    >
                      {unlocked ? (
                        <>
                          <Play className="h-2.5 w-2.5 fill-current" />
                          {s.mapPlay}
                        </>
                      ) : (
                        s.mapLocked
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <DailyFactTickerCard isEnglish={isEnglish} />
      </div>
    </RetroArcadeBackdrop>
  );
};
