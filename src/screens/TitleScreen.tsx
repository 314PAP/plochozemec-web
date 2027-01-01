import React, { useEffect, useState } from 'react';
import { Award, Flame, Globe, Map, Play, Settings, Shirt, Trophy } from 'lucide-react';
import {
  DailyFactTickerCard,
  PipapDevBadge,
} from '../components/ArcadeUiComponents';
import { ControlsStrip } from '../components/ControlsStrip';
import { FlatEarthTitleBackdropSvg } from '../components/FlatEarthArtwork';
import { computeLevelsCleared } from '../data/AchievementEvaluator';
import { computeTotalScore } from '../data/LocalProgressRepository';
import { DominikSpriteCanvas } from '../game/graphics/DominikRenderer';
import { strings } from '../i18n/locale';
import {
  DominikSkin,
  GameProgressSave,
  PlayerActionState,
  SubMenuTab,
} from '../types/game';
import { useScreenKeyboard } from './useScreenKeyboard';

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
  const relicsFound = save.storyCollectibleIds?.length ?? 0;
  const skin = (save.selectedSkinId as DominikSkin) || DominikSkin.CLASSIC;

  const secondaryBtns: { tab: SubMenuTab; label: string; icon: React.ReactNode; color: string }[] = [
    { tab: SubMenuTab.BOSS_RUSH, label: 'Boss Rush', icon: <Flame className="h-5 w-5 shrink-0" />, color: 'border-[#FF3D57]/65 text-[#FFB35C]' },
    { tab: SubMenuTab.LEADERBOARD, label: isEnglish ? 'Ranks' : 'Žebříček', icon: <Trophy className="h-5 w-5 shrink-0" />, color: 'border-[#FFD600]/65 text-[#FFE875]' },
    { tab: SubMenuTab.ACHIEVEMENTS, label: isEnglish ? 'Trophies' : 'Úspěchy', icon: <Award className="h-5 w-5 shrink-0" />, color: 'border-[#39E75F]/65 text-[#7DFF9C]' },
    { tab: SubMenuTab.SKINS, label: isEnglish ? 'Skins' : 'Skiny', icon: <Shirt className="h-5 w-5 shrink-0" />, color: 'border-[#9D4EDD]/65 text-[#E0BDFF]' },
    { tab: SubMenuTab.SETTINGS, label: isEnglish ? 'Settings' : 'Nastavení', icon: <Settings className="h-5 w-5 shrink-0" />, color: 'border-[#35547A] text-[#D8ECFF]' },
  ];

  return (
    <div className="relative h-[100dvh] max-h-[100dvh] w-full overflow-hidden bg-[#060B13]">
      <FlatEarthTitleBackdropSvg className="pointer-events-none absolute inset-0 h-full w-full opacity-85" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060B13]/82 via-[#08121E]/66 to-[#060B13]/92" />

      <div className="safe-area-shell relative z-10 flex flex-col justify-center overflow-hidden">
        <div
          className="ui-panel mx-auto flex w-full max-w-3xl flex-col gap-2 overflow-hidden px-3 py-2.5 text-center backdrop-blur-md sm:gap-2.5 sm:px-5 sm:py-4"
          style={{ width: 'min(48rem, calc(100vw - 16px))', maxHeight: 'calc(100dvh - 16px)' }}
        >
          {/* Minimal top bar: player + score + CS/EN */}
          <div className="flex items-center justify-between gap-2 min-w-0">
            <div className="flex min-w-0 items-center gap-2">
              <PipapDevBadge className="hidden sm:inline-flex" />
              <span className="truncate font-body text-[15px] font-extrabold text-[#FFE875] tabular-nums sm:text-[16px]">
                {save.profileAvatar ? `${save.profileAvatar} ` : ''}{save.playerName}
                <span className="mx-1.5 opacity-60">·</span>
                {totalScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}
              </span>
            </div>

            <button
              type="button"
              onClick={onToggleLanguage}
              className="flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#00E5FF]/65 bg-[#0D1B2A]/90 px-3 font-body text-[15px] font-extrabold text-[#5CEEFF] hover:bg-[#00E5FF]/20"
            >
              <Globe className="h-4 w-4" />
              {isEnglish ? 'EN' : 'CS'}
            </button>
          </div>

          {/* Title + concise hero line */}
          <div className="flex items-center justify-center gap-3">
            <div className="hide-short-land hidden sm:block">
              <DominikSpriteCanvas skin={skin} elapsedSeconds={animTime} actionState={PlayerActionState.RUNNING} size={48} />
            </div>
            <div className="min-w-0">
              <h1
                className="font-arcade leading-tight tracking-wide text-[#45EBFF]"
                style={{ fontSize: 'clamp(1.2rem, 4.2vh, 2.25rem)' }}
              >
                {isEnglish ? 'FLAT EARTH' : 'PLOCHÁ ZEM'}
              </h1>
              <p className="hide-short-land mt-0.5 truncate font-body text-[14px] font-bold text-[#FFE875]">
                {levelsCleared}/22 · {relicsFound}/22 {isEnglish ? 'relics' : 'relikvií'} · {s.menuHeroSubtitle}
              </p>
            </div>
          </div>

          {/* Primary Play CTA + Levels */}
          <div className="flex flex-col gap-2 sm:grid sm:grid-cols-[1.4fr_1fr]">
            <button
              type="button"
              onClick={onStartCampaign}
              className="flex min-h-[60px] cursor-pointer items-center justify-center gap-2.5 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/24 px-5 font-body text-[20px] font-extrabold uppercase tracking-wide text-[#7DFF9C] transition hover:bg-[#39E75F]/34"
            >
              <Play className="h-6 w-6 shrink-0 fill-current" />
              <span>{isEnglish ? 'Play' : 'Hrát'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenWorldMap}
              className="flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#00E5FF] bg-[#00E5FF]/18 px-4 font-body text-[18px] font-extrabold text-[#5CEEFF] transition hover:bg-[#00E5FF]/28"
            >
              <Map className="h-5 w-5 shrink-0" />
              <span>{isEnglish ? 'Levels' : 'Levely'}</span>
            </button>
          </div>

          {/* Calm 2-column secondary grid (Settings spans both cols) */}
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
            {secondaryBtns.map((btn, idx) => (
              <button
                key={btn.tab}
                type="button"
                onClick={() => onOpenSubMenu(btn.tab)}
                className={`flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 bg-[#0D1B2A]/90 px-3 font-body text-[16px] font-bold transition hover:bg-[#16263A] ${btn.color} ${
                  idx === secondaryBtns.length - 1 ? 'col-span-2' : ''
                }`}
              >
                {btn.icon}
                <span className="truncate">{btn.label}</span>
              </button>
            ))}
          </div>

          {/* Controls immediately visible */}
          <ControlsStrip isEnglish={isEnglish} variant="menu" />

          {/* Fact ticker tucked inside the panel, hidden on short landscape */}
          <div className="hide-short-land">
            <DailyFactTickerCard isEnglish={isEnglish} className="!px-3 !py-1.5" />
          </div>
        </div>
      </div>
    </div>
  );
};
