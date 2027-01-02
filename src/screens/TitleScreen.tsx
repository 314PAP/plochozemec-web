import React, { useEffect, useState } from 'react';
import { Award, Download, Flame, Globe, Map, RefreshCw, Play, Settings, Shirt, Trophy } from 'lucide-react';
import { DailyFactTickerCard, PipapDevBadge } from '../components/ArcadeUiComponents';
import { ControlsStrip } from '../components/ControlsStrip';
import { FlatEarthTitleBackdropSvg } from '../components/FlatEarthArtwork';
import { computeLevelsCleared } from '../data/AchievementEvaluator';
import { computeTotalScore } from '../data/LocalProgressRepository';
import { computeTotalStars, MAX_TOTAL_STARS } from '../game/engine/gameplayPolishHelpers';
import { DominikSpriteCanvas } from '../game/graphics/DominikRenderer';
import { strings } from '../i18n/locale';
import { usePwaLifecycle } from '../pwa/usePwaLifecycle';
import { DominikSkin, GameProgressSave, PlayerActionState, SubMenuTab } from '../types/game';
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
  const pwa = usePwaLifecycle();
  useScreenKeyboard({ onPrimary: onStartCampaign });

  useEffect(() => {
    const id = window.setInterval(() => setAnimTime((t) => t + 0.08), 80);
    return () => window.clearInterval(id);
  }, []);

  const totalScore = computeTotalScore(save);
  const totalStars = computeTotalStars(save);
  const levelsCleared = computeLevelsCleared(save);
  const relicsFound = save.storyCollectibleIds?.length ?? 0;
  const skin = (save.selectedSkinId as DominikSkin) || DominikSkin.CLASSIC;

  const secondaryBtns: { tab: SubMenuTab; label: string; icon: React.ReactNode; color: string }[] = [
    { tab: SubMenuTab.BOSS_RUSH, label: 'Boss Rush', icon: <Flame className="fluid-icon-sm" />, color: 'border-[#FF3D57]/65 text-[#FFB35C]' },
    { tab: SubMenuTab.LEADERBOARD, label: isEnglish ? 'Ranks' : 'Žebříček', icon: <Trophy className="fluid-icon-sm" />, color: 'border-[#FFD600]/65 text-[#FFE875]' },
    { tab: SubMenuTab.ACHIEVEMENTS, label: isEnglish ? 'Trophies' : 'Úspěchy', icon: <Award className="fluid-icon-sm" />, color: 'border-[#39E75F]/65 text-[#7DFF9C]' },
    { tab: SubMenuTab.SKINS, label: isEnglish ? 'Skins' : 'Skiny', icon: <Shirt className="fluid-icon-sm" />, color: 'border-[#9D4EDD]/65 text-[#E0BDFF]' },
    { tab: SubMenuTab.SETTINGS, label: isEnglish ? 'Settings' : 'Nastavení', icon: <Settings className="fluid-icon-sm" />, color: 'border-[#35547A] text-[#D8ECFF]' },
  ];

  return (
    <div className="fluid-root relative bg-[#060B13]">
      <FlatEarthTitleBackdropSvg className="pointer-events-none absolute inset-0 h-full w-full opacity-85" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#060B13]/82 via-[#08121E]/66 to-[#060B13]/92" />

      <div className="fluid-shell relative z-10">
        <div
          className="fluid-panel fluid-title-panel mx-auto w-full text-center backdrop-blur-md"
          style={{ width: 'min(62rem, 100%)', padding: 'clamp(8px, 2.1dvh, 24px) clamp(10px, 2.2dvw, 28px)', gap: 'clamp(6px, 1.55dvh, 16px)' }}
        >
          {/* Minimal top bar: inline title (ultra-short) + player + score + stars + PWA buttons + CS/EN */}
          <div className="title-topbar">
            <div className="title-player-group">
              <PipapDevBadge className="hidden sm:inline-flex" />
              <span
                className="title-heading-inline font-arcade leading-none text-[#45EBFF]"
                style={{ fontSize: 'var(--ui-text-xl)' }}
              >
                {isEnglish ? 'FLAT EARTH' : 'PLOCHÁ ZEM'}
              </span>
              <span
                className="truncate font-body font-extrabold text-[#FFE875] tabular-nums"
                style={{ fontSize: 'var(--ui-text-base)' }}
              >
                {save.profileAvatar ? `${save.profileAvatar} ` : ''}{save.playerName}
                <span className="mx-1 opacity-60">·</span>
                {totalScore.toLocaleString(isEnglish ? 'en-US' : 'cs-CZ')}
                <span className="ml-1.5 text-[#FFD600]" data-testid="menu-total-stars">
                  ★{totalStars}/{MAX_TOTAL_STARS}
                </span>
              </span>
            </div>

            {(pwa.updateAvailable || pwa.canInstall) && (
              <div className="title-pwa-actions">
                {pwa.updateAvailable && (
                  <button
                    type="button"
                    onClick={pwa.applyUpdate}
                    className="title-pwa-btn btn-press flex cursor-pointer items-center border-2 border-[#39E75F]/80 bg-[#39E75F]/20 font-body font-extrabold text-[#7DFF9C] hover:bg-[#39E75F]/32"
                  >
                    <RefreshCw className="fluid-icon-sm" />
                    <span>{isEnglish ? 'Update' : 'Aktualizovat'}</span>
                  </button>
                )}
                {pwa.canInstall && (
                  <button
                    type="button"
                    onClick={() => { void pwa.installApp(); }}
                    className="title-pwa-btn btn-press flex cursor-pointer items-center border-2 border-[#FFD600]/75 bg-[#FFD600]/16 font-body font-extrabold text-[#FFE875] hover:bg-[#FFD600]/28"
                  >
                    <Download className="fluid-icon-sm" />
                    <span>{isEnglish ? 'Install' : 'Nainstalovat'}</span>
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={onToggleLanguage}
              className="title-lang-btn fluid-btn-sm flex cursor-pointer items-center border-2 border-[#00E5FF]/65 bg-[#0D1B2A]/90 font-body font-extrabold text-[#5CEEFF] hover:bg-[#00E5FF]/20"
            >
              <Globe className="fluid-icon-sm" />
              <span>{isEnglish ? 'EN' : 'CS'}</span>
            </button>
          </div>

          {/* Title + sprite (merges into topbar on ultra-short <=260px height) */}
          <div className="title-hero-block flex shrink-0 items-center justify-center" style={{ gap: 'var(--ui-gap)' }}>
            <div className="fluid-decor-opt hidden sm:block">
              <DominikSpriteCanvas skin={skin} elapsedSeconds={animTime} actionState={PlayerActionState.RUNNING} size={58} />
            </div>
            <div className="min-w-0">
              <h1
                className="py-0.5 font-arcade leading-normal tracking-wide text-[#45EBFF] drop-shadow-[0_2px_14px_rgba(0,229,255,0.36)]"
                style={{ fontSize: 'var(--ui-text-xl)' }}
              >
                {isEnglish ? 'FLAT EARTH' : 'PLOCHÁ ZEM'}
              </h1>
              <p
                className="fluid-sub-opt truncate font-body font-bold text-[#FFE875]"
                style={{ fontSize: 'var(--ui-text-sm)' }}
              >
                {levelsCleared}/22 · {relicsFound}/22 {isEnglish ? 'relics' : 'relikvií'} · {s.menuHeroSubtitle}
              </p>
            </div>
          </div>

          {/* Primary Play + Levels */}
          <div className="title-primary-grid">
            <button
              type="button"
              data-start="true"
              onClick={onStartCampaign}
              className="fluid-btn-lg play-cta-sheen btn-press flex cursor-pointer items-center justify-center border-2 border-[#39E75F] bg-[#39E75F]/26 font-body font-extrabold uppercase tracking-wide text-[#7DFF9C] shadow-[0_0_20px_rgba(57,231,95,0.22)] hover:bg-[#39E75F]/36"
            >
              <Play className="fluid-icon fill-current" />
              <span className="truncate">{isEnglish ? 'Play' : 'Hrát'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenWorldMap}
              className="fluid-btn-lg btn-press flex cursor-pointer items-center justify-center border-2 border-[#00E5FF] bg-[#00E5FF]/18 font-body font-extrabold text-[#5CEEFF] hover:bg-[#00E5FF]/28"
            >
              <Map className="fluid-icon" />
              <span className="truncate">{isEnglish ? 'Levels' : 'Levely'}</span>
            </button>
          </div>

          {/* Secondary actions: 5-in-a-row on >=660px (DeX/landscape), 2+2+1 on narrow portrait */}
          <div className="title-secondary-grid">
            {secondaryBtns.map((btn) => (
              <button
                key={btn.tab}
                type="button"
                onClick={() => onOpenSubMenu(btn.tab)}
                className={`fluid-btn btn-press flex cursor-pointer items-center justify-center border-2 bg-[#0D1B2A]/90 font-body font-bold hover:bg-[#16263A] ${btn.color}`}
                style={{ padding: '0 clamp(5px, 1dvw, 12px)' }}
              >
                {btn.icon}
                <span className="truncate">{btn.label}</span>
              </button>
            ))}
          </div>

          {/* Controls strip ALWAYS in normal flow inside the panel */}
          <ControlsStrip isEnglish={isEnglish} variant="menu" />

          {/* Fact ticker tucked inside the panel (sheds only on tiny <=390x720) */}
          <div className="fluid-fact-opt shrink-0">
            <DailyFactTickerCard isEnglish={isEnglish} />
          </div>
        </div>
      </div>
    </div>
  );
};
