import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ErrorBoundary, RotatePhoneOverlay } from './components/ArcadeUiComponents';
import { computeLevelsCleared } from './data/AchievementEvaluator';
import { computeTotalScore, LocalProgressRepository } from './data/LocalProgressRepository';
import { isConfirmedPlayerSave, scheduleOnlineScoreSubmit } from './data/onlineLeaderboard';
import {
  GameSoundEvent,
  WebHapticEngine,
  WebSoundEngine,
} from './game/audio/WebSoundEngine';
import { GameStateManager } from './game/engine/GameStateManager';
import { applyUiThemeToDocument } from './game/engine/uiThemes';
import { GameLocale } from './i18n/locale';
import { AchievementsScreen } from './screens/AchievementsScreen';
import { AuthScreen } from './screens/AuthScreen';
import { BossRushScreen } from './screens/BossRushScreen';
import { GameScreen } from './screens/GameScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SkinsScreen } from './screens/SkinsScreen';
import { TitleScreen } from './screens/TitleScreen';
import { WorldMapScreen } from './screens/WorldMapScreen';
import { AuthUser, GameProgressSave, GameState, SubMenuTab } from './types/game';

export const App: React.FC = () => {
  const repo = useMemo(() => new LocalProgressRepository(), []);
  const sound = useMemo(() => new WebSoundEngine(), []);
  const haptics = useMemo(() => new WebHapticEngine(), []);
  const stateManagerRef = useRef(new GameStateManager());

  const [authUser, setAuthUser] = useState<AuthUser | null>(() => repo.getAuthUser());
  const [save, setSave] = useState<GameProgressSave>(() => repo.getCurrentProgress());
  const [viewState, setViewState] = useState<GameState>(GameState.MAIN_MENU);
  const [activeSubMenu, setActiveSubMenu] = useState<SubMenuTab>(SubMenuTab.LEADERBOARD);
  const [selectedLevelId, setSelectedLevelId] = useState<string>('world_1');

  const isEnglish = save.languageCode === 'en';

  const syncViewFromManager = useCallback(() => {
    const m = stateManagerRef.current;
    setViewState(m.state);
    setActiveSubMenu(m.activeSubMenu);
    setSelectedLevelId(m.selectedLevelId);
  }, []);

  const handleOpenLeaderboard = useCallback(() => {
    stateManagerRef.current.openMenuSection(SubMenuTab.LEADERBOARD);
    syncViewFromManager();
  }, [syncViewFromManager]);

  const handleBackToMap = useCallback(() => {
    stateManagerRef.current.openWorldMap();
    syncViewFromManager();
  }, [syncViewFromManager]);

  useEffect(() => {
    const unsub = repo.subscribe((next) => setSave(next));
    return unsub;
  }, [repo]);

  useEffect(() => {
    sound.setMusicEnabled(save.musicEnabled);
    sound.setSfxEnabled(save.sfxEnabled);
    sound.setMusicVolume(save.musicVolume);
    sound.setSfxVolume(save.sfxVolume);
    haptics.enabled = save.hapticsEnabled;
  }, [save.musicEnabled, save.sfxEnabled, save.musicVolume, save.sfxVolume, save.hapticsEnabled, sound, haptics]);

  useEffect(() => {
    applyUiThemeToDocument(save.uiTheme);
  }, [save.uiTheme]);

  useEffect(() => {
    const syncViewport = () => {
      const vv = window.visualViewport;
      const h = Math.round(vv?.height ?? window.innerHeight);
      const w = Math.round(vv?.width ?? window.innerWidth);
      document.documentElement.style.setProperty('--app-vh', `${h}px`);
      document.documentElement.style.setProperty('--app-vw', `${w}px`);
      if (import.meta.env.DEV) {
        window.requestAnimationFrame(() => {
          document.querySelectorAll<HTMLElement>('.fluid-shell, .fluid-panel, .fluid-modal-card').forEach((el) => {
            if (el.scrollHeight > el.clientHeight + 2) {
              console.warn(`[FluidOverflowGuard] ${el.className} overflowed (${el.scrollHeight} > ${el.clientHeight}) at ${w}×${h}`);
            }
          });
        });
      }
    };
    syncViewport();
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    window.visualViewport?.addEventListener('resize', syncViewport);
    return () => {
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
      window.visualViewport?.removeEventListener('resize', syncViewport);
    };
  }, []);

  const totalScore = useMemo(() => computeTotalScore(save), [save]);
  const levelsCleared = useMemo(() => computeLevelsCleared(save), [save]);

  useEffect(() => {
    if (!authUser || !isConfirmedPlayerSave(save)) return;
    scheduleOnlineScoreSubmit(save, 1800);
  }, [authUser, save.nameConfirmed, save.playerName, save.profileAvatar, save.selectedSkinId, totalScore, levelsCleared]);

  useEffect(() => {
    const syncBodyAudioDataset = () => {
      const d = sound.getDiagnostic();
      document.body.dataset.audioState = d.state;
      document.body.dataset.audioSampleRate = d.sampleRate ? String(d.sampleRate) : '';
    };
    const unlock = () => {
      if (!sound.isRunning() || !sound.hasEverUnlocked()) {
        sound.unlockAudio({ playTapCue: !sound.hasEverUnlocked(), force: true });
      }
    };
    const onVisibility = () => {
      sound.handleVisibilityChange(document.hidden);
    };
    // Use trusted user-activation events (Android Chrome may ignore pointerdown for AudioContext.resume)
    window.addEventListener('touchend', unlock, { passive: true, capture: true });
    window.addEventListener('pointerup', unlock, { passive: true, capture: true });
    window.addEventListener('click', unlock, { passive: true, capture: true });
    window.addEventListener('keydown', unlock, { passive: true, capture: true });
    document.addEventListener('visibilitychange', onVisibility);
    syncBodyAudioDataset();
    const unsubAudio = sound.onRunningChange(syncBodyAudioDataset);
    return () => {
      unsubAudio();
      window.removeEventListener('touchend', unlock, { capture: true });
      window.removeEventListener('pointerup', unlock, { capture: true });
      window.removeEventListener('click', unlock, { capture: true });
      window.removeEventListener('keydown', unlock, { capture: true });
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [sound]);

  useEffect(() => {
    if (!authUser || !isConfirmedPlayerSave(save)) {
      document.body.dataset.state = 'auth';
      sound.setMenuTrack('menu');
    } else if (viewState === GameState.WORLD_MAP) {
      document.body.dataset.state = 'world_map';
      sound.setMenuTrack('world_map');
    } else if (viewState === GameState.PLAYING || viewState === GameState.PAUSED) {
      document.body.dataset.state = viewState === GameState.PAUSED ? 'paused' : 'playing';
    } else if (viewState === GameState.SUB_MENU) {
      document.body.dataset.state = 'sub_menu';
      sound.setMenuTrack('menu');
    } else {
      document.body.dataset.state = 'title';
      sound.setMenuTrack('menu');
    }
  }, [authUser, save, viewState, sound]);

  const handleToggleLanguage = () => {
    const nextCode = isEnglish ? 'cs' : 'en';
    GameLocale.setLanguageCode(nextCode);
    repo.updateLanguage(nextCode);
  };

  const handleEnterGame = (displayName: string, avatar: string) => {
    sound.unlockAudio({ playTapCue: !sound.hasEverUnlocked(), force: true });
    const user = repo.signInLocal(displayName, false, avatar);
    if (!user) return;
    setAuthUser(user);
    const updated = repo.getCurrentProgress();
    if (isConfirmedPlayerSave(updated)) {
      scheduleOnlineScoreSubmit(updated, 800, true);
    }
    stateManagerRef.current.openMainMenu();
    syncViewFromManager();
  };

  const handleStartCampaign = () => {
    sound.unlockAudio({ playTapCue: !sound.hasEverUnlocked(), force: true });
    const latestUnlocked = save.unlockedLevelIds.filter((id) => id.startsWith('world_'));
    const nextId =
      latestUnlocked.find((id) => !save.levelRecords[id]?.completed) ??
      latestUnlocked[latestUnlocked.length - 1] ??
      'world_1';
    stateManagerRef.current.startGame(nextId);
    syncViewFromManager();
  };

  let screen: React.ReactNode;
  if (!authUser || !isConfirmedPlayerSave(save)) {
    screen = (
      <AuthScreen
        isEnglish={isEnglish}
        hasPendingMigration={repo.hasPendingMigration()}
        onToggleLanguage={handleToggleLanguage}
        onEnterGame={handleEnterGame}
      />
    );
  } else if (viewState === GameState.PLAYING || viewState === GameState.PAUSED) {
    screen = (
      <GameScreen
        levelId={selectedLevelId}
        save={save}
        repo={repo}
        sound={sound}
        haptics={haptics}
        stateManager={stateManagerRef.current}
        onSelectLevel={setSelectedLevelId}
        onOpenLeaderboard={handleOpenLeaderboard}
        onBackToMap={handleBackToMap}
      />
    );
  } else if (viewState === GameState.WORLD_MAP) {
    screen = (
      <WorldMapScreen
        save={save}
        isEnglish={isEnglish}
        onBackMenu={() => {
          stateManagerRef.current.openMainMenu();
          syncViewFromManager();
        }}
        onSelectLevel={(id) => {
          stateManagerRef.current.startGame(id);
          syncViewFromManager();
        }}
        onOpenSubMenu={(tab) => {
          stateManagerRef.current.openMenuSection(tab);
          syncViewFromManager();
        }}
      />
    );
  } else if (viewState === GameState.SUB_MENU) {
    const goBack = () => {
      stateManagerRef.current.navigateBack();
      syncViewFromManager();
    };
    if (activeSubMenu === SubMenuTab.LEADERBOARD) {
      screen = (
        <LeaderboardScreen
          repo={repo}
          currentUid={authUser.uid}
          isEnglish={isEnglish}
          onBack={goBack}
        />
      );
    } else if (activeSubMenu === SubMenuTab.ACHIEVEMENTS) {
      screen = <AchievementsScreen save={save} isEnglish={isEnglish} onBack={goBack} />;
    } else if (activeSubMenu === SubMenuTab.SKINS) {
      screen = (
        <SkinsScreen
          save={save}
          isEnglish={isEnglish}
          onSelectSkin={(skinId) => repo.selectSkin(skinId)}
          onBack={goBack}
        />
      );
    } else if (activeSubMenu === SubMenuTab.BOSS_RUSH) {
      screen = (
        <BossRushScreen
          save={save}
          repo={repo}
          isEnglish={isEnglish}
          onStartBossRush={(ids) => {
            stateManagerRef.current.startBossRush(ids);
            syncViewFromManager();
          }}
          onBack={goBack}
        />
      );
    } else {
      screen = (
        <SettingsScreen
          save={save}
          isEnglish={isEnglish}
          onUpdateName={(name) => {
            const nextUser = repo.switchPlayer(name);
            if (!nextUser) return;
            setAuthUser(nextUser);
            const updated = repo.getCurrentProgress();
            if (isConfirmedPlayerSave(updated)) {
              scheduleOnlineScoreSubmit(updated, 800, true);
            }
          }}
          onUpdateAudio={(m, sf) => repo.updateAudioSettings(m, sf)}
          onUpdateVolumes={(mv, sv) => repo.updateAudioVolumes(mv, sv)}
          onPreviewSfx={() => sound.playSoundEvent(GameSoundEvent.COLLECTIBLE)}
          getAudioDiagnostic={() => sound.getDiagnostic()}
          subscribeAudioState={(listener) => sound.onRunningChange(listener)}
          onTestSound={() => sound.playTestTone()}
          onUpdateHaptics={(en) => repo.updateHapticsEnabled(en)}
          onUpdateLanguage={(code) => repo.updateLanguage(code)}
          onUpdateReadingSpeed={(speed) => repo.updateReadingSpeed(speed)}
          onUpdateGameplayMessagesMode={(mode) => repo.updateGameplayMessagesMode(mode)}
          onUpdateTouchControls={(patch) => repo.updateTouchControls(patch)}
          onUpdateUiTheme={(theme) => repo.updateUiTheme(theme)}
          onResetProgress={() => repo.resetProgress()}
          onSwitchProfile={() => {
            repo.signOut();
            setAuthUser(null);
          }}
          onBack={goBack}
        />
      );
    }
  } else {
    screen = (
      <TitleScreen
        save={save}
        isEnglish={isEnglish}
        onToggleLanguage={handleToggleLanguage}
        onStartCampaign={handleStartCampaign}
        onOpenWorldMap={() => {
          stateManagerRef.current.openWorldMap();
          syncViewFromManager();
        }}
        onOpenSubMenu={(tab) => {
          stateManagerRef.current.openMenuSection(tab);
          syncViewFromManager();
        }}
      />
    );
  }

  const isInGameplay =
    Boolean(authUser && isConfirmedPlayerSave(save)) &&
    (viewState === GameState.PLAYING);

  return (
    <ErrorBoundary>
      {screen}
      <RotatePhoneOverlay isEnglish={isEnglish} active={isInGameplay} />
    </ErrorBoundary>
  );
};

export default App;
