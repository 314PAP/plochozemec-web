import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameEndModal, PauseModal } from '../components/GameEndModal';
import { GameHudBar } from '../components/GameHudBar';
import { TouchGamepadOverlay } from '../components/TouchGamepadOverlay';
import { evaluateAchievements } from '../data/AchievementEvaluator';
import { LocalProgressRepository } from '../data/LocalProgressRepository';
import {
  GameSoundEvent,
  SituationalMusicResolver,
  WebHapticEngine,
  WebSoundEngine,
} from '../game/audio/WebSoundEngine';
import { FlatEarthSatire } from '../game/engine/FlatEarthSatire';
import { GameCombatSystemsObserver } from './gameObserverTypes';
import { useGameKeyboard } from './useGameKeyboard';
import { GameEngine } from '../game/engine/GameEngine';
import { GameStateManager } from '../game/engine/GameStateManager';
import { buildLevel, findNextLevelId } from '../game/engine/LevelFactory';
import { GameCanvas } from '../game/graphics/GameCanvas';
import { evaluateBossRushRewardTier, GameLocale, getSkinSpec } from '../i18n/locale';
import { DominikSkin, GameProgressSave, GameSnapshot } from '../types/game';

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

export const GameScreen: React.FC<GameScreenProps> = ({
  levelId,
  save,
  repo,
  sound,
  haptics,
  stateManager,
  onSelectLevel,
  onOpenLeaderboard,
  onBackToMap,
}) => {
  const [runSeed, setRunSeed] = useState(0);
  const [muted, setMuted] = useState(!save.musicEnabled && !save.sfxEnabled);
  const [liveToast, setLiveToast] = useState<{ title: string; body: string; accent: string } | null>(null);
  const [victoryQuote, setVictoryQuote] = useState('');
  const [bossRushResult, setBossRushResult] = useState<{
    completed: boolean;
    totalTimeMs: number;
    totalScore: number;
    newRecord: boolean;
    newRewards: string[];
  }>({ completed: false, totalTimeMs: 0, totalScore: 0, newRecord: false, newRewards: [] });

  const viewportWidthRef = useRef(860);
  const engineRef = useRef<GameEngine | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const bossRushTimerRef = useRef<number | null>(null);
  const handledEndRef = useRef(false);
  const lastMusicSigRef = useRef('');
  const onSelectLevelRef = useRef(onSelectLevel);
  const initializedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    onSelectLevelRef.current = onSelectLevel;
  }, [onSelectLevel]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (bossRushTimerRef.current) window.clearTimeout(bossRushTimerRef.current);
    };
  }, []);

  const showToast = useCallback((title: string, body: string, accent: string) => {
    try {
      setLiveToast({ title, body, accent });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setLiveToast(null), 2800);
    } catch {
      // Never let toast errors disrupt active gameplay
    }
  }, []);

  const syncAchievements = useCallback(
    (inRunSaved = 0) => {
      try {
        const { newlyUnlocked } = evaluateAchievements(repo.getCurrentProgress(), inRunSaved);
        if (newlyUnlocked.length > 0) {
          repo.unlockAchievements(newlyUnlocked.map((a) => a.id));
          const first = newlyUnlocked[0];
          if (first) {
            showToast(
              GameLocale.tr('ÚSPĚCH ODEMČEN!', 'ACHIEVEMENT UNLOCKED!'),
              GameLocale.isEnglish ? first.titleEn : first.title,
              '#FFD600'
            );
          }
        }
      } catch {
        // Guard against achievement evaluation or storage errors crashing the run
      }
    },
    [repo, showToast]
  );

  const createEngineForLevel = useCallback(
    (targetId: string) => {
      const level = buildLevel(targetId);
      const observer: GameCombatSystemsObserver = {
        onPlayerJump: () => {
          sound.playSoundEvent(GameSoundEvent.JUMP);
          haptics.vibrateJump();
        },
        onPlayerDoubleJump: () => {
          sound.playSoundEvent(GameSoundEvent.DOUBLE_JUMP);
          haptics.vibrateJump();
        },
        onPlayerLand: () => sound.playSoundEvent(GameSoundEvent.LAND),
        onBouncePad: () => {
          sound.playSoundEvent(GameSoundEvent.BOUNCE);
          haptics.vibrateJump();
        },
        onPlayerSlap: () => {
          sound.playSoundEvent(GameSoundEvent.FLYSWATTER_SWING);
          haptics.vibrateSlap();
        },
        onGloberSaved: (_quote, granted) => {
          sound.playSoundEvent(
            granted ? GameSoundEvent.ABILITY_UNLOCKED : GameSoundEvent.FLYSWATTER_HIT_FLY
          );
          haptics.vibrateHit();
          const cur = engineRef.current?.snapshot();
          syncAchievements(cur?.convertedCount ?? 0);
        },
        onComboUp: () => sound.playSoundEvent(GameSoundEvent.COMBO_UP),
        onCollectiblePicked: (id, kind) => {
          try {
            sound.playSoundEvent(GameSoundEvent.COLLECTIBLE);
            haptics.vibrateCollectible();
            const { newlyUnlockedSkins } = repo.recordAchievementActivity({
              collectedItemId: id,
              collectedKindName: kind,
            });
            if (newlyUnlockedSkins.length > 0) {
              const spec = getSkinSpec(newlyUnlockedSkins[0]);
              showToast(
                GameLocale.tr('NOVÝ SKIN ODEMČEN!', 'NEW SKIN UNLOCKED!'),
                GameLocale.isEnglish ? spec.titleEn : spec.titleCz,
                '#D2A8FF'
              );
            }
            syncAchievements(engineRef.current?.snapshot().convertedCount ?? 0);
          } catch {
            // Never let collectible card/persistence errors reset or crash gameplay
          }
        },
        onPlayerHurt: () => {
          sound.playSoundEvent(GameSoundEvent.HURT);
          haptics.vibrateHurt();
        },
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
        onBossWarning: () => sound.playSoundEvent(GameSoundEvent.BOSS_WARNING),
        onBossEncounterStarted: () => sound.playSoundEvent(GameSoundEvent.BOSS_ENCOUNTER_START),
        onCheckpointReached: () => { sound.playSoundEvent(GameSoundEvent.COMBO_UP); haptics.vibrateCollectible(); },
        onPortalUnlocked: () => sound.playSoundEvent(GameSoundEvent.PORTAL_OPEN),
        onGameOver: () => {
          if (handledEndRef.current) return;
          handledEndRef.current = true;
          sound.playSoundEvent(GameSoundEvent.GAME_OVER);
          haptics.vibrateHurt();
          const snap = engineRef.current?.snapshot();
          if (snap && !stateManager.bossRush) {
            repo.recordLevelAttempt(snap.levelId, snap.score, snap.convertedCount);
          }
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
              showToast(
                GameLocale.tr('DALŠÍ BOSS!', 'NEXT BOSS!'),
                `${res.session.currentIndex + 1}/${res.session.bossQueue.length}`,
                '#FFD600'
              );
              if (bossRushTimerRef.current) window.clearTimeout(bossRushTimerRef.current);
              bossRushTimerRef.current = window.setTimeout(() => {
                onSelectLevelRef.current(res.session.bossQueue[res.session.currentIndex]);
                setRunSeed((n) => n + 1);
              }, 900);
              return;
            }
            if (res.type === 'completed') {
              const totalMs = Math.max(1, Math.round(res.session.accumulatedTimeSeconds * 1000));
              const tier = evaluateBossRushRewardTier(totalMs, res.session.bossQueue.length);
              const recorded = repo.recordBossRushCompletion(
                res.session.bossQueue.length,
                totalMs,
                res.session.accumulatedScore,
                tier
              );
              setBossRushResult({
                completed: true,
                totalTimeMs: totalMs,
                totalScore: res.session.accumulatedScore,
                newRecord: recorded.isNewRecord,
                newRewards: recorded.newlyUnlockedRewards,
              });
            }
          } else {
            repo.recordLevelVictory(
              targetId,
              score,
              savedCount,
              elapsedMs,
              Math.max(1, snap?.starsEarned ?? 1)
            );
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
      handledEndRef.current = false;
      setBossRushResult({ completed: false, totalTimeMs: 0, totalScore: 0, newRecord: false, newRewards: [] });
      engineRef.current = engine;
      lastMusicSigRef.current = '';
      return engine;
    },
    [sound, haptics, repo, showToast, syncAchievements, stateManager]
  );

  const [snapshot, setSnapshot] = useState<GameSnapshot>(() => {
    initializedKeyRef.current = `${levelId}:${runSeed}`;
    return createEngineForLevel(levelId).snapshot();
  });

  useEffect(() => {
    const key = `${levelId}:${runSeed}`;
    if (initializedKeyRef.current === key && engineRef.current) return;
    initializedKeyRef.current = key;
    const engine = createEngineForLevel(levelId);
    setSnapshot(engine.snapshot());
  }, [levelId, runSeed, createEngineForLevel]);

  // Animation loop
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

        const sig = `${snap.worldTheme}_${snap.isBonusBoss}_${snap.bossRushMode}_${snap.scoreBossEncounterActive}_${snap.portalUnlocked}_${snap.player.hp <= 1}`;
        if (sig !== lastMusicSigRef.current) {
          lastMusicSigRef.current = sig;
          sound.setMusicSituation(
            SituationalMusicResolver.resolveForLevel({
              theme: snap.worldTheme,
              isBonusBoss: snap.isBonusBoss,
              isBossRush: snap.bossRushMode,
              isBossActive: snap.scoreBossEncounterActive,
              isPortalUnlocked: snap.portalUnlocked,
              isCriticalDanger: snap.player.hp === 1 && !snap.isGameOver && !snap.isVictory,
            })
          );
        }
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [sound]);

  useGameKeyboard(engineRef);

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    sound.setMusicEnabled(!nextMuted);
    sound.setSfxEnabled(!nextMuted);
    repo.updateAudioSettings(!nextMuted, !nextMuted);
  };

  const handleRetry = () => {
    const targetId = stateManager.restartLevel();
    onSelectLevel(targetId);
    setRunSeed((n) => n + 1);
  };

  const selectedSkin = (save.selectedSkinId as DominikSkin) || DominikSkin.CLASSIC;
  const nextLevelId = findNextLevelId(snapshot.levelId);
  const showEndModal =
    bossRushResult.completed ||
    snapshot.isGameOver ||
    (snapshot.isVictory && !snapshot.bossRushMode);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#080E17]">
      <GameCanvas
        snapshot={snapshot}
        selectedSkin={selectedSkin}
        onViewportLogicalWidth={(w) => {
          viewportWidthRef.current = w;
        }}
      />

      <GameHudBar
        snapshot={snapshot}
        muted={muted}
        onToggleMute={handleToggleMute}
        onTogglePause={() => engineRef.current?.togglePause()}
        liveToast={liveToast}
      />

      {!snapshot.isPaused && !showEndModal && (
        <TouchGamepadOverlay
          onMoveChange={(dir) => engineRef.current?.dispatchMove(dir)}
          onJumpChange={(p) => engineRef.current?.dispatchJump(p)}
          onSlap={() => engineRef.current?.dispatchSlap()}
          slapCooldownFraction={snapshot.slapCooldownFraction}
        />
      )}

      {snapshot.isPaused && !showEndModal && (
        <PauseModal
          musicVolume={save.musicVolume}
          sfxVolume={save.sfxVolume}
          musicEnabled={save.musicEnabled}
          sfxEnabled={save.sfxEnabled}
          onChangeVolumes={(mv, sv) => {
            sound.setMusicVolume(mv);
            sound.setSfxVolume(sv);
            repo.updateAudioVolumes(mv, sv);
          }}
          onToggleAudioEnabled={(me, se) => {
            setMuted(!me && !se);
            sound.setMusicEnabled(me);
            sound.setSfxEnabled(se);
            repo.updateAudioSettings(me, se);
          }}
          onResume={() => engineRef.current?.setPaused(false)}
          onRestart={handleRetry}
          onBackToMap={onBackToMap}
        />
      )}

      {showEndModal && (
        <GameEndModal
          snapshot={snapshot}
          victoryQuote={victoryQuote}
          nextLevelId={nextLevelId}
          bossRushCompleted={bossRushResult.completed}
          bossRushTotalTimeMs={bossRushResult.totalTimeMs}
          bossRushTotalScore={bossRushResult.totalScore}
          bossRushNewRecord={bossRushResult.newRecord}
          bossRushNewRewards={bossRushResult.newRewards}
          onNextLevel={(nextId) => {
            stateManager.startGame(nextId);
            onSelectLevel(nextId);
            setRunSeed((n) => n + 1);
          }}
          onRetry={handleRetry}
          onOpenLeaderboard={onOpenLeaderboard}
          onBackToMap={onBackToMap}
        />
      )}
    </div>
  );
};
