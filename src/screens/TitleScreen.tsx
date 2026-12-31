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
    {
      tab: SubMenuTab.BOSS_RUSH,
      label: 'Boss Rush',
      icon: <Flame className="h-4 w-4 shrink-0" />,
      color: 'border-[#FF3D57]/70 text-[#FFB35C] hover:border-[#FF3D57]',
    },
    {
      tab: SubMenuTab.LEADERBOARD,
      label: s.leaderboardTitle.split(' ')[0],
      icon: <Trophy className="h-4 w-4 shrink-0" />,
      color: 'border-[#FFD600]/65 text-[#FFE875] hover:border-[#FFD600]',
    },
    {
      tab: SubMenuTab.ACHIEVEMENTS,
      label: isEnglish ? 'Trophies' : 'Úspěchy',
      icon: <Award className="h-4 w-4 shrink-0" />,
      color: 'border-[#39E75F]/65 text-[#7DFF9C] hover:border-[#39E75F]',
    },
    {
      tab: SubMenuTab.SKINS,
      label: isEnglish ? 'Skins' : 'Skiny',
      icon: <Shirt className="h-4 w-4 shrink-0" />,
      color: 'border-[#9D4EDD]/70 text-[#E0BDFF] hover:border-[#B87CFF]',
    },
    {
      tab: SubMenuTab.SETTINGS,
      label: isEnglish ? 'Settings' : 'Nastavení',
      icon: <Settings className="h-4 w-4 shrink-0" />,
      color: 'border-[#35547A] text-[#D8ECFF] hover:border-[#00E5FF]',
    },
  ];

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#060B13]">
      <FlatEarthTitleBackdropSvg className="pointer-events-none absolute inset-0 h-full w-full opacity-90" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060B13]/82 via-[#08121E]/64 to-[#060B13]/92" />

      <div className="safe-area-shell relative z-10 flex h-full w-full flex-col justify-between gap-2.5">
        {/* Top bar — clean unboxed metadata */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <PipapDevBadge />
            <span
              className="font-body font-semibold text-[#CBE8FF] whitespace-nowrap"
              style={{ fontSize: 'clamp(0.82rem, 1.4vw, 1rem)' }}
            >
              0.00° · {rank}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className="font-body font-bold text-[#FFE875] whitespace-nowrap tabular-nums"
              style={{ fontSize: 'clamp(0.82rem, 1.4vw, 1rem)' }}
            >
              {save.playerName} · {totalScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')} · {levelsCleared}/22
            </span>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#00E5FF]/65 bg-[#0D1B2A]/92 px-3 py-1.5 font-body font-bold text-[#5CEEFF] hover:bg-[#00E5FF]/20 whitespace-nowrap"
              style={{ fontSize: 'clamp(0.82rem, 1.35vw, 0.98rem)' }}
            >
              <Globe className="h-4 w-4" />
              {isEnglish ? 'EN' : 'CS'}
            </button>
          </div>
        </div>

        {/* Center hero card */}
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-[clamp(0.6rem,2vh,1.25rem)] rounded-2xl border-2 border-[#00E5FF]/55 bg-[#091524]/82 px-[clamp(1rem,3.5vw,2.5rem)] py-[clamp(0.8rem,2.8vh,1.7rem)] text-center backdrop-blur-md shadow-[0_0_44px_rgba(0,229,255,0.18)]">
          <div className="flex flex-col items-center">
            <h1
              className="font-arcade tracking-wider text-[#45EBFF] drop-shadow-[0_4px_0_#0A3656]"
              style={{ fontSize: 'clamp(1.65rem, 6.2vh, 3.6rem)', lineHeight: 1.05 }}
            >
              {isEnglish ? 'FLAT EARTH' : 'PLOCHÁ ZEM'}
            </h1>
            <p
              className="mt-1.5 font-body font-bold tracking-wide text-[#FFE875]"
              style={{ fontSize: 'clamp(0.92rem, 2.2vh, 1.3rem)' }}
            >
              {s.menuHeroSubtitle}
            </p>

            {/* Animated Pixel Showcase */}
            <div className="mt-[clamp(0.35rem,1.2vh,0.8rem)] flex items-center justify-center gap-[clamp(0.75rem,2.4vw,1.5rem)]">
              <PixelSpritePreview
                kind="collectible"
                collectibleKind={CollectibleKind.FLAT_COIN}
                sizePx={38}
              />
              <DominikSpriteCanvas
                skin={skin}
                elapsedSeconds={animTime}
                actionState={PlayerActionState.RUNNING}
                size={84}
              />
              <PixelSpritePreview
                kind="swatter"
                turbo
                frameIndex={Math.floor(animTime * 4) % 4}
                sizePx={40}
              />
              <PixelSpritePreview
                kind="enemy"
                enemyKind={EnemyKind.PATROL_GLOBER}
                sizePx={42}
              />
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex w-full max-w-2xl flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onStartCampaign}
              className="flex flex-1 min-w-[12rem] cursor-pointer items-center justify-center gap-2.5 rounded-xl border-2 border-[#39E75F] bg-gradient-to-r from-[#13542E] to-[#1D7840] px-6 py-[clamp(0.55rem,1.7vh,0.9rem)] font-body font-extrabold text-[#FFFFFF] shadow-[0_0_24px_rgba(57,231,95,0.3)] transition hover:brightness-110 whitespace-nowrap"
              style={{ fontSize: 'clamp(0.96rem, 2.2vh, 1.24rem)' }}
            >
              <Play className="h-5 w-5 fill-[#7DFF9C] text-[#7DFF9C]" />
              {s.menuMainCampaign}
            </button>
            <button
              type="button"
              onClick={onOpenWorldMap}
              className="flex flex-1 min-w-[11rem] cursor-pointer items-center justify-center gap-2.5 rounded-xl border-2 border-[#00E5FF] bg-[#0D2E44] px-5 py-[clamp(0.55rem,1.7vh,0.9rem)] font-body font-bold text-[#7CEEFF] transition hover:bg-[#00E5FF]/20 whitespace-nowrap"
              style={{ fontSize: 'clamp(0.94rem, 2vh, 1.18rem)' }}
            >
              <Map className="h-5 w-5" />
              {s.menuSelectWorld}
            </button>
          </div>

          {/* Secondary Menu Row */}
          <div className="grid w-full max-w-4xl grid-cols-3 gap-2 sm:grid-cols-5">
            {secondaryBtns.map((btn) => (
              <button
                key={btn.tab}
                type="button"
                onClick={() => onOpenSubMenu(btn.tab)}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 bg-[#0D1B2A]/92 px-3 py-[clamp(0.42rem,1.3vh,0.7rem)] font-body font-bold transition hover:bg-[#162940] whitespace-nowrap ${btn.color}`}
                style={{ fontSize: 'clamp(0.8rem, 1.45vw, 1rem)' }}
              >
                {btn.icon}
                <span className="truncate">{btn.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom daily fact ticker + PC keyboard hint */}
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-1.5">
          <DailyFactTickerCard isEnglish={isEnglish} />
          <KeyboardHintBadge showEsc={false} />
        </div>
      </div>
    </div>
  );
};
