import React, { useEffect, useState } from 'react';
import { Award, Flame, Globe, Map, Play, Settings, Shirt, Trophy } from 'lucide-react';
import {
  DailyFactTickerCard,
  PipapDevBadge,
  PixelSpritePreview,
  resolveExplorerRank,
} from '../components/ArcadeUiComponents';
import { FlatEarthTitleBackdropSvg } from '../components/FlatEarthArtwork';
import { computeLevelsCleared } from '../data/AchievementEvaluator';
import { computeTotalScore } from '../data/LocalProgressRepository';
import { DominikSpriteCanvas } from '../game/graphics/DominikRenderer';
import { strings } from '../i18n/locale';
import { KeyboardHintBadge, useScreenKeyboard } from './useScreenKeyboard';
import {
  CollectibleKind,
  DominikSkin,
  EnemyKind,
  GameProgressSave,
  PlayerActionState,
  SubMenuTab,
} from '../types/game';

export interface TitleScreenProps {
  save: GameProgressSave;
  isEnglish: boolean;
  onToggleLanguage: () => void;
  onStartCampaign: () => void;
  onOpenWorldMap: () => void;
  onOpenSubMenu: (tab: SubMenuTab) => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  save,
  isEnglish,
  onToggleLanguage,
  onStartCampaign,
  onOpenWorldMap,
  onOpenSubMenu,
}) => {
  const s = strings();
  const [animTime, setAnimTime] = useState(0);
  useScreenKeyboard({ onPrimary: onStartCampaign });

  useEffect(() => {
    const id = window.setInterval(() => setAnimTime((t) => t + 0.08), 80);
    return () => window.clearInterval(id);
  }, []);

  const totalScore = computeTotalScore(save);
  const levelsCleared = computeLevelsCleared(save);
  const rank = resolveExplorerRank(totalScore, levelsCleared, isEnglish);
  const skin = (save.selectedSkinId as DominikSkin) || DominikSkin.CLASSIC;

  const secondaryBtns: { tab: SubMenuTab; label: string; icon: React.ReactNode; color: string }[] = [
    { tab: SubMenuTab.BOSS_RUSH, label: 'Boss Rush', icon: <Flame className="h-4 w-4 shrink-0" />, color: 'border-[#FF3D57]/65 text-[#FFB35C]' },
    { tab: SubMenuTab.LEADERBOARD, label: isEnglish ? 'Ranks' : 'Žebříček', icon: <Trophy className="h-4 w-4 shrink-0" />, color: 'border-[#FFD600]/65 text-[#FFE875]' },
    { tab: SubMenuTab.ACHIEVEMENTS, label: isEnglish ? 'Trophies' : 'Úspěchy', icon: <Award className="h-4 w-4 shrink-0" />, color: 'border-[#39E75F]/65 text-[#7DFF9C]' },
    { tab: SubMenuTab.SKINS, label: isEnglish ? 'Skins' : 'Skiny', icon: <Shirt className="h-4 w-4 shrink-0" />, color: 'border-[#9D4EDD]/65 text-[#E0BDFF]' },
    { tab: SubMenuTab.SETTINGS, label: isEnglish ? 'Settings' : 'Nastavení', icon: <Settings className="h-4 w-4 shrink-0" />, color: 'border-[#35547A] text-[#D8ECFF]' },
  ];

  return (
    <div className="relative h-[100dvh] max-h-[100dvh] w-full overflow-hidden bg-[#060B13]">
      <FlatEarthTitleBackdropSvg className="pointer-events-none absolute inset-0 h-full w-full opacity-85" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060B13]/82 via-[#08121E]/66 to-[#060B13]/92" />

      <div className="safe-area-shell relative z-10 flex flex-col justify-between gap-2">
        {/* Compact single-row top header */}
        <div className="flex shrink-0 items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <PipapDevBadge />
            <span className="hide-mobile-port truncate font-body text-[13px] font-semibold text-[#CBE8FF]">
              {rank}
            </span>
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <span className="truncate font-body text-[13px] font-bold text-[#FFE875] tabular-nums">
              {save.profileAvatar ? `${save.profileAvatar} ` : ''}{save.playerName} · {totalScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}
            </span>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#00E5FF]/65 bg-[#0D1B2A]/90 px-2.5 font-body text-[13px] font-bold text-[#5CEEFF] hover:bg-[#00E5FF]/20"
            >
              <Globe className="h-3.5 w-3.5" />
              {isEnglish ? 'EN' : 'CS'}
            </button>
          </div>
        </div>

        {/* Minimalist centered menu card */}
        <div
          className="ui-panel mx-auto flex w-full max-w-3xl flex-col items-center gap-2.5 overflow-hidden px-3.5 py-3 text-center backdrop-blur-md sm:gap-3.5 sm:px-6 sm:py-4"
          style={{ width: 'min(48rem, calc(100vw - 20px))' }}
        >
          <div className="flex flex-col items-center">
            <h1
              className="font-arcade leading-tight tracking-wide text-[#45EBFF]"
              style={{ fontSize: 'clamp(1.25rem, 4.8vh, 2.5rem)' }}
            >
              {isEnglish ? 'FLAT EARTH' : 'PLOCHÁ ZEM'}
            </h1>
            <p className="hide-short-land mt-0.5 font-body text-[13px] font-semibold text-[#FFE875] sm:text-sm">
              {levelsCleared}/22 · {s.menuHeroSubtitle}
            </p>
            <div className="hide-short-land mt-1.5 flex items-center justify-center gap-3">
              <PixelSpritePreview kind="collectible" collectibleKind={CollectibleKind.FLAT_COIN} sizePx={28} />
              <DominikSpriteCanvas skin={skin} elapsedSeconds={animTime} actionState={PlayerActionState.RUNNING} size={58} />
              <PixelSpritePreview kind="swatter" turbo frameIndex={Math.floor(animTime * 4) % 4} sizePx={30} />
              <PixelSpritePreview kind="enemy" enemyKind={EnemyKind.PATROL_GLOBER} sizePx={30} />
            </div>
          </div>

          {/* Primary actions on top */}
          <div className="grid w-full max-w-xl grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onStartCampaign}
              className="ui-btn-min flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/22 px-3 font-body text-[14px] font-extrabold text-[#7DFF9C] transition hover:bg-[#39E75F]/32 sm:text-base"
            >
              <Play className="h-4 w-4 shrink-0 fill-current" />
              <span className="truncate">{isEnglish ? 'Play' : 'Hrát'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenWorldMap}
              className="ui-btn-min flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#00E5FF] bg-[#00E5FF]/15 px-3 font-body text-[14px] font-bold text-[#5CEEFF] transition hover:bg-[#00E5FF]/25 sm:text-base"
            >
              <Map className="h-4 w-4 shrink-0" />
              <span className="truncate">{isEnglish ? 'Levels' : 'Levely'}</span>
            </button>
          </div>

          {/* Compact secondary grid: 2 cols on narrow portrait (Settings full-width), 5 cols on landscape/desktop */}
          <div className="grid w-full max-w-2xl grid-cols-2 gap-1.5 sm:grid-cols-5">
            {secondaryBtns.map((btn, idx) => (
              <button
                key={btn.tab}
                type="button"
                onClick={() => onOpenSubMenu(btn.tab)}
                className={`ui-btn-min flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border bg-[#0D1B2A]/90 px-2 font-body text-[13px] font-bold transition hover:bg-[#16263A] ${btn.color} ${
                  idx === secondaryBtns.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                }`}
              >
                {btn.icon}
                <span className="truncate">{btn.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Compact fact bar (hidden on very short phone landscape so buttons never scroll) */}
        <div className="hide-short-land mx-auto flex w-full max-w-3xl shrink-0 flex-col items-center gap-1">
          <DailyFactTickerCard isEnglish={isEnglish} className="!px-3.5 !py-2" />
          <KeyboardHintBadge showEsc={false} className="hidden lg:inline-flex" />
        </div>
      </div>
    </div>
  );
};
