import React, { useEffect, useState } from 'react';
import {
  Award,
  Flame,
  Globe,
  Map,
  Play,
  Settings,
  Shirt,
  Trophy,
} from 'lucide-react';
import {
  DailyFactTickerCard,
  PipapDevBadge,
  PixelSpritePreview,
  resolveExplorerRank,
} from '../components/ArcadeUiComponents';
import { computeLevelsCleared } from '../data/AchievementEvaluator';
import { computeTotalScore } from '../data/LocalProgressRepository';
import { DominikSpriteCanvas } from '../game/graphics/DominikRenderer';
import { strings } from '../i18n/locale';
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

  useEffect(() => {
    const id = window.setInterval(() => setAnimTime((t) => t + 0.08), 80);
    return () => window.clearInterval(id);
  }, []);

  const totalScore = computeTotalScore(save);
  const levelsCleared = computeLevelsCleared(save);
  const rank = resolveExplorerRank(totalScore, levelsCleared, isEnglish);
  const skin = (save.selectedSkinId as DominikSkin) || DominikSkin.CLASSIC;

  const secondaryBtns: { tab: SubMenuTab; label: string; icon: React.ReactNode; color: string }[] = [
    {
      tab: SubMenuTab.BOSS_RUSH,
      label: 'BOSS RUSH',
      icon: <Flame className="h-3.5 w-3.5" />,
      color: 'border-[#FF3D57]/60 text-[#FF9F1C] hover:border-[#FF3D57]',
    },
    {
      tab: SubMenuTab.LEADERBOARD,
      label: s.leaderboardTitle.split(' ')[0],
      icon: <Trophy className="h-3.5 w-3.5" />,
      color: 'border-[#FFD600]/60 text-[#FFD600] hover:border-[#FFD600]',
    },
    {
      tab: SubMenuTab.ACHIEVEMENTS,
      label: isEnglish ? 'TROPHIES' : 'ÚSPĚCHY',
      icon: <Award className="h-3.5 w-3.5" />,
      color: 'border-[#39E75F]/60 text-[#39E75F] hover:border-[#39E75F]',
    },
    {
      tab: SubMenuTab.SKINS,
      label: isEnglish ? 'SKINS' : 'SKINY',
      icon: <Shirt className="h-3.5 w-3.5" />,
      color: 'border-[#9D4EDD]/65 text-[#D2A8FF] hover:border-[#9D4EDD]',
    },
    {
      tab: SubMenuTab.SETTINGS,
      label: isEnglish ? 'SETTINGS' : 'NASTAVENÍ',
      icon: <Settings className="h-3.5 w-3.5" />,
      color: 'border-[#2B4466] text-[#A8E6FF] hover:border-[#00E5FF]',
    },
  ];

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#060B13]">
      {/* Hero background */}
      <img
        src="./images/img_title_flat_earth_1795470118354.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060B13]/82 via-[#08121E]/68 to-[#060B13]/92" />

      <div className="safe-area-shell relative z-10 flex h-full w-full flex-col justify-between gap-2">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            <PipapDevBadge />
            <span
              className="rounded-full border border-[#00E5FF]/40 bg-[#0D1B2A]/82 px-2.5 py-0.5 font-arcade text-[#A8E6FF]"
              style={{ fontSize: 'clamp(0.46rem, 1.15vh, 0.62rem)' }}
            >
              0.00° • {rank}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className="rounded-full border border-[#FFD600]/45 bg-[#0D1B2A]/82 px-2.5 py-0.5 font-arcade text-[#FFD600]"
              style={{ fontSize: 'clamp(0.46rem, 1.15vh, 0.62rem)' }}
            >
              {save.playerName} • {totalScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')} •{' '}
              {levelsCleared}/22
            </span>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="flex cursor-pointer items-center gap-1 rounded-full border border-[#00E5FF]/60 bg-[#0D1B2A]/88 px-2.5 py-0.5 font-arcade text-[#00E5FF] hover:bg-[#00E5FF]/20"
              style={{ fontSize: 'clamp(0.48rem, 1.2vh, 0.64rem)' }}
            >
              <Globe className="h-3 w-3" />
              {isEnglish ? 'EN' : 'CS'}
            </button>
          </div>
        </div>

        {/* Center landscape hero card */}
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center justify-center gap-[clamp(0.45rem,1.8vh,0.95rem)] rounded-2xl border-2 border-[#00E5FF]/50 bg-[#0A1626]/78 px-[clamp(0.9rem,3vw,2rem)] py-[clamp(0.65rem,2.4vh,1.35rem)] text-center backdrop-blur-md shadow-[0_0_40px_rgba(0,229,255,0.16)]">
          <div className="flex flex-col items-center">
            <div className="relative select-none leading-none">
              <span
                className="block font-arcade tracking-wider text-[#00E5FF] drop-shadow-[0_3px_0_#0A3656]"
                style={{ fontSize: 'clamp(1.25rem, 6.2vh, 2.75rem)' }}
              >
                {isEnglish ? 'FLAT EARTH' : 'PLOCHÁ ZEM'}
              </span>
              <span
                className="mt-0.5 block font-arcade tracking-widest text-[#FFD600]"
                style={{ fontSize: 'clamp(0.55rem, 1.9vh, 0.85rem)' }}
              >
                {s.menuHeroSubtitle}
              </span>
            </div>

            {/* Animated Pixel Showcase */}
            <div className="mt-[clamp(0.25rem,1vh,0.6rem)] flex items-center justify-center gap-[clamp(0.5rem,2vw,1.1rem)]">
              <PixelSpritePreview
                kind="collectible"
                collectibleKind={CollectibleKind.FLAT_COIN}
                sizePx={30}
              />
              <DominikSpriteCanvas
                skin={skin}
                elapsedSeconds={animTime}
                actionState={PlayerActionState.RUNNING}
                size={68}
              />
              <PixelSpritePreview
                kind="swatter"
                turbo
                frameIndex={Math.floor(animTime * 4) % 4}
                sizePx={32}
              />
              <PixelSpritePreview
                kind="enemy"
                enemyKind={EnemyKind.PATROL_GLOBER}
                sizePx={34}
              />
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex w-full max-w-xl flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={onStartCampaign}
              className="flex flex-1 min-w-[10.5rem] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-gradient-to-r from-[#124B29] to-[#1A6B38] px-5 py-[clamp(0.45rem,1.5vh,0.72rem)] font-arcade text-[#F4F8FF] shadow-[0_0_22px_rgba(57,231,95,0.3)] transition hover:brightness-110"
              style={{ fontSize: 'clamp(0.66rem, 2vh, 0.92rem)' }}
            >
              <Play className="h-4 w-4 fill-[#39E75F] text-[#39E75F]" />
              {s.menuMainCampaign}
            </button>
            <button
              type="button"
              onClick={onOpenWorldMap}
              className="flex flex-1 min-w-[9.5rem] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#00E5FF] bg-[#0D2E44] px-4 py-[clamp(0.45rem,1.5vh,0.72rem)] font-arcade text-[#00E5FF] transition hover:bg-[#00E5FF]/20"
              style={{ fontSize: 'clamp(0.6rem, 1.8vh, 0.84rem)' }}
            >
              <Map className="h-4 w-4" />
              {s.menuSelectWorld}
            </button>
          </div>

          {/* Secondary Menu Row */}
          <div className="grid w-full max-w-3xl grid-cols-3 gap-1.5 sm:grid-cols-5">
            {secondaryBtns.map((btn) => (
              <button
                key={btn.tab}
                type="button"
                onClick={() => onOpenSubMenu(btn.tab)}
                className={`flex cursor-pointer items-center justify-center gap-1 rounded-xl border bg-[#0D1B2A]/90 px-2 py-[clamp(0.32rem,1.1vh,0.55rem)] font-arcade transition hover:bg-[#16263A] ${btn.color}`}
                style={{ fontSize: 'clamp(0.44rem, 1.2vh, 0.6rem)' }}
              >
                {btn.icon}
                <span className="truncate">{btn.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom daily fact ticker */}
        <div className="mx-auto w-full max-w-4xl">
          <DailyFactTickerCard isEnglish={isEnglish} />
        </div>
      </div>
    </div>
  );
};
