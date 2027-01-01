import React, { useEffect, useState } from 'react';
import { Award, BookOpen, Flame, Globe, Map, Play, Settings, Shirt, Trophy } from 'lucide-react';
import {
  DailyFactTickerCard,
  PipapDevBadge,
  PixelSpritePreview,
  resolveExplorerRank,
} from '../components/ArcadeUiComponents';
import { ControlsStrip } from '../components/ControlsStrip';
import { FlatEarthTitleBackdropSvg } from '../components/FlatEarthArtwork';
import { computeLevelsCleared } from '../data/AchievementEvaluator';
import { TOTAL_KOTEL_CARDS } from '../data/kotelStoryData';
import { computeTotalScore } from '../data/LocalProgressRepository';
import { DominikSpriteCanvas } from '../game/graphics/DominikRenderer';
import { strings } from '../i18n/locale';
import { useScreenKeyboard } from './useScreenKeyboard';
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
  const kotelRead = save.readKotelCardIds?.length ?? 0;
  const rank = resolveExplorerRank(totalScore, levelsCleared, isEnglish);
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

      <div className="safe-area-shell relative z-10 flex flex-col justify-between gap-1.5 overflow-hidden">
        {/* Top bar — single row, clear labels, large tap target for language */}
        <div className="flex shrink-0 items-center justify-between gap-2 min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <PipapDevBadge />
            <span className="hide-mobile-port truncate font-body text-[14px] font-bold text-[#CBE8FF]">
              {rank}
            </span>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate font-body text-[15px] font-extrabold text-[#FFE875] tabular-nums">
              {save.profileAvatar ? `${save.profileAvatar} ` : ''}{save.playerName} · {totalScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}
            </span>
            <button
              type="button"
              onClick={onToggleLanguage}
              className="flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-2 border-[#00E5FF]/65 bg-[#0D1B2A]/90 px-3 font-body text-[15px] font-extrabold text-[#5CEEFF] hover:bg-[#00E5FF]/20"
            >
              <Globe className="h-4 w-4" />
              {isEnglish ? 'EN' : 'CS'}
            </button>
          </div>
        </div>

        {/* Single-screen menu panel — zero scroll on portrait 412×915 & landscape 915×360 */}
        <div
          className="ui-panel mx-auto flex w-full max-w-4xl flex-col items-center gap-2 overflow-hidden px-3 py-2.5 text-center backdrop-blur-md sm:gap-2.5 sm:px-5 sm:py-3.5"
          style={{ width: 'min(56rem, calc(100vw - 16px))' }}
        >
          <div className="flex flex-col items-center">
            <h1
              className="font-arcade leading-tight tracking-wide text-[#45EBFF]"
              style={{ fontSize: 'clamp(1.2rem, 4.4vh, 2.3rem)' }}
            >
              {isEnglish ? 'FLAT EARTH' : 'PLOCHÁ ZEM'}
            </h1>
            <p className="hide-short-land mt-0.5 font-body text-[14px] font-bold text-[#FFE875]">
              {levelsCleared}/22 · {s.menuHeroSubtitle}
            </p>
            <div className="hide-short-land mt-1 flex items-center justify-center gap-3">
              <PixelSpritePreview kind="collectible" collectibleKind={CollectibleKind.FLAT_COIN} sizePx={26} />
              <DominikSpriteCanvas skin={skin} elapsedSeconds={animTime} actionState={PlayerActionState.RUNNING} size={50} />
              <PixelSpritePreview kind="swatter" turbo frameIndex={Math.floor(animTime * 4) % 4} sizePx={28} />
              <PixelSpritePreview kind="enemy" enemyKind={EnemyKind.PATROL_GLOBER} sizePx={28} />
            </div>
          </div>

          {/* Primary actions: Play (priority) + Levels + One-tap Kotel názorů */}
          <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={onStartCampaign}
              className="col-span-2 flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#39E75F] bg-[#39E75F]/22 px-4 font-body text-[18px] font-extrabold text-[#7DFF9C] transition hover:bg-[#39E75F]/32 sm:col-span-1"
            >
              <Play className="h-5 w-5 shrink-0 fill-current" />
              <span className="truncate">{isEnglish ? 'Play' : 'Hrát'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenWorldMap}
              className="flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#00E5FF] bg-[#00E5FF]/16 px-3 font-body text-[17px] font-extrabold text-[#5CEEFF] transition hover:bg-[#00E5FF]/26"
            >
              <Map className="h-5 w-5 shrink-0" />
              <span className="truncate">{isEnglish ? 'Levels' : 'Levely'}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenSubMenu(SubMenuTab.DEBATE_KOTEL)}
              className="flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-[#FFD600] bg-[#FFD600]/16 px-3 font-body text-[16px] font-extrabold text-[#FFE875] transition hover:bg-[#FFD600]/26 sm:text-[17px]"
            >
              <BookOpen className="h-5 w-5 shrink-0" />
              <span className="truncate">
                {isEnglish ? 'Debate Kotel' : 'Kotel názorů'} ({kotelRead}/{TOTAL_KOTEL_CARDS})
              </span>
            </button>
          </div>

          {/* Secondary actions: >=56px targets, icon + plain text labels */}
          <div className="grid w-full grid-cols-2 gap-1.5 sm:grid-cols-5">
            {secondaryBtns.map((btn, idx) => (
              <button
                key={btn.tab}
                type="button"
                onClick={() => onOpenSubMenu(btn.tab)}
                className={`flex min-h-[56px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 bg-[#0D1B2A]/90 px-2.5 font-body text-[15px] font-bold transition hover:bg-[#16263A] sm:text-[16px] ${btn.color} ${
                  idx === secondaryBtns.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                }`}
              >
                {btn.icon}
                <span className="truncate">{btn.label}</span>
              </button>
            ))}
          </div>

          {/* Controls immediately visible — NO extra click needed */}
          <ControlsStrip isEnglish={isEnglish} variant="menu" />
        </div>

        {/* Fact ticker only when screen height allows (hidden on short phone landscape) */}
        <div className="hide-short-land mx-auto w-full max-w-4xl shrink-0">
          <DailyFactTickerCard isEnglish={isEnglish} className="!px-3.5 !py-2" />
        </div>
      </div>
    </div>
  );
};
