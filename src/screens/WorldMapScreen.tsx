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
import { KeyboardHintBadge, useScreenKeyboard } from './useScreenKeyboard';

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
  const firstUnlocked = visibleLevels.find((l) => unlockedSet.has(l.id));
  useScreenKeyboard({
    onBack: onBackMenu,
    onPrimary: () => {
      if (firstUnlocked) onSelectLevel(firstUnlocked.id);
    },
  });

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell flex h-full w-full flex-col gap-2.5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#35547A] bg-[#0D1B2A]/92 px-3.5 py-2 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackMenu}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] px-3 py-1.5 font-body font-bold text-[#D8ECFF] hover:border-[#00E5FF] whitespace-nowrap"
              style={{ fontSize: 'clamp(0.84rem, 1.4vw, 1rem)' }}
            >
              <ArrowLeft className="h-4 w-4" />
              {s.navMenu}
            </button>
            <h1
              className="font-arcade text-[#5CEEFF]"
              style={{ fontSize: 'clamp(1rem, 2.3vw, 1.38rem)' }}
            >
              {s.mapTitle}
            </h1>
            <PipapDevBadge className="hidden md:inline-flex" />
          </div>

          <div className="flex items-center gap-1.5">
            {[
              { tab: SubMenuTab.BOSS_RUSH, icon: <Flame className="h-4 w-4" />, cls: 'text-[#FFB35C]' },
              { tab: SubMenuTab.LEADERBOARD, icon: <Trophy className="h-4 w-4" />, cls: 'text-[#FFE875]' },
              { tab: SubMenuTab.ACHIEVEMENTS, icon: <Award className="h-4 w-4" />, cls: 'text-[#7DFF9C]' },
              { tab: SubMenuTab.SKINS, icon: <Shirt className="h-4 w-4" />, cls: 'text-[#E0BDFF]' },
              { tab: SubMenuTab.SETTINGS, icon: <Settings className="h-4 w-4" />, cls: 'text-[#D8ECFF]' },
            ].map((item) => (
              <button
                key={item.tab}
                type="button"
                onClick={() => onOpenSubMenu(item.tab)}
                className={`cursor-pointer rounded-xl border border-[#35547A] bg-[#16263A] p-2 hover:border-[#00E5FF] ${item.cls}`}
                aria-label={item.tab}
              >
                {item.icon}
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTab('main')}
            className={`cursor-pointer rounded-xl border-2 px-4 py-1.5 font-body font-bold transition whitespace-nowrap ${
              tab === 'main'
                ? 'border-[#00E5FF] bg-[#00E5FF]/20 text-[#5CEEFF]'
                : 'border-[#35547A] bg-[#0D1B2A]/85 text-[#CBE8FF] hover:border-[#00E5FF]/60'
            }`}
            style={{ fontSize: 'clamp(0.84rem, 1.45vw, 1.02rem)' }}
          >
            {s.mapTabMain}
          </button>
          <button
            type="button"
            onClick={() => setTab('boss')}
            className={`cursor-pointer rounded-xl border-2 px-4 py-1.5 font-body font-bold transition whitespace-nowrap ${
              tab === 'boss'
                ? 'border-[#FF3D57] bg-[#FF3D57]/20 text-[#FFE875]'
                : 'border-[#35547A] bg-[#0D1B2A]/85 text-[#CBE8FF] hover:border-[#FF3D57]/60'
            }`}
            style={{ fontSize: 'clamp(0.84rem, 1.45vw, 1.02rem)' }}
          >
            {s.mapTabBoss}
          </button>
          {tab === 'boss' && (
            <span
              className="hidden truncate font-body font-medium text-[#FFE875] sm:inline"
              style={{ fontSize: 'clamp(0.82rem, 1.4vw, 0.98rem)' }}
            >
              {s.mapBossBanner}
            </span>
          )}
        </div>

        {/* Level grid (scrollable) */}
        <div className="flex-1 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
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
                  className={`flex flex-col justify-between rounded-2xl border-2 p-3.5 text-left transition ${
                    !unlocked
                      ? 'cursor-not-allowed border-[#22354E] bg-[#0B1522]/80 opacity-65'
                      : level.isBonusBoss
                        ? 'cursor-pointer border-[#FF3D57]/75 bg-[#22101A]/90 hover:border-[#FFD600] hover:bg-[#311725]'
                        : rec?.completed
                          ? 'cursor-pointer border-[#39E75F]/70 bg-[#0D2322]/90 hover:border-[#39E75F]'
                          : 'cursor-pointer border-[#00E5FF]/60 bg-[#0D1B2A]/92 hover:border-[#00E5FF]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="font-body font-extrabold leading-snug text-[#F4F8FF]"
                        style={{ fontSize: 'clamp(0.9rem, 1.45vw, 1.08rem)' }}
                      >
                        {getLocalizedLevelTitle(level, isEnglish)}
                      </span>
                      {unlocked ? (
                        <ArcadeStarsRow stars={stars} sizeClass="h-4 w-4" />
                      ) : (
                        <Lock className="h-4 w-4 shrink-0 text-[#7F9ABB]" />
                      )}
                    </div>
                    <p
                      className="mt-1 font-body font-medium leading-snug text-[#CBE8FF]"
                      style={{ fontSize: 'clamp(0.8rem, 1.3vw, 0.94rem)' }}
                    >
                      {getLocalizedLevelSubtitle(level, isEnglish)}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#2B4466]/70 pt-2">
                    <span
                      className="font-body font-bold text-[#FFE875] tabular-nums"
                      style={{ fontSize: 'clamp(0.78rem, 1.25vw, 0.92rem)' }}
                    >
                      {rec?.bestScore
                        ? `${s.mapRecordPrefix} ${rec.bestScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}`
                        : `Tier ${level.difficultyTier}`}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-body font-bold ${
                        unlocked
                          ? 'bg-[#00E5FF]/20 text-[#5CEEFF]'
                          : 'bg-[#1F314A] text-[#8EA7C7]'
                      }`}
                      style={{ fontSize: 'clamp(0.78rem, 1.2vw, 0.9rem)' }}
                    >
                      {unlocked ? (
                        <>
                          <Play className="h-3.5 w-3.5 fill-current" />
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

        <div className="flex flex-col items-center gap-1.5">
          <DailyFactTickerCard isEnglish={isEnglish} />
          <KeyboardHintBadge />
        </div>
      </div>
    </RetroArcadeBackdrop>
  );
};
