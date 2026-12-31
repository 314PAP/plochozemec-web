import { BOSS_RUSH_ORDERED_IDS } from '../../i18n/locale';
import { GameState, GameStateUiData, SubMenuTab } from '../../types/game';

export interface BossRushSession {
  bossQueue: string[];
  currentIndex: number;
  accumulatedTimeSeconds: number;
  accumulatedScore: number;
}

export type BossRushAdvanceResult =
  | { type: 'next'; session: BossRushSession }
  | { type: 'completed'; session: BossRushSession }
  | { type: 'none' };

export function normalizeBossQueue(unlockedIds: string[]): string[] {
  const unlocked = new Set(unlockedIds);
  return BOSS_RUSH_ORDERED_IDS.filter((id) => unlocked.has(id));
}

export function createInitialUiState(): GameStateUiData {
  return {
    currentState: GameState.MAIN_MENU,
    activeSubMenu: SubMenuTab.LEADERBOARD,
    selectedLevelId: 'world_1',
    lastScore: 0,
    lastTimeMillis: 0,
    lastStarsEarned: 0,
    lastVictoryQuote: '',
    lastDefeatTitle: '',
    lastDefeatQuote: '',
    lastVictoryTitle: '',
    bossRushActive: false,
    bossRushRunElapsedMillis: 0,
    bossRushRunScore: 0,
    bossRushCurrentStageIndex: 0,
    bossRushTotalStages: 0,
    bossRushCompletedRun: false,
    bossRushRunNewRecord: false,
    bossRushJustUnlockedRewardIds: [],
    bossRushRewardTierId: '',
  };
}

export class GameStateManager {
  state: GameState = GameState.MAIN_MENU;
  activeSubMenu: SubMenuTab = SubMenuTab.LEADERBOARD;
  selectedLevelId = 'world_1';
  bossRush: BossRushSession | null = null;
  private gameplayOrigin: GameState = GameState.WORLD_MAP;
  private subMenuOrigin: GameState = GameState.MAIN_MENU;

  openMainMenu(): void {
    this.bossRush = null;
    this.state = GameState.MAIN_MENU;
  }

  openWorldMap(): void {
    this.bossRush = null;
    this.state = GameState.WORLD_MAP;
  }

  openMenuSection(section: SubMenuTab): void {
    if (this.state === GameState.MAIN_MENU || this.state === GameState.WORLD_MAP) {
      this.subMenuOrigin = this.state;
    } else if (this.isGameplayState()) {
      this.subMenuOrigin = GameState.WORLD_MAP;
    }
    this.activeSubMenu = section;
    this.state = GameState.SUB_MENU;
  }

  startGame(levelId = 'world_1'): void {
    if (this.state === GameState.MAIN_MENU || this.state === GameState.WORLD_MAP) {
      this.gameplayOrigin = this.state;
    }
    this.bossRush = null;
    this.selectedLevelId = levelId;
    this.state = GameState.PLAYING;
  }

  startBossRush(unlockedBossIds: string[]): BossRushSession | null {
    const queue = normalizeBossQueue(unlockedBossIds);
    if (queue.length === 0) return null;

    if (
      this.state === GameState.MAIN_MENU ||
      this.state === GameState.WORLD_MAP ||
      this.state === GameState.SUB_MENU
    ) {
      this.gameplayOrigin = this.state;
    }

    this.bossRush = {
      bossQueue: queue,
      currentIndex: 0,
      accumulatedTimeSeconds: 0,
      accumulatedScore: 0,
    };
    this.selectedLevelId = queue[0];
    this.state = GameState.PLAYING;
    return this.bossRush;
  }

  advanceBossRushStage(stageScore: number, stageElapsedSeconds: number): BossRushAdvanceResult {
    if (!this.bossRush) return { type: 'none' };
    const nextScore = this.bossRush.accumulatedScore + Math.max(0, stageScore);
    const nextTime = this.bossRush.accumulatedTimeSeconds + Math.max(0, stageElapsedSeconds);

    if (this.bossRush.currentIndex < this.bossRush.bossQueue.length - 1) {
      this.bossRush = {
        ...this.bossRush,
        currentIndex: this.bossRush.currentIndex + 1,
        accumulatedScore: nextScore,
        accumulatedTimeSeconds: nextTime,
      };
      this.selectedLevelId = this.bossRush.bossQueue[this.bossRush.currentIndex];
      this.state = GameState.PLAYING;
      return { type: 'next', session: this.bossRush };
    }

    this.bossRush = {
      ...this.bossRush,
      accumulatedScore: nextScore,
      accumulatedTimeSeconds: nextTime,
    };
    this.state = GameState.VICTORY;
    return { type: 'completed', session: this.bossRush };
  }

  pauseGame(): void {
    if (this.state === GameState.PLAYING) {
      this.state = GameState.PAUSED;
    }
  }

  resumeGame(): void {
    if (this.state === GameState.PAUSED) {
      this.state = GameState.PLAYING;
    }
  }

  triggerVictory(): void {
    if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) {
      this.state = GameState.VICTORY;
    }
  }

  triggerGameOver(): void {
    if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) {
      this.state = GameState.GAME_OVER;
    }
  }

  restartLevel(): string {
    if (this.bossRush) {
      this.bossRush = {
        ...this.bossRush,
        currentIndex: 0,
        accumulatedScore: 0,
        accumulatedTimeSeconds: 0,
      };
      this.selectedLevelId = this.bossRush.bossQueue[0];
    }
    this.state = GameState.PLAYING;
    return this.selectedLevelId;
  }

  navigateBack(): void {
    if (this.state === GameState.PLAYING) {
      this.pauseGame();
    } else if (this.state === GameState.PAUSED) {
      this.resumeGame();
    } else if (this.state === GameState.GAME_OVER || this.state === GameState.VICTORY) {
      this.bossRush = null;
      this.state =
        this.gameplayOrigin === GameState.MAIN_MENU || this.gameplayOrigin === GameState.SUB_MENU
          ? this.gameplayOrigin
          : GameState.WORLD_MAP;
    } else if (this.state === GameState.SUB_MENU) {
      this.state = this.subMenuOrigin;
    } else if (this.state === GameState.WORLD_MAP) {
      this.openMainMenu();
    }
  }

  private isGameplayState(): boolean {
    return (
      this.state === GameState.PLAYING ||
      this.state === GameState.PAUSED ||
      this.state === GameState.GAME_OVER ||
      this.state === GameState.VICTORY
    );
  }
}
