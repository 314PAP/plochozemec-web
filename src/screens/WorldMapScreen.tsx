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
import { paletteFor } from '../game/graphics/themePalettes';
import { biomeCardSilhouettePath, resolveBiomeSilhouetteKind } from '../game/graphics/visualPolishHelpers';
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
    tab === 'w1' ? mainLevels.slice(0, 8) : tab === 'w2' ? mainLevels.slice(8, 16) : bossLevels;

  const firstUnlocked = visibleLevels.find((l) => unlockedSet.has(l.id));
  useScreenKeyboard({ onBack: onBackMenu, onPrimary: () => { if (firstUnlocked) onSelectLevel(firstUnlocked.id); } });

  const tabs: { id: MapTab; label: string; accent: string }[] = [
    { id: 'w1', label: isEnglish ? 'Worlds 1–8' : 'Světy 1–8', accent: 'border-[#00E5FF] bg-[#00E5FF]/22 text-[#5CEEFF]' },
    { id: 'w2', label: isEnglish ? 'Worlds 9–16' : 'Světy 9–16', accent: 'border-[#39E75F] bg-[#39E75F]/22 text-[#7DFF9C]' },
    { id: 'boss', label: isEnglish ? 'Bonus Bosses' : 'Bonus bossové', accent: 'border-[#FF3D57] bg-[#FF3D57]/22 text-[#FFE875]' },
  ];

  return (
    <RetroArcadeBackdrop>
      <div className="fluid-shell mx-auto" style={{ width: 'min(70rem, 100%)' }}>
        <div className="fluid-stack fluid-stack-fill my-auto">
          <div className="fluid-header">
            <div className="flex min-w-0 items-center" style={{ gap: 'var(--ui-gap-sm)' }}>
              <button
                type="button"
                onClick={onBackMenu}
                className="fluid-btn-sm flex shrink-0 cursor-pointer items-center border-2 border-[#35547A] bg-[#16263A] font-body font-extrabold text-[#D8ECFF] hover:border-[#00E5FF]"
              >
                <ArrowLeft className="fluid-icon-sm" />
                <span>{s.navMenu}</span>
              </button>
              <h1 className="truncate py-1 font-arcade leading-normal text-[#5CEEFF]" style={{ fontSize: 'var(--ui-text-lg)' }}>
                {s.mapTitle}
              </h1>
            </div>
            <div className="shrink-0 font-body font-extrabold text-[#FFE875] tabular-nums" style={{ fontSize: 'var(--ui-text-sm)' }}>
              {collectibleSet.size}/22 ✨
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-3" style={{ gap: 'var(--ui-gap-sm)' }}>
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTab(t.id)}
                  className={`fluid-btn flex cursor-pointer items-center justify-center border-2 font-body font-extrabold transition ${
                    active ? t.accent : 'border-[#35547A] bg-[#0D1B2A]/90 text-[#CBE8FF] hover:border-[#00E5FF]/60'
                  }`}
                  style={{ padding: '0 clamp(4px, 1dvw, 12px)' }}
                >
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>

          <div
            className={`ui-scroll grid min-h-0 flex-1 ${tab === 'boss' ? 'ultra-map-boss-grid grid-cols-2 sm:grid-cols-3' : 'ultra-map-grid grid-cols-2 sm:grid-cols-4'}`}
            style={{ gap: 'var(--ui-gap-sm)' }}
          >
            {visibleLevels.map((level) => {
              const unlocked = unlockedSet.has(level.id);
              const rec = save.levelRecords[level.id];
              const stars = rec ? Math.max(rec.stars, computeLevelStars(rec.bestScore, rec.completed, level.isBonusBoss)) : 0;
              const story = getStoryForLevel(level.id);
              const hasRelic = story ? collectibleSet.has(story.collectible.id) : false;
              const factLine = story ? (isEnglish ? story.checkpointFactEn : story.checkpointFactCz) : '';
              const pal = paletteFor(level.worldTheme);
              const thumbBg = `linear-gradient(90deg, ${pal.thumbnailStops[0]}, ${pal.thumbnailStops[1]}, ${pal.thumbnailStops[2]})`;
              const silhouetteD = biomeCardSilhouettePath(resolveBiomeSilhouetteKind(level.worldTheme));

              return (
                <button
                  key={level.id}
                  type="button"
                  disabled={!unlocked}
                  title={factLine || undefined}
                  onClick={() => unlocked && onSelectLevel(level.id)}
                  className={`btn-press relative flex min-h-0 flex-col justify-between overflow-hidden border-2 text-left ${
                    !unlocked
                      ? 'cursor-not-allowed border-[#22354E] bg-[#0B1522]/82 opacity-65'
                      : level.isBonusBoss
                        ? 'cursor-pointer border-[#FF3D57]/75 bg-[#22101A]/90 hover:border-[#FFD600]'
                        : rec?.completed
                          ? 'cursor-pointer border-[#39E75F]/75 bg-[#0D2322]/90 hover:border-[#39E75F]'
                          : 'cursor-pointer border-[#00E5FF]/65 bg-[#0D1B2A]/92 hover:border-[#00E5FF]'
                  }`}
                  style={{
                    borderRadius: 'calc(var(--ui-radius) * 0.88)',
                    padding: 'calc(var(--ui-pad-sm) + 3px) clamp(6px, 1.3dvw, 12px) var(--ui-pad-sm)',
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[5px]"
                    style={{ backgroundImage: thumbBg, opacity: unlocked ? 0.96 : 0.45 }}
                  />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 240 48"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] w-full"
                    style={{ opacity: unlocked ? 0.16 : 0.08 }}
                  >
                    <path d={silhouetteD} fill={pal.domeAccent} />
                  </svg>
                  <div className="relative z-10 min-w-0">
                    <div className="flex items-start justify-between gap-1.5">
                      <span
                        className="line-clamp-2 font-body font-extrabold leading-snug text-[#F4F8FF]"
                        style={{ fontSize: 'var(--ui-text-base)' }}
                      >
                        {getLocalizedLevelTitle(level, isEnglish)}
                      </span>
                      {!unlocked && <Lock className="fluid-icon-sm mt-0.5 text-[#7F9ABB]" />}
                    </div>
                    {unlocked && (
                      <div className="mt-1 flex items-center">
                        <ArcadeStarsRow stars={stars} sizeClass="h-4 w-4 shrink-0" />
                      </div>
                    )}
                    {factLine && (
                      <p
                        className="fluid-sub-opt mt-1 line-clamp-2 font-body font-medium leading-snug text-[#CBE8FF]/90"
                        style={{ fontSize: 'var(--ui-text-xs)' }}
                      >
                        {factLine}
                      </p>
                    )}
                  </div>

                  <div
                    className="relative z-10 mt-1.5 flex items-center justify-between gap-1 border-t border-[#2B4466]/65 pt-1.5"
                    style={{ fontSize: 'var(--ui-text-sm)' }}
                  >
                    <span
                      className={`inline-flex min-w-0 items-center gap-1 truncate font-body font-bold tabular-nums ${
                        hasRelic ? 'text-[#FFE875]' : 'text-[#89A2C2]'
                      }`}
                    >
                      {story && (
                        <span className={hasRelic ? 'opacity-100' : 'opacity-35 grayscale'} aria-hidden="true">
                          {story.collectible.icon}
                        </span>
                      )}
                      <span className="truncate">
                        {rec?.bestScore ? rec.bestScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ') : `T${level.difficultyTier}`}
                      </span>
                    </span>
                    <span
                      className={`inline-flex shrink-0 items-center gap-0.5 rounded-lg px-1.5 py-0.5 font-body font-bold ${
                        unlocked ? 'bg-[#00E5FF]/20 text-[#5CEEFF]' : 'bg-[#1F314A] text-[#8EA7C7]'
                      }`}
                    >
                      {unlocked ? <Play className="h-3 w-3 fill-current" /> : s.mapLocked}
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
