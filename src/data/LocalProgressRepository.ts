import { BOSS_RUSH_REWARD_TIERS, DOMINIK_SKINS, GameLocale, getSkinSpec, isSkinUnlocked } from "../i18n/locale";
import { AuthUser, BossRushRecord, BossRushRewardTier, DominikSkin, GameplayMessagesMode, GameProgressSave, LeaderboardEntry, LevelRecord, ReadingSpeed, TouchControlsMode, UiThemeId } from "../types/game";
import { sanitizeReadingSpeed } from "../game/engine/subtitleTiming";
import { applyUiThemeToDocument, sanitizeUiTheme } from "../game/engine/uiThemes";
import { computeBossesDefeated, computeLevelsCleared } from "./AchievementEvaluator";
import { slugifyPlayerName } from "./onlineLeaderboard";
import { ACTIVE_PROFILE_KEY, clearPendingMigrationSave, isValidConfirmedName, loadInitialProgressSave, readPendingMigrationSave, readPlayerSaveFromStorage, writePlayerSaveToStorage } from "./playerProfileStorage";
import { BOSSRUSH_STORAGE_KEY, LEADERBOARD_STORAGE_KEY, AUTH_STORAGE_KEY, computeTotalScore, createDefaultProgressSave, sanitizeGameplayMessagesMode, sanitizeVolume, unlockNextStages } from "./progressHelpers";
import { sanitizeTouchControlsMode, sanitizeTouchOpacity, sanitizeTouchScale } from "./touchControlsHelpers";
export { createDefaultProgressSave, computeTotalScore, computeBestRecordScore, extractUnlockedBossIds } from "./progressHelpers";

export class LocalProgressRepository {
  private currentSave: GameProgressSave;
  private pendingMigration = false;
  private listeners = new Set<(save: GameProgressSave) => void>();

  constructor() {
    const loaded = loadInitialProgressSave();
    this.currentSave = loaded.save;
    this.pendingMigration = loaded.hasPendingMigration;
    GameLocale.setLanguageCode(this.currentSave.languageCode);
    applyUiThemeToDocument(this.currentSave.uiTheme);
  }

  hasPendingMigration(): boolean {
    return this.pendingMigration;
  }

  subscribe(listener: (save: GameProgressSave) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getCurrentProgress(): GameProgressSave {
    return this.currentSave;
  }

  private commit(next: GameProgressSave): GameProgressSave {
    this.currentSave = next;
    writePlayerSaveToStorage(next);
    this.syncLocalLeaderboardFromSave(next);
    this.listeners.forEach((fn) => fn(next));
    return next;
  }

  getAuthUser(): AuthUser | null {
    if (!this.currentSave.nameConfirmed || !isValidConfirmedName(this.currentSave.playerName)) return null;
    const clean = this.currentSave.playerName.trim();
    return { uid: `local_${slugifyPlayerName(clean)}`, displayName: clean, isGuest: false };
  }

  signInLocal(displayName: string, _isGuest = false, avatar?: string): AuthUser | null {
    const cleanName = displayName.trim().slice(0, 24);
    if (!isValidConfirmedName(cleanName)) return null;
    if (this.currentSave.nameConfirmed && isValidConfirmedName(this.currentSave.playerName)) {
      writePlayerSaveToStorage(this.currentSave);
    }
    const existing = readPlayerSaveFromStorage(cleanName);
    const pending = !existing && this.pendingMigration ? readPendingMigrationSave() : null;
    const base = existing ?? pending ?? {
      ...createDefaultProgressSave(),
      languageCode: this.currentSave.languageCode,
      uiTheme: this.currentSave.uiTheme,
    };
    const nextAvatar = avatar?.trim() ? avatar.trim().slice(0, 16) : base.profileAvatar || '🏓';
    const nextSave: GameProgressSave = {
      ...base,
      playerName: cleanName,
      nameConfirmed: true,
      profileAvatar: nextAvatar,
    };
    if (pending) {
      this.pendingMigration = false;
      clearPendingMigrationSave();
    }
    const user: AuthUser = { uid: `local_${slugifyPlayerName(cleanName)}`, displayName: cleanName, isGuest: false };
    try { localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user)); } catch { /* ignore */ }
    this.commit(nextSave);
    return user;
  }

  switchPlayer(name: string, avatar?: string): AuthUser | null {
    return this.signInLocal(name, false, avatar);
  }

  signOut(): void {
    if (this.currentSave.nameConfirmed && isValidConfirmedName(this.currentSave.playerName)) {
      writePlayerSaveToStorage(this.currentSave);
    }
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(ACTIVE_PROFILE_KEY);
    } catch { /* ignore */ }
    this.currentSave = {
      ...createDefaultProgressSave(),
      languageCode: this.currentSave.languageCode,
      uiTheme: this.currentSave.uiTheme,
      musicEnabled: this.currentSave.musicEnabled,
      sfxEnabled: this.currentSave.sfxEnabled,
      musicVolume: this.currentSave.musicVolume,
      sfxVolume: this.currentSave.sfxVolume,
      hapticsEnabled: this.currentSave.hapticsEnabled,
      readingSpeed: this.currentSave.readingSpeed,
      gameplayMessagesMode: this.currentSave.gameplayMessagesMode,
    };
    this.listeners.forEach((fn) => fn(this.currentSave));
  }

  updatePlayerName(name: string): GameProgressSave {
    this.switchPlayer(name);
    return this.currentSave;
  }

  recordLevelVictory(
    levelId: string,
    score: number,
    savedGlobers: number,
    elapsedMillis: number,
    stars: number
  ): GameProgressSave {
    const safeScore = Math.max(0, Math.floor(score));
    const safeGlobers = Math.max(0, Math.floor(savedGlobers));
    const safeMillis = Math.max(1, Math.floor(elapsedMillis));
    const prev = this.currentSave.levelRecords[levelId];
    const bestTimeMillis =
      prev?.bestTimeMillis && prev.bestTimeMillis > 0
        ? Math.min(prev.bestTimeMillis, safeMillis)
        : safeMillis;

    const updatedRecord: LevelRecord = {
      levelId,
      completed: true,
      bestScore: Math.max(prev?.bestScore ?? 0, safeScore),
      bestTimeMillis,
      stars: Math.max(prev?.stars ?? 0, Math.max(1, Math.min(3, stars))),
      globersSavedInBest: Math.max(prev?.globersSavedInBest ?? 0, safeGlobers),
    };

    const nextUnlocked = new Set(this.currentSave.unlockedLevelIds);
    nextUnlocked.add(levelId);
    unlockNextStages(levelId, nextUnlocked);

    return this.commit({
      ...this.currentSave,
      unlockedLevelIds: Array.from(nextUnlocked),
      levelRecords: {
        ...this.currentSave.levelRecords,
        [levelId]: updatedRecord,
      },
      totalSavedGlobers: this.currentSave.totalSavedGlobers + safeGlobers,
    });
  }

  recordLevelAttempt(levelId: string, score: number, savedGlobers: number): GameProgressSave {
    const safeScore = Math.max(0, Math.floor(score));
    const safeGlobers = Math.max(0, Math.floor(savedGlobers));
    if (safeScore === 0 && safeGlobers === 0) return this.currentSave;
    const prev = this.currentSave.levelRecords[levelId];
    const updatedRecord: LevelRecord = {
      levelId,
      completed: prev?.completed ?? false,
      bestScore: Math.max(prev?.bestScore ?? 0, safeScore),
      bestTimeMillis: prev?.bestTimeMillis ?? 0,
      stars: prev?.stars ?? 0,
      globersSavedInBest: Math.max(prev?.globersSavedInBest ?? 0, safeGlobers),
    };
    return this.commit({
      ...this.currentSave,
      levelRecords: {
        ...this.currentSave.levelRecords,
        [levelId]: updatedRecord,
      },
      totalSavedGlobers: this.currentSave.totalSavedGlobers + safeGlobers,
    });
  }

  recordAchievementActivity(params: {
    collectedItemId?: string | null;
    collectedKindName?: string | null;
    reflectedDelta?: number;
    parriedDelta?: number;
  }): { save: GameProgressSave; newlyUnlockedSkins: DominikSkin[] } {
    const prevCount = this.currentSave.collectedItemIds.length;
    const nextItemIds = params.collectedItemId
      ? Array.from(new Set([...this.currentSave.collectedItemIds, params.collectedItemId]))
      : this.currentSave.collectedItemIds;
    const nextKinds = params.collectedKindName
      ? Array.from(new Set([...this.currentSave.collectedKinds, params.collectedKindName]))
      : this.currentSave.collectedKinds;

    const nextSave = this.commit({
      ...this.currentSave,
      collectedItemIds: nextItemIds,
      collectedKinds: nextKinds,
      reflectedProjectilesCount: Math.min(
        999_999,
        this.currentSave.reflectedProjectilesCount + Math.max(0, params.reflectedDelta ?? 0)
      ),
      parriedChargesCount: Math.min(
        999_999,
        this.currentSave.parriedChargesCount + Math.max(0, params.parriedDelta ?? 0)
      ),
    });

    const newCount = nextSave.collectedItemIds.length;
    const newlyUnlockedSkins = DOMINIK_SKINS.filter(
      (s) => s.requiredCollectibles > prevCount && s.requiredCollectibles <= newCount
    ).map((s) => s.id);

    return { save: nextSave, newlyUnlockedSkins };
  }

  unlockAchievements(achievementIds: string[]): GameProgressSave {
    const clean = achievementIds.filter((x) => x.trim().length > 0);
    if (clean.length === 0) return this.currentSave;
    const merged = Array.from(new Set([...this.currentSave.unlockedAchievementIds, ...clean]));
    if (merged.length === this.currentSave.unlockedAchievementIds.length) return this.currentSave;
    return this.commit({
      ...this.currentSave,
      unlockedAchievementIds: merged,
    });
  }

  selectSkin(skinId: string): GameProgressSave {
    const candidate = getSkinSpec(skinId);
    if (!isSkinUnlocked(candidate, this.currentSave.collectedItemIds.length)) {
      return this.currentSave;
    }
    if (this.currentSave.selectedSkinId === candidate.id) return this.currentSave;
    return this.commit({ ...this.currentSave, selectedSkinId: candidate.id });
  }

  updateAudioSettings(musicEnabled: boolean, sfxEnabled: boolean): GameProgressSave {
    return this.commit({ ...this.currentSave, musicEnabled, sfxEnabled });
  }

  updateAudioVolumes(musicVolume: number, sfxVolume: number): GameProgressSave {
    return this.commit({
      ...this.currentSave,
      musicVolume: sanitizeVolume(musicVolume),
      sfxVolume: sanitizeVolume(sfxVolume),
    });
  }

  updateHapticsEnabled(hapticsEnabled: boolean): GameProgressSave {
    return this.commit({ ...this.currentSave, hapticsEnabled });
  }

  updateLanguage(languageCode: string): GameProgressSave {
    const safeCode = languageCode === 'en' ? 'en' : 'cs';
    GameLocale.setLanguageCode(safeCode);
    return this.commit({ ...this.currentSave, languageCode: safeCode });
  }

  updateReadingSpeed(speed: ReadingSpeed): GameProgressSave {
    return this.commit({ ...this.currentSave, readingSpeed: sanitizeReadingSpeed(speed) });
  }

  updateGameplayMessagesMode(mode: GameplayMessagesMode): GameProgressSave {
    return this.commit({ ...this.currentSave, gameplayMessagesMode: sanitizeGameplayMessagesMode(mode) });
  }
  updateTouchControls(patch: { mode?: TouchControlsMode; scale?: number; opacity?: number }): GameProgressSave {
    return this.commit({
      ...this.currentSave,
      touchControlsMode: patch.mode !== undefined ? sanitizeTouchControlsMode(patch.mode) : this.currentSave.touchControlsMode,
      touchControlsScale: patch.scale !== undefined ? sanitizeTouchScale(patch.scale) : this.currentSave.touchControlsScale,
      touchControlsOpacity: patch.opacity !== undefined ? sanitizeTouchOpacity(patch.opacity) : this.currentSave.touchControlsOpacity,
    });
  }
  updateUiTheme(theme: UiThemeId): GameProgressSave {
    const safeTheme = sanitizeUiTheme(theme);
    applyUiThemeToDocument(safeTheme);
    return this.commit({ ...this.currentSave, uiTheme: safeTheme });
  }

  recordStoryProgress(seenId?: string | null, collectibleId?: string | null): GameProgressSave {
    const nextSeen = seenId?.trim()
      ? Array.from(new Set([...this.currentSave.storySeenIds, seenId.trim()])).slice(0, 80)
      : this.currentSave.storySeenIds;
    const nextCol = collectibleId?.trim()
      ? Array.from(new Set([...this.currentSave.storyCollectibleIds, collectibleId.trim()])).slice(0, 40)
      : this.currentSave.storyCollectibleIds;
    if (
      nextSeen.length === this.currentSave.storySeenIds.length &&
      nextCol.length === this.currentSave.storyCollectibleIds.length
    ) {
      return this.currentSave;
    }
    return this.commit({
      ...this.currentSave,
      storySeenIds: nextSeen,
      storyCollectibleIds: nextCol,
    });
  }

  recordBossRushCompletion(
    bossesCleared: number,
    timeMillis: number,
    totalScore: number,
    rewardTier: BossRushRewardTier
  ): { save: GameProgressSave; isNewRecord: boolean; newlyUnlockedRewards: string[] } {
    const safeBosses = Math.max(1, Math.min(6, bossesCleared));
    const safeTime = Math.max(1, Math.floor(timeMillis));
    const prev = this.currentSave;
    const isBetter =
      safeBosses > prev.bossRushBestBossCount ||
      (safeBosses === prev.bossRushBestBossCount &&
        (prev.bossRushBestTimeMillis <= 0 || safeTime < prev.bossRushBestTimeMillis));

    const prevRewards = new Set(prev.bossRushUnlockedRewards);
    const newlyUnlockedRewards = prevRewards.has(rewardTier.id) ? [] : [rewardTier.id];
    const nextRewards = Array.from(new Set([...prev.bossRushUnlockedRewards, rewardTier.id]));

    const nextSave = this.commit({
      ...prev,
      bossRushBestTimeMillis: isBetter ? safeTime : prev.bossRushBestTimeMillis,
      bossRushBestBossCount: Math.max(prev.bossRushBestBossCount, safeBosses),
      bossRushUnlockedRewards: nextRewards,
    });

    this.saveLocalBossRushRecord({
      userId: this.getAuthUser()?.uid ?? 'local_player',
      displayName: nextSave.playerName,
      bestTimeMillis: safeTime,
      bossesClearedCount: safeBosses,
      totalScore: Math.max(0, Math.floor(totalScore)),
      rewardTierId: rewardTier.id,
      rewardTitle: GameLocale.isEnglish ? rewardTier.titleEn : rewardTier.titleCz,
      unlockedRewards: nextRewards,
      updatedAtMillis: Date.now(),
    });

    return { save: nextSave, isNewRecord: isBetter, newlyUnlockedRewards };
  }

  resetProgress(): GameProgressSave {
    const fresh = {
      ...createDefaultProgressSave(),
      playerName: this.currentSave.playerName,
      nameConfirmed: this.currentSave.nameConfirmed,
      profileAvatar: this.currentSave.profileAvatar,
      languageCode: this.currentSave.languageCode,
      uiTheme: this.currentSave.uiTheme,
    };
    try {
      localStorage.removeItem(LEADERBOARD_STORAGE_KEY);
      localStorage.removeItem(BOSSRUSH_STORAGE_KEY);
    } catch {
      // Ignore
    }
    return this.commit(fresh);
  }

  private syncLocalLeaderboardFromSave(save: GameProgressSave): void {
    if (!save.nameConfirmed || !isValidConfirmedName(save.playerName)) return;
    const totalScore = computeTotalScore(save);
    const levelsCleared = computeLevelsCleared(save);
    const bossesDefeated = computeBossesDefeated(save);
    if (totalScore <= 0 && levelsCleared <= 0 && save.totalSavedGlobers <= 0) return;

    const uid = this.getAuthUser()?.uid ?? `local_${slugifyPlayerName(save.playerName)}`;
    const entry: LeaderboardEntry = {
      userId: uid,
      displayName: save.playerName,
      totalScore,
      levelsCleared,
      savedGlobersCount: save.totalSavedGlobers,
      bossesDefeated,
      updatedAtMillis: Date.now(),
    };

    const existing = this.getLeaderboardEntries().filter((e) => e.userId !== uid);
    existing.push(entry);
    existing.sort((a, b) => b.totalScore - a.totalScore || b.levelsCleared - a.levelsCleared);
    try { localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(existing.slice(0, 25))); } catch { /* ignore */ }
  }

  getLeaderboardEntries(): LeaderboardEntry[] {
    try {
      const raw = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
      if (!raw) return [];
      const list = JSON.parse(raw) as LeaderboardEntry[];
      if (!Array.isArray(list)) return [];
      return list.sort((a, b) => b.totalScore - a.totalScore || b.levelsCleared - a.levelsCleared);
    } catch { return []; }
  }

  private saveLocalBossRushRecord(record: BossRushRecord): void {
    const list = this.getBossRushRecords();
    list.push(record);
    list.sort(
      (a, b) =>
        b.bossesClearedCount - a.bossesClearedCount ||
        a.bestTimeMillis - b.bestTimeMillis ||
        b.totalScore - a.totalScore
    );
    try { localStorage.setItem(BOSSRUSH_STORAGE_KEY, JSON.stringify(list.slice(0, 20))); } catch { /* ignore */ }
  }

  getBossRushRecords(): BossRushRecord[] {
    try {
      const raw = localStorage.getItem(BOSSRUSH_STORAGE_KEY);
      if (!raw) return [];
      const list = JSON.parse(raw) as BossRushRecord[];
      if (!Array.isArray(list)) return [];
      return list.sort(
        (a, b) =>
          b.bossesClearedCount - a.bossesClearedCount ||
          a.bestTimeMillis - b.bestTimeMillis ||
          b.totalScore - a.totalScore
      );
    } catch { return []; }
  }
}
