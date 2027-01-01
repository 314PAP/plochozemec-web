import { GameProgressSave } from '../types/game';
import { slugifyPlayerName } from './onlineLeaderboard';
import {
  AUTH_STORAGE_KEY,
  createDefaultProgressSave,
  PROGRESS_STORAGE_KEY,
  sanitizeSave,
} from './progressHelpers';

export const ACTIVE_PROFILE_KEY = 'plochozemec_active_profile_v1';
export const PLAYER_PROGRESS_PREFIX = 'plochozemec_progress_player_';
export const PENDING_MIGRATION_KEY = 'plochozemec_pending_migration_v1';

export function isLegacyAutoName(name: string | null | undefined): boolean {
  if (!name) return false;
  const n = name.trim().toLowerCase();
  return (
    n === 'dominik' ||
    n === 'pipap' ||
    n === 'plochý host' ||
    n === 'plochy host' ||
    n === 'flat guest'
  );
}

export function isValidConfirmedName(name: string | null | undefined): boolean {
  if (!name) return false;
  const len = name.trim().length;
  return len >= 1 && len <= 24;
}

export function playerProgressKey(name: string): string {
  return `${PLAYER_PROGRESS_PREFIX}${slugifyPlayerName(name)}`;
}

export function readPlayerSaveFromStorage(name: string): GameProgressSave | null {
  try {
    const raw = localStorage.getItem(playerProgressKey(name));
    if (!raw) return null;
    return sanitizeSave(JSON.parse(raw) as Partial<GameProgressSave>);
  } catch {
    return null;
  }
}

export function writePlayerSaveToStorage(save: GameProgressSave): void {
  try {
    const clean = save.playerName.trim();
    if (save.nameConfirmed && clean) {
      localStorage.setItem(playerProgressKey(clean), JSON.stringify(save));
      localStorage.setItem(ACTIVE_PROFILE_KEY, clean);
    }
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function readPendingMigrationSave(): GameProgressSave | null {
  try {
    const raw = localStorage.getItem(PENDING_MIGRATION_KEY);
    if (!raw) return null;
    return sanitizeSave(JSON.parse(raw) as Partial<GameProgressSave>);
  } catch {
    return null;
  }
}

export function clearPendingMigrationSave(): void {
  try {
    localStorage.removeItem(PENDING_MIGRATION_KEY);
  } catch {
    // Ignore
  }
}

export function savePendingMigrationSave(save: GameProgressSave): void {
  try {
    const preserved: GameProgressSave = {
      ...save,
      playerName: '',
      nameConfirmed: false,
    };
    localStorage.setItem(PENDING_MIGRATION_KEY, JSON.stringify(preserved));
  } catch {
    // Ignore
  }
}

/**
 * Loads the active confirmed player save, or migrates any legacy save
 * (including unconfirmed 'Dominik' / 'Pipap' / guest names) into a
 * pending migration bucket that forces mandatory name entry.
 */
export function loadInitialProgressSave(): {
  save: GameProgressSave;
  hasPendingMigration: boolean;
} {
  try {
    const activeName = localStorage.getItem(ACTIVE_PROFILE_KEY);
    if (activeName && isValidConfirmedName(activeName)) {
      const perPlayer = readPlayerSaveFromStorage(activeName);
      if (perPlayer && perPlayer.nameConfirmed) {
        return { save: perPlayer, hasPendingMigration: false };
      }
    }

    const pending = readPendingMigrationSave();
    if (pending) {
      return {
        save: { ...pending, playerName: '', nameConfirmed: false },
        hasPendingMigration: true,
      };
    }

    const legacyRaw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = sanitizeSave(JSON.parse(legacyRaw) as Partial<GameProgressSave>);
      const confirmed =
        legacy.nameConfirmed === true && isValidConfirmedName(legacy.playerName);
      if (confirmed) {
        writePlayerSaveToStorage(legacy);
        return { save: legacy, hasPendingMigration: false };
      }

      const hasProgress =
        Object.keys(legacy.levelRecords).length > 0 ||
        legacy.collectedItemIds.length > 0 ||
        legacy.totalSavedGlobers > 0 ||
        legacy.unlockedAchievementIds.length > 0 ||
        legacy.bossRushBestBossCount > 0;

      // Clear any unconfirmed legacy auth record ('Dominik' / 'Pipap' / guest)
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.removeItem(ACTIVE_PROFILE_KEY);

      const stripped: GameProgressSave = {
        ...legacy,
        playerName: '',
        nameConfirmed: false,
      };
      if (hasProgress || isLegacyAutoName(legacy.playerName)) {
        if (hasProgress) savePendingMigrationSave(stripped);
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(stripped));
        return { save: stripped, hasPendingMigration: hasProgress };
      }
      return { save: stripped, hasPendingMigration: false };
    }
  } catch {
    // Ignore storage parse failures
  }
  return { save: createDefaultProgressSave(), hasPendingMigration: false };
}

export function listSavedPlayerNames(): string[] {
  const names = new Set<string>();
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(PLAYER_PROGRESS_PREFIX)) continue;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Partial<GameProgressSave>;
      if (parsed?.nameConfirmed && isValidConfirmedName(parsed.playerName)) {
        names.add(parsed.playerName!.trim());
      }
    }
  } catch {
    // Ignore
  }
  return Array.from(names).sort((a, b) => a.localeCompare(b));
}
