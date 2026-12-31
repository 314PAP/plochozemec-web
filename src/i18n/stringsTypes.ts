import {
  AchievementDefinition,
  BossRushRewardTier,
  CollectibleKind,
  DominikSkin,
  DominikSkinSpec,
  GameLanguage,
  SpecialAbilityType,
} from '../types/game';

class LocaleStore {
  currentLanguage: GameLanguage = GameLanguage.CZECH;

  get isEnglish(): boolean {
    return this.currentLanguage === GameLanguage.ENGLISH;
  }

  tr(cs: string, en: string): string {
    return this.isEnglish ? en : cs;
  }

  setLanguageCode(code: string): GameLanguage {
    this.currentLanguage = code === GameLanguage.ENGLISH ? GameLanguage.ENGLISH : GameLanguage.CZECH;
    return this.currentLanguage;
  }
}

export const GameLocale = new LocaleStore();

export interface UiStrings {
  appName: string;
  authBadge: string;
  authTagline: string;
  authGoogleSignIn: string;
  authGoogleSigningIn: string;
  authPlayLocal: string;
  authLocalHint: string;
  authPlayerNameLabel: string;
  authSecurityNote: string;
  authPrivacyNotice: string;
  privacyTitle: string;
  privacyClose: string;
  privacySectionAccountTitle: string;
  privacySectionAccountBody: string;
  privacySectionCloudTitle: string;
  privacySectionCloudBody: string;
  privacySectionControlsTitle: string;
  privacySectionControlsBody: string;

  menuMainCampaign: string;
  menuCampaignSub: string;
  menuBossRushSub: string;
  menuLeaderboardSub: string;
  menuAchievementsSub: string;
  menuSkinsSub: string;
  menuSettingsSub: string;
  menuHeroSubtitle: string;
  menuSelectWorld: string;
  menuWorldsLabel: string;
  menuGlobersLabel: string;
  menuScoreLabel: string;
  menuSkinChip: string;

  navBack: string;
  navBackMenu: string;
  navMenu: string;
  navRetry: string;
  navPlayAgain: string;
  navNextWorld: string;
  navContinue: string;

  mapTitle: string;
  mapTabMain: string;
  mapTabBoss: string;
  mapBossBanner: string;
  mapPlay: string;
  mapLocked: string;
  mapRecordPrefix: string;

  leaderboardTitle: string;
  leaderboardTabScore: string;
  leaderboardTabBossRush: string;
  leaderboardRefresh: string;
  leaderboardSyncing: string;
  leaderboardEmpty: string;
  leaderboardEmptyBossRush: string;
  leaderboardStatPrefix: string;
  leaderboardYouTag: string;

  achievementsTitle: string;
  achievementsUnlockedCount: string;
  achievementsBonusLabel: string;
  achievementsDoneBadge: string;

  skinsTitle: string;
  skinsUnlockedCount: string;
  skinsSelectButton: string;
  skinsActiveButton: string;
  skinsLockedBadge: string;

  bossRushTitle: string;
  bossRushDesc: string;
  bossRushStartBtn: string;
  bossRushNeedBoss: string;
  bossRushLockedHint: string;
  bossRushAvailableHeader: string;
  bossRushUnlockedHeader: string;
  bossRushRewardsHeader: string;
  bossRushBestTimeLabel: string;
  bossRushTopRecordsHeader: string;
  bossRushGoalPrefix: string;

  settingsTitle: string;
  settingsPlayerSection: string;
  settingsPlayerName: string;
  settingsSaveName: string;
  settingsAudioSection: string;
  settingsMusicLabel: string;
  settingsMusicVol: string;
  settingsSfxLabel: string;
  settingsSfxVol: string;
  settingsHapticsLabel: string;
  settingsHapticsDesc: string;
  settingsLangSection: string;
  settingsLangDesc: string;
  settingsAccountSection: string;
  settingsSignedInAs: string;
  settingsLocalModeNote: string;
  settingsSignOut: string;
  settingsPrivacyBtn: string;
  settingsPrivacyNote: string;
  settingsResetBtn: string;
  settingsResetConfirmTitle: string;
  settingsResetConfirmBody: string;
  settingsResetConfirmYes: string;
  settingsResetCancel: string;
  settingsExportBtn: string;
  settingsExportSuccess: string;

  hudPause: string;
  hudLives: string;
  hudCombo: string;
  hudScore: string;
  hudGlobers: string;
  hudPortalReady: string;
  hudBossRushStage: string;
  hudBossRushNext: string;
  hudPauseTitle: string;
  hudResume: string;
  hudRestart: string;
  hudBackToMap: string;
  hudControlsHint: string;

  ctrlLeft: string;
  ctrlRight: string;
  ctrlJump: string;
  ctrlSlap: string;

  endVictoryTitle: string;
  endGameOverTitle: string;
  endBossRushVictoryTitle: string;
  endBossRushGameOverTitle: string;
  endScoreLabel: string;
  endTimeLabel: string;
  endStarsLabel: string;
  endNewRecordBadge: string;
  endBossRushUnlockedTitle: string;

  weatherRain: string;
  weatherFog: string;
  weatherStorm: string;

  bossShieldBanner: string;
  bossVulnerableBanner: string;
  bossParriedBanner: string;
}
