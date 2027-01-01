import React, { useState } from 'react';
import { ArrowLeft, Lock, Play } from 'lucide-react';
import {
  ArcadeStarsRow,
  computeLevelStars,
  RetroArcadeBackdrop,
} from '../components/ArcadeUiComponents';
import { getStoryForLevel } from '../data/storyArcData';
import { getBonusBossLevels, getMainCampaignLevels } from '../game/engine/LevelFactory';
import { getLocalizedLevelTitle } from '../game/engine/levels/levelLocalizationsEn';
import { strings } from '../i18n/locale';
import { GameProgressSave, SubMenuTab } from '../types/game';
import { useScreenKeyboard } from './useScreenKeyboard';

export interface WorldMapScreenProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onBackMenu: () => void;
  onSelectLevel: (levelId: string) => void;
  onOpenSubMenu: (tab: SubMenuTab) => void;
}

type MapTab = 'w1' | 'w2' | 'boss';

export const WorldMapScreen: React.FC<WorldMapScreenProps> = ({
  save,
  isEnglish,
  onBackMenu,
  onSelectLevel,
}) => {
  const s = strings();
  const [tab, setTab] = useState<MapTab>('w1');
  const mainLevels = getMainCampaignLevels();
  const bossLevels = getBonusBossLevels();
  const unlockedSet = new Set(save.unlockedLevelIds);
  const collectibleSet = new Set(save.storyCollectibleIds ?? []);

  const visibleLevels =
    tab === 'w1'
      ? mainLevels.slice(0, 8)
      : tab === 'w2'
        ? mainLevels.slice(8, 16)
        : bossLevels;

  const firstUnlocked = visibleLevels.find((l) => unlockedSet.has(l.id));
  useScreenKeyboard({
    onBack: onBackMenu,
    onPrimary: () => {
      if (firstUnlocked) onSelectLevel(firstUnlocked.id);
    },
  });

  const tabs: { id: MapTab; label: string; accent: string }[] = [
    { id: 'w1', label: isEnglish ? 'Worlds 1–8' : 'Světy 1–8', accent: 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#5CEEFF]' },
    { id: 'w2', label: isEnglish ? 'Worlds 9–16' : 'Světy 9–16', accent: 'border-[#39E75F] bg-[#39E75F]/22 text-[#7DFF9C]' },
    { id: 'boss', label: isEnglish ? 'Bonus Bosses' : 'Bonus bossové', accent: 'border-[#FF3D57] bg-[#FF3D57]/22 text-[#FFE875]' },
  ];

  return (
    <RetroArcadeBackdrop>
      <div className="safe-area-shell mx-auto flex max-w-5xl flex-col justify-center overflow-hidden">
        <div className="my-auto flex w-full flex-col gap-2 overflow-hidden">
          {/* Clean header: Back button with text + full untruncated title + relic count */}
          <div className="ui-header !p-1.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={onBackMenu}
                className="flex min-h-[56px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#35547A] bg-[#16263A] px-3.5 font-body text-[16px] font-extrabold text-[#D8ECFF] hover:border-[#00E5FF]"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>{s.navMenu}</span>
              </button>
              <h1
                className="font-arcade leading-tight text-[#5CEEFF]"
                style={{ fontSize: 'clamp(0.95rem, 2.2vw, 1.3rem)' }}
              >
                {s.mapTitle}
              </h1>
            </div>
            <div className="shrink-0 pr-2 font-body text-[14px] font-extrabold text-[#FFE875] tabular-nums sm:text-[15px]">
              {collectibleSet.size}/22 ✨
            </div>
          </div>

          {/* 3 paginated tabs — all 8 cards fit on ONE screen with zero scrolling */}
          <div className="grid shrink-0 grid-cols-3 gap-1.5">
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTab(t.id)}
                  className={`flex min-h-[56px] cursor-pointer items-center justify-center rounded-xl border-2 px-2 font-body text-[14px] font-extrabold transition sm:text-[16px] ${
                    active
                      ? t.accent
                      : 'border-[#35547A] bg-[#0D1B2A]/90 text-[#CBE8FF] hover:border-[#00E5FF]/60'
                  }`}
                >
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Single-screen 2x4 (portrait) / 4x2 (landscape & desktop) grid */}
          <div
            className={`grid gap-1.5 overflow-hidden sm:gap-2 ${
              tab === 'boss'
                ? 'grid-cols-2 sm:grid-cols-3'
                : 'grid-cols-2 sm:grid-cols-4'
            }`}
          >
            {visibleLevels.map((level) => {
              const unlocked = unlockedSet.has(level.id);
              const rec = save.levelRecords[level.id];
              const stars = rec
                ? Math.max(rec.stars, computeLevelStars(rec.bestScore, rec.completed, level.isBonusBoss))
                : 0;
              const story = getStoryForLevel(level.id);
              const hasRelic = story ? collectibleSet.has(story.collectible.id) : false;
              const chapterLabel = story ? (isEnglish ? story.chapterEn : story.chapterCz) : '';

              return (
                <button
                  key={level.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onSelectLevel(level.id)}
                  className={`flex min-h-[78px] flex-col justify-between rounded-xl border-2 p-2 text-left transition sm:min-h-[112px] sm:p-3 ${
                    !unlocked
                      ? 'cursor-not-allowed border-[#22354E] bg-[#0B1522]/82 opacity-65'
                      : level.isBonusBoss
                        ? 'cursor-pointer border-[#FF3D57]/75 bg-[#22101A]/90 hover:border-[#FFD600]'
                        : rec?.completed
                          ? 'cursor-pointer border-[#39E75F]/75 bg-[#0D2322]/90 hover:border-[#39E75F]'
                          : 'cursor-pointer border-[#00E5FF]/65 bg-[#0D1B2A]/92 hover:border-[#00E5FF]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <span className="line-clamp-2 font-body text-[14px] font-extrabold leading-tight text-[#F4F8FF] sm:text-[15px]">
                        {getLocalizedLevelTitle(level, isEnglish)}
                      </span>
                      {unlocked ? (
                        <ArcadeStarsRow stars={stars} sizeClass="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <Lock className="h-4 w-4 shrink-0 text-[#7F9ABB]" />
                      )}
                    </div>
                    {chapterLabel && (
                      <p className="hide-short-land mt-0.5 line-clamp-1 font-body text-[12px] font-semibold text-[#CBE8FF]/90 sm:text-[13px]">
                        {chapterLabel}
                      </p>
                    )}
                  </div>

                  <div className="mt-1.5 flex items-center justify-between gap-1.5 border-t border-[#2B4466]/65 pt-1">
                    <span
                      className={`inline-flex items-center gap-1 font-body text-[12px] font-bold tabular-nums sm:text-[13px] ${
                        hasRelic ? 'text-[#FFE875]' : 'text-[#89A2C2]'
                      }`}
                      title={story ? (isEnglish ? story.collectible.nameEn : story.collectible.nameCz) : ''}
                    >
                      {story && (
                        <span className={hasRelic ? 'opacity-100' : 'opacity-35 grayscale'} aria-hidden="true">
                          {story.collectible.icon}
                        </span>
                      )}
                      <span>
                        {rec?.bestScore
                          ? rec.bestScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')
                          : `T${level.difficultyTier}`}
                      </span>
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-lg px-2 py-0.5 font-body text-[12px] font-bold ${
                        unlocked ? 'bg-[#00E5FF]/20 text-[#5CEEFF]' : 'bg-[#1F314A] text-[#8EA7C7]'
                      }`}
                    >
                      {unlocked ? (
                        <>
                          <Play className="h-3 w-3 fill-current" />
                          <span className="hidden sm:inline">{s.mapPlay}</span>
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
      </div>
    </RetroArcadeBackdrop>
  );
};
