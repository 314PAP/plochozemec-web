import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ControlsStrip } from '../components/ControlsStrip';
import { GameEndModal, PauseModal } from '../components/GameEndModal';
import { GameHudBar } from '../components/GameHudBar';
import { RelicPickupFlash } from '../components/RelicPickupFlash';
import { isBossAlertBanner } from '../components/RunInboxPanel';
import { TouchGamepadOverlay } from '../components/TouchGamepadOverlay';
import { evaluateAchievements } from '../data/AchievementEvaluator';
import { LocalProgressRepository } from '../data/LocalProgressRepository';
import { getStoryForLevel } from '../data/storyArcData';
import {
  shouldShowTouchControls,
  TOUCH_CONTROLS_DEFAULT_MODE,
  TOUCH_CONTROLS_DEFAULT_OPACITY,
  TOUCH_CONTROLS_DEFAULT_SCALE,
} from '../data/touchControlsHelpers';
import { GameSoundEvent, SituationalMusicResolver, WebHapticEngine, WebSoundEngine } from '../game/audio/WebSoundEngine';
import { FlatEarthSatire } from '../game/engine/FlatEarthSatire';
import { GameEngine } from '../game/engine/GameEngine';
import { GameStateManager } from '../game/engine/GameStateManager';
import { buildLevel, findNextLevelId } from '../game/engine/LevelFactory';
import { GameCanvas } from '../game/graphics/GameCanvas';
import { paletteFor } from '../game/graphics/themePalettes';
import { buildTransitionVeilColor } from '../game/graphics/visualPolishHelpers';
import { evaluateBossRushRewardTier, GameLocale, getSkinSpec } from '../i18n/locale';
import { DominikSkin, GameProgressSave, GameSnapshot } from '../types/game';
import { GameCombatSystemsObserver } from './gameObserverTypes';
import { useAmbientStory } from './useAmbientStory';
import { useGameKeyboard } from './useGameKeyboard';
import { useGameModalKeyboard } from './useGameModalKeyboard';
import { useRunInbox } from './useRunInbox';
import { useSubtitleQueue } from './useSubtitleQueue';

export interface GameScreenProps {
  levelId: string;
  save: GameProgressSave;
  repo: LocalProgressRepository;
  sound: WebSoundEngine;
  haptics: WebHapticEngine;
  stateManager: GameStateManager;
  onSelectLevel: (levelId: string) => void;
  onOpenLeaderboard: () => void;
  onBackToMap: () => void;
}

const argbToHex = (argb: number) => `rgb(${(argb >>> 16) & 0xff},${(argb >>> 8) & 0xff},${argb & 0xff})`;

export const GameScreen: React.FC<GameScreenProps> = ({
  levelId, save, repo, sound, haptics, stateManager, onSelectLevel, onOpenLeaderboard, onBackToMap,
}) => {
  const [runSeed, setRunSeed] = useState(0);
  const [muted, setMuted] = useState(!save.musicEnabled && !save.sfxEnabled);
  const [victoryQuote, setVictoryQuote] = useState('');
  const [bossRushResult, setBossRushResult] = useState({
    completed: false, totalTimeMs: 0, totalScore: 0, newRecord: false, newRewards: [] as string[],
  });

  const messagesMode = save.gameplayMessagesMode ?? 'menu';
  const messagesModeRef = useRef(messagesMode);
  messagesModeRef.current = messagesMode;
  const { items: runInboxItems, cornerBadge, bossWarningText, pushItem, showBossWarning, resetInbox } = useRunInbox();
  const subs = useSubtitleQueue(save.readingSpeed ?? 'normal');
  const story = useAmbientStory(repo);
  const viewportWidthRef = useRef(860);
  const engineRef = useRef<GameEngine | null>(null);
  const bossRushTimerRef = useRef<number | null>(null);
  const handledEndRef = useRef(false);
  const lastMusicSigRef = useRef('');
  const lastBannerSigRef = useRef('');
  const onSelectLevelRef = useRef(onSelectLevel);
  const initializedKeyRef = useRef<string | null>(null);
  const blockedUntilRef = useRef(0);
  const blockGameplayBriefly = useCallback((ms = 300) => { blockedUntilRef.current = performance.now() + ms; }, []);

  useEffect(() => { onSelectLevelRef.current = onSelectLevel; }, [onSelectLevel]);
  useEffect(() => () => { if (bossRushTimerRef.current) window.clearTimeout(bossRushTimerRef.current); }, []);

  const showToast = useCallback((title: string, body: string, accent: string) => {
    if (messagesModeRef.current === 'minimal') subs.enqueue(title, body, accent);
  }, [subs.enqueue]);

  const syncAchievements = useCallback((inRunSaved = 0) => {
    try {
      const { newlyUnlocked } = evaluateAchievements(repo.getCurrentProgress(), inRunSaved);
      if (newlyUnlocked.length > 0) {
        repo.unlockAchievements(newlyUnlocked.map((a) => a.id));
        const first = newlyUnlocked[0];
        if (first) {
          const title = GameLocale.tr('ÚSPĚCH ODEMČEN!', 'ACHIEVEMENT UNLOCKED!');
          const body = GameLocale.isEnglish ? first.titleEn : first.title;
          pushItem({ kind: 'achievement', title, body, accent: '#FFD600' });
          showToast(title, body, '#FFD600');
        }
      }
    } catch { /* Never disrupt active gameplay */ }
  }, [repo, pushItem, showToast]);

  const createEngineForLevel = useCallback((targetId: string) => {
    const level = buildLevel(targetId);
    const levelStory = getStoryForLevel(targetId);
    const bossLabel = levelStory
      ? (GameLocale.isEnglish ? levelStory.bossNameEn : levelStory.bossNameCz)
      : undefined;

    const observer: GameCombatSystemsObserver = {
      onPlayerJump: () => { sound.playSoundEvent(GameSoundEvent.JUMP); haptics.vibrateJump(); },
      onPlayerDoubleJump: () => { sound.playSoundEvent(GameSoundEvent.DOUBLE_JUMP); haptics.vibrateJump(); },
      onPlayerLand: () => sound.playSoundEvent(GameSoundEvent.LAND),
      onBouncePad: () => { sound.playSoundEvent(GameSoundEvent.BOUNCE); haptics.vibrateJump(); },
      onPlayerSlap: () => { sound.playSoundEvent(GameSoundEvent.FLYSWATTER_SWING); haptics.vibrateSlap(); },
      onGloberSaved: (_quote, granted) => {
        sound.playSoundEvent(granted ? GameSoundEvent.ABILITY_UNLOCKED : GameSoundEvent.FLYSWATTER_HIT_FLY);
        haptics.vibrateHit();
        syncAchievements(engineRef.current?.snapshot().convertedCount ?? 0);
      },
      onComboUp: () => sound.playSoundEvent(GameSoundEvent.COMBO_UP),
      onCollectiblePicked: (id, kind) => {
        try {
          sound.playSoundEvent(GameSoundEvent.COLLECTIBLE);
          haptics.vibrateCollectible();
          story.awardStoryCollectible(targetId, true);
          const { newlyUnlockedSkins } = repo.recordAchievementActivity({ collectedItemId: id, collectedKindName: kind });
          if (newlyUnlockedSkins.length > 0) {
            const spec = getSkinSpec(newlyUnlockedSkins[0]);
            const title = GameLocale.tr('NOVÝ SKIN ODEMČEN!', 'NEW SKIN UNLOCKED!');
            const body = GameLocale.isEnglish ? spec.titleEn : spec.titleCz;
            pushItem({ kind: 'skin', title, body, accent: '#D2A8FF' });
            showToast(title, body, '#D2A8FF');
          }
          syncAchievements(engineRef.current?.snapshot().convertedCount ?? 0);
        } catch { /* Guard pickup from crashing or resetting run */ }
      },
      onPlayerHurt: () => { sound.playSoundEvent(GameSoundEvent.HURT); haptics.vibrateHurt(); },
      onShieldBlock: () => sound.playSoundEvent(GameSoundEvent.SHIELD_HIT),
      onShieldBreak: () => sound.playSoundEvent(GameSoundEvent.SHIELD_BREAK),
      onProjectileReflected: () => {
        sound.playSoundEvent(GameSoundEvent.REFLECT);
        repo.recordAchievementActivity({ reflectedDelta: 1 });
        syncAchievements(engineRef.current?.snapshot().convertedCount ?? 0);
      },
      onBossChargeParried: () => {
        sound.playSoundEvent(GameSoundEvent.PARRY);
        haptics.vibrateHit();
        repo.recordAchievementActivity({ parriedDelta: 1 });
        syncAchievements(engineRef.current?.snapshot().convertedCount ?? 0);
      },
      onSprayFreeze: () => sound.playSoundEvent(GameSoundEvent.SPRAY_FREEZE),
      onTeaBoost: () => sound.playSoundEvent(GameSoundEvent.TEA_BOOST),
      onBossWarning: () => {
        sound.playSoundEvent(GameSoundEvent.BOSS_WARNING);
        showBossWarning(bossLabel ?? GameLocale.tr('POZOR: BOSS ARÉNA!', 'WARNING: BOSS ARENA!'));
      },
      onBossEncounterStarted: () => {
        sound.playSoundEvent(GameSoundEvent.BOSS_ENCOUNTER_START);
        showBossWarning(bossLabel ?? GameLocale.tr('BOSS SOUBOJ ZAČÍNÁ!', 'BOSS FIGHT STARTED!'), 2200);
      },
      onCheckpointReached: () => {
        sound.playSoundEvent(GameSoundEvent.COMBO_UP);
        haptics.vibrateCollectible();
      },
      onPortalUnlocked: () => sound.playSoundEvent(GameSoundEvent.PORTAL_OPEN),
      onGameOver: () => {
        if (handledEndRef.current) return;
        handledEndRef.current = true;
        sound.playSoundEvent(GameSoundEvent.GAME_OVER);
        haptics.vibrateHurt();
        const snap = engineRef.current?.snapshot();
        if (snap && !stateManager.bossRush) repo.recordLevelAttempt(snap.levelId, snap.score, snap.convertedCount);
      },
      onLevelVictory: (score, savedCount) => {
        if (handledEndRef.current) return;
        handledEndRef.current = true;
        const snap = engineRef.current?.snapshot();
        const elapsedSec = snap?.elapsedSeconds ?? 1;
        const elapsedMs = Math.max(1, Math.round(elapsedSec * 1000));
        sound.playSoundEvent(GameSoundEvent.VICTORY);
        haptics.vibrateVictory();
        setVictoryQuote(FlatEarthSatire.pickVictoryQuote(score));
        if (stateManager.bossRush) {
          const res = stateManager.advanceBossRushStage(score, elapsedSec);
          if (res.type === 'next') {
            showToast(GameLocale.tr('DALŠÍ BOSS!', 'NEXT BOSS!'), `${res.session.currentIndex + 1}/${res.session.bossQueue.length}`, '#FFD600');
            if (bossRushTimerRef.current) window.clearTimeout(bossRushTimerRef.current);
            bossRushTimerRef.current = window.setTimeout(() => { onSelectLevelRef.current(res.session.bossQueue[res.session.currentIndex]); setRunSeed((n) => n + 1); }, 1400);
            return;
          }
          if (res.type === 'completed') {
            const totalMs = Math.max(1, Math.round(res.session.accumulatedTimeSeconds * 1000));
            const tier = evaluateBossRushRewardTier(totalMs, res.session.bossQueue.length);
            const recorded = repo.recordBossRushCompletion(res.session.bossQueue.length, totalMs, res.session.accumulatedScore, tier);
            setBossRushResult({ completed: true, totalTimeMs: totalMs, totalScore: res.session.accumulatedScore, newRecord: recorded.isNewRecord, newRewards: recorded.newlyUnlockedRewards });
          }
        } else {
          story.awardStoryCollectible(targetId, false);
          story.markChapterCleared(targetId);
          repo.recordLevelVictory(targetId, score, savedCount, elapsedMs, Math.max(1, snap?.starsEarned ?? 1));
          syncAchievements(0);
        }
      },
    };

    const engine = new GameEngine(level, observer);
    const rush = stateManager.bossRush;
    engine.setBossRushContext({
      active: Boolean(rush),
      totalElapsedMillis: rush ? Math.round(rush.accumulatedTimeSeconds * 1000) : 0,
      currentStage: rush ? rush.currentIndex + 1 : 1,
      totalStages: rush ? rush.bossQueue.length : 1,
    });
    engine.bannerMessage = null;
    lastBannerSigRef.current = '';
    resetInbox(); subs.resetQueue(); story.resetForRun();
    engine.setPaused(false);
    blockGameplayBriefly(180);

    handledEndRef.current = false;
    setBossRushResult({ completed: false, totalTimeMs: 0, totalScore: 0, newRecord: false, newRewards: [] });
    engineRef.current = engine; lastMusicSigRef.current = '';
    return engine;
  }, [sound, haptics, repo, pushItem, showBossWarning, resetInbox, showToast, syncAchievements, stateManager, subs.resetQueue, story.resetForRun, story.awardStoryCollectible, story.markChapterCleared, blockGameplayBriefly]);

  const [snapshot, setSnapshot] = useState<GameSnapshot>(() => { initializedKeyRef.current = `${levelId}:${runSeed}`; return createEngineForLevel(levelId).snapshot(); });

  useEffect(() => {
    const key = `${levelId}:${runSeed}`;
    if (initializedKeyRef.current === key && engineRef.current) return;
    initializedKeyRef.current = key;
    setSnapshot(createEngineForLevel(levelId).snapshot());
  }, [levelId, runSeed, createEngineForLevel]);

  const resumeFromPause = useCallback(() => { blockGameplayBriefly(280); engineRef.current?.setPaused(false); }, [blockGameplayBriefly]);

  const showEndModal = bossRushResult.completed || snapshot.isGameOver || (snapshot.isVictory && !snapshot.bossRushMode);
  const gameplayActive = !snapshot.isPaused && !showEndModal;
  const nextLevelId = findNextLevelId(snapshot.levelId);
  const levelStory = getStoryForLevel(snapshot.levelId);
  const storyBossName = levelStory ? (GameLocale.isEnglish ? levelStory.bossNameEn : levelStory.bossNameCz) : null;

  const bumpRunSeed = useCallback(() => setRunSeed((n) => n + 1), []);
  useGameModalKeyboard({
    showEndModal,
    isPaused: snapshot.isPaused,
    isVictory: snapshot.isVictory,
    bossRushMode: snapshot.bossRushMode,
    bossRushCompleted: bossRushResult.completed,
    nextLevelId,
    hasSubtitle: Boolean(subs.current),
    stateManager,
    onResumeFromPause: resumeFromPause,
    onSelectLevel,
    onBumpRunSeed: bumpRunSeed,
    onBackToMap,
    onDismissSubtitle: subs.dismissCurrent,
  });

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.035, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const engine = engineRef.current;
      if (engine && !document.hidden) {
        engine.step(dt, viewportWidthRef.current);
        const snap = engine.snapshot();
        setSnapshot(snap);

        if (snap.activeBannerTitle && snap.bannerRemainingSeconds > 0) {
          const bSig = `${snap.activeBannerTitle}::${snap.activeBannerBody ?? ''}`;
          if (bSig !== lastBannerSigRef.current) {
            lastBannerSigRef.current = bSig;
            const accent = argbToHex(snap.activeBannerAccentHex);
            if (isBossAlertBanner(snap.activeBannerTitle)) {
              showBossWarning(snap.activeBannerTitle);
            } else {
              pushItem({ kind: 'note', title: snap.activeBannerTitle, body: snap.activeBannerBody ?? '', accent }, false);
            }
            if (messagesModeRef.current === 'minimal') {
              subs.enqueue(snap.activeBannerTitle, snap.activeBannerBody ?? '', accent, bSig);
            }
          }
        }

        const sig = `${snap.levelId}_${snap.worldTheme}_${snap.isBonusBoss}_${snap.bossRushMode}_${snap.scoreBossEncounterActive}_${snap.portalUnlocked}_${snap.player.hp <= 1}`;
        if (sig !== lastMusicSigRef.current) {
          lastMusicSigRef.current = sig;
          sound.setMusicState(SituationalMusicResolver.resolveForLevel({
            levelId: snap.levelId, theme: snap.worldTheme, isBonusBoss: snap.isBonusBoss, isBossRush: snap.bossRushMode,
            isBossActive: snap.scoreBossEncounterActive, isPortalUnlocked: snap.portalUnlocked,
            isCriticalDanger: snap.player.hp === 1 && !snap.isGameOver && !snap.isVictory,
          }));
        }
      }
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [sound, pushItem, showBossWarning, subs.enqueue]);

  useEffect(() => {
    sound.setPauseMuffled(snapshot.isPaused && !showEndModal);
  }, [sound, snapshot.isPaused, showEndModal]);

  useEffect(() => () => { sound.setPauseMuffled(false); }, [sound]);

  useGameKeyboard(engineRef, blockedUntilRef, gameplayActive);

  useEffect(() => {
    setMuted(!save.musicEnabled && !save.sfxEnabled);
  }, [save.musicEnabled, save.sfxEnabled]);

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    sound.setMusicEnabled(!nextMuted);
    sound.setSfxEnabled(!nextMuted);
    if (!nextMuted) {
      sound.unlockAudio();
    }
    repo.updateAudioSettings(!nextMuted, !nextMuted);
  };

  const handleRetry = () => {
    onSelectLevel(stateManager.restartLevel());
    setRunSeed((n) => n + 1);
  };

  const selectedSkin = (save.selectedSkinId as DominikSkin) || DominikSkin.CLASSIC;
  const [isCoarsePointer, setIsCoarsePointer] = useState(() =>
    typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches)
  );
  const [hasSeenTouch, setHasSeenTouch] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia?.('(pointer: coarse)');
    const onMq = () => setIsCoarsePointer(Boolean(mq?.matches));
    const onPtr = (e: PointerEvent) => { if (e.pointerType === 'touch') setHasSeenTouch(true); };
    mq?.addEventListener?.('change', onMq);
    window.addEventListener('pointerdown', onPtr, { passive: true });
    return () => {
      mq?.removeEventListener?.('change', onMq);
      window.removeEventListener('pointerdown', onPtr);
    };
  }, []);

  const showTouchControls = shouldShowTouchControls({
    mode: save.touchControlsMode ?? TOUCH_CONTROLS_DEFAULT_MODE,
    isCoarsePointer,
    hasSeenTouchInput: hasSeenTouch,
  });

  const touchClearancePx = showTouchControls ? Math.round(78 * (save.touchControlsScale ?? TOUCH_CONTROLS_DEFAULT_SCALE) + 18) : 16;
  const veilColor = buildTransitionVeilColor(paletteFor(snapshot.worldTheme).skyTop);

  return (
    <div className="fluid-root relative bg-[#080E17]">
      <GameCanvas snapshot={snapshot} selectedSkin={selectedSkin} messagesMode={messagesMode} touchControlsBottomClearancePx={touchClearancePx} onViewportLogicalWidth={(w) => { viewportWidthRef.current = w; }} />
      <div
        key={`${levelId}:${runSeed}`}
        aria-hidden="true"
        className="level-enter-veil"
        style={{ backgroundColor: veilColor }}
      />
      <GameHudBar
        snapshot={snapshot}
        muted={muted}
        messagesMode={messagesMode}
        cornerBadge={cornerBadge}
        bossWarningText={bossWarningText}
        bossDisplayName={storyBossName}
        onToggleMute={handleToggleMute}
        onTogglePause={() => engineRef.current?.togglePause()}
        subtitleItem={subs.current}
        subtitleVisible={subs.visible}
        subtitleQueuedCount={subs.queuedCount}
        subtitleActiveKey={subs.activeKey}
        onDismissSubtitle={subs.dismissCurrent}
      />

      {gameplayActive && <RelicPickupFlash flash={story.relicFlash} />}
      {gameplayActive && (
        <ControlsStrip isEnglish={GameLocale.isEnglish} variant="gameplay" autoHideMs={snapshot.levelId === 'world_1' ? 8500 : 5000} resetKey={`${levelId}:${runSeed}`} />
      )}
      {gameplayActive && showTouchControls && (
        <TouchGamepadOverlay
          onMoveChange={(dir) => engineRef.current?.dispatchMove(dir)}
          onJumpChange={(p) => engineRef.current?.dispatchJump(p)}
          onSlap={() => engineRef.current?.dispatchSlap()}
          slapCooldownFraction={snapshot.slapCooldownFraction}
          scale={save.touchControlsScale ?? TOUCH_CONTROLS_DEFAULT_SCALE}
          opacity={save.touchControlsOpacity ?? TOUCH_CONTROLS_DEFAULT_OPACITY}
        />
      )}

      {snapshot.isPaused && !showEndModal && (
        <PauseModal
          musicVolume={save.musicVolume} sfxVolume={save.sfxVolume} musicEnabled={save.musicEnabled} sfxEnabled={save.sfxEnabled}
          trackTitle={sound.getCurrentTrackTitle(GameLocale.isEnglish)}
          runInbox={runInboxItems}
          onChangeVolumes={(mv, sv) => { sound.setMusicVolume(mv); sound.setSfxVolume(sv); repo.updateAudioVolumes(mv, sv); }}
          onToggleAudioEnabled={(me, se) => { setMuted(!me && !se); sound.setMusicEnabled(me); sound.setSfxEnabled(se); if (me || se) sound.unlockAudio(); repo.updateAudioSettings(me, se); }}
          onResume={resumeFromPause} onRestart={handleRetry} onBackToMap={onBackToMap}
        />
      )}

      {showEndModal && (
        <GameEndModal
          snapshot={snapshot} victoryQuote={victoryQuote} nextLevelId={nextLevelId} runInbox={runInboxItems}
          bossRushCompleted={bossRushResult.completed} bossRushTotalTimeMs={bossRushResult.totalTimeMs}
          bossRushTotalScore={bossRushResult.totalScore} bossRushNewRecord={bossRushResult.newRecord}
          bossRushNewRewards={bossRushResult.newRewards}
          storyCollectible={story.lastEarnedCollectible ?? levelStory?.collectible ?? null}
          onNextLevel={(nextId) => { stateManager.startGame(nextId); onSelectLevel(nextId); setRunSeed((n) => n + 1); }}
          onRetry={handleRetry} onOpenLeaderboard={onOpenLeaderboard} onBackToMap={onBackToMap}
        />
      )}
    </div>
  );
};
