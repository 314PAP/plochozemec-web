import { Collectible, EnemyEntity, EnemyKind, FloatingBubble, Hazard, Particle, Platform, PlayerState, Projectile, Signpost, SpecialAbilityType, WeatherState, ActiveAbilityState, WorldTheme, PhysicsKind } from "./gameEntities";
import { UiThemeId } from "../game/engine/uiThemes";
import { TouchControlsMode } from "../data/touchControlsHelpers";
export type { UiThemeId, TouchControlsMode };

export interface LevelDefinition {
  id: string;
  orderIndex: number;
  title: string;
  subtitle: string;
  conspiracyIntro: string;
  isBonusBoss: boolean;
  difficultyTier: number;
  worldTheme: WorldTheme;
  physicsKind: PhysicsKind;
  worldWidth: number;
  worldHeight: number;
  spawnX: number;
  spawnY: number;
  portalX: number;
  portalY: number;
  platforms: Platform[];
  hazards: Hazard[];
  signposts: Signpost[];
  collectibles: Collectible[];
  enemies: EnemyEntity[];
  tilemapRows?: string[];
  tileSize?: number;
}

export interface GameSnapshot {
  levelId: string;
  levelTitle: string;
  worldTheme: WorldTheme;
  isBonusBoss: boolean;
  physicsDisplayName: string;
  worldWidth: number;
  worldHeight: number;
  cameraX: number;
  elapsedSeconds: number;
  score: number;
  starsEarned: number;
  convertedCount: number;
  totalEnemiesCount: number;
  collectedItemsCount: number;
  totalCollectiblesCount: number;
  portalUnlocked: boolean;
  portalX: number;
  portalY: number;
  player: PlayerState;
  platforms: Platform[];
  hazards: Hazard[];
  signposts: Signpost[];
  collectibles: Collectible[];
  enemies: EnemyEntity[];
  projectiles: Projectile[];
  particles: Particle[];
  bubbles: FloatingBubble[];
  activeAbilities: ActiveAbilityState[];
  weather: WeatherState;
  comboCount: number;
  comboTimer: number;
  comboRemainingFraction: number;
  slapCooldownFraction: number;
  activeBannerTitle: string | null;
  activeBannerBody: string | null;
  activeBannerAccentHex: number;
  bannerRemainingSeconds: number;
  shakeOffsetX: number;
  shakeOffsetY: number;
  isPaused: boolean;
  isVictory: boolean;
  isGameOver: boolean;
  gameOverReason: string | null;
  gameOverByPitFall: boolean;
  scoreBossEncounterActive: boolean;
  scoreBossWarningActive: boolean;
  scoreBossEncounterDefeated: boolean;
  bossRushMode: boolean;
  bossRushTotalElapsedMillis: number;
  bossRushCurrentStage: number;
  bossRushTotalStages: number;
  activeBossHp: number | null;
  activeBossMaxHp: number | null;
  activeBossName: string | null;
  activeBossKind: EnemyKind | null;
  activeBossPhase: number;
  activeBossShieldActive: boolean;
  activeBossShieldCharges: number;
  activeBossStrategyHint: string;
  reflectedProjectilesInRun: number;
  parriedChargesInRun: number;
  hasCheckpoint: boolean;
  checkpointX: number;
  checkpointY: number;
  checkpointReached: boolean;
  bossArenaTriggerX: number;
  bossArenaReady: boolean;
}

export enum SubMenuTab {
  LEADERBOARD = 'LEADERBOARD',
  ACHIEVEMENTS = 'ACHIEVEMENTS',
  SKINS = 'SKINS',
  BOSS_RUSH = 'BOSS_RUSH',
  SETTINGS = 'SETTINGS',
}

export enum GameState {
  MAIN_MENU = 'MAIN_MENU',
  WORLD_MAP = 'WORLD_MAP',
  SUB_MENU = 'SUB_MENU',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER',
  VICTORY = 'VICTORY',
}

export interface GameStateUiData {
  currentState: GameState;
  activeSubMenu: SubMenuTab;
  selectedLevelId: string;
  lastScore: number;
  lastTimeMillis: number;
  lastStarsEarned: number;
  lastVictoryQuote: string;
  lastDefeatTitle: string;
  lastDefeatQuote: string;
  lastVictoryTitle: string;
  bossRushActive: boolean;
  bossRushRunElapsedMillis: number;
  bossRushRunScore: number;
  bossRushCurrentStageIndex: number;
  bossRushTotalStages: number;
  bossRushCompletedRun: boolean;
  bossRushRunNewRecord: boolean;
  bossRushJustUnlockedRewardIds: string[];
  bossRushRewardTierId: string;
}

export enum DominikSkin {
  CLASSIC = 'classic',
  CARPENTER_APPRENTICE = 'carpenter_apprentice',
  CONSPIRACY_THEORIST = 'conspiracy_theorist',
  TURBO_SWATTER_PRO = 'turbo_swatter_pro',
  ICE_WALL_SCOUT = 'ice_wall_scout',
  PENGUIN_INFILTRATOR = 'penguin_infiltrator',
  DOME_GUARDIAN = 'dome_guardian',
  CYBER_CARTOGRAPHER = 'cyber_cartographer',
  ENLIGHTENED_FLAT_EARTHER = 'enlightened_flat_earther',
  EMPEROR_OF_THE_DISK = 'emperor_of_the_disk',
}

export interface DominikSkinSpec {
  id: DominikSkin;
  order: number;
  requiredCollectibles: number;
  titleCz: string;
  subtitleCz: string;
  descriptionCz: string;
  unlockRequirementCz: string;
  tierLabelCz: string;
  titleEn: string;
  subtitleEn: string;
  descriptionEn: string;
  unlockRequirementEn: string;
  tierLabelEn: string;
  primaryColorHex: string;
  secondaryColorHex: string;
  accentColorHex: string;
}

export interface BossRushRewardTier {
  id: string;
  titleCz: string;
  titleEn: string;
  badgeCz: string;
  badgeEn: string;
  descriptionCz: string;
  descriptionEn: string;
  maxAvgSecondsPerBoss: number;
  bonusScore: number;
  badgeColorHex: string;
}

export type AchievementCategory = 'combat' | 'collection' | 'campaign';

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  rewardBadgeCz: string;
  titleEn: string;
  descriptionEn: string;
  rewardBadgeEn: string;
  rewardPoints: number;
  target: number;
  category: AchievementCategory;
  iconTag: string;
}

export interface AchievementState {
  definition: AchievementDefinition;
  progressCurrent: number;
  unlocked: boolean;
}

export interface LevelRecord {
  levelId: string;
  bestScore: number;
  bestTimeMillis: number;
  stars: number;
  completed: boolean;
  globersSavedInBest: number;
}

export type ReadingSpeed = 'slow' | 'normal' | 'fast';
export type GameplayMessagesMode = 'off' | 'minimal' | 'menu';

export interface GameProgressSave {
  schemaVersion: number;
  playerName: string;
  nameConfirmed: boolean;
  profileAvatar?: string;
  unlockedLevelIds: string[];
  levelRecords: Record<string, LevelRecord>;
  totalSavedGlobers: number;
  collectedItemIds: string[];
  collectedKinds: string[];
  unlockedAchievementIds: string[];
  reflectedProjectilesCount: number;
  parriedChargesCount: number;
  selectedSkinId: string;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
  hapticsEnabled: boolean;
  bossRushBestTimeMillis: number;
  bossRushBestBossCount: number;
  bossRushUnlockedRewards: string[];
  languageCode: string;
  readingSpeed: ReadingSpeed;
  gameplayMessagesMode: GameplayMessagesMode;
  uiTheme: UiThemeId;
  storySeenIds: string[];
  storyCollectibleIds: string[];
  touchControlsMode?: TouchControlsMode;
  touchControlsScale?: number;
  touchControlsOpacity?: number;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  totalScore: number;
  levelsCleared: number;
  savedGlobersCount: number;
  bossesDefeated: number;
  updatedAtMillis: number;
}

export interface BossRushRecord {
  userId: string;
  displayName: string;
  bestTimeMillis: number;
  bossesClearedCount: number;
  totalScore: number;
  rewardTierId: string;
  rewardTitle: string;
  unlockedRewards: string[];
  updatedAtMillis: number;
}

export interface AuthUser {
  uid: string;
  displayName: string;
  isGuest: boolean;
}
