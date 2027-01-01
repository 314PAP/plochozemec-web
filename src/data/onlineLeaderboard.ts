import { computeLevelsCleared } from './AchievementEvaluator';
import { computeTotalScore } from './progressHelpers';
import { GameProgressSave } from '../types/game';

const firebaseConfig = {
  apiKey: 'AIzaSyDjp3XdgI5k3kBLtQlOBAqCEu9c6-e7voY',
  authDomain: 'plochazem-8c034.firebaseapp.com',
  projectId: 'plochazem-8c034',
  storageBucket: 'plochazem-8c034.firebasestorage.app',
  messagingSenderId: '157917941572',
  appId: '1:157917941572:web:303d44aee76cd63d63d111',
};

export const FIRESTORE_DATABASE_ID =
  'ai-studio-android-plochoze-e3ded818-4088-4fe3-808b-83aa16a726a0';
export const LEADERBOARD_COLLECTION = 'leaderboard_web';

const MAX_NAME_LEN = 24;
const MAX_SLUG_LEN = 40;
const MAX_AVATAR_LEN = 16;
const MAX_SCORE = 10_000_000;
const MAX_LEVEL = 1000;

export type SubmitOnlineStatus = 'submitted' | 'already-higher' | 'error';

export interface SubmitOnlineResult {
  status: SubmitOnlineStatus;
  existingScore?: number;
  submittedScore?: number;
  docId?: string;
}

export interface OnlineLeaderboardEntry {
  id: string;
  name: string;
  score: number;
  level: number;
  avatar: string;
  updatedAtMillis: number;
}

export interface FetchOnlineResult {
  entries: OnlineLeaderboardEntry[];
  status: 'ok' | 'error';
}

export interface SubmitOnlinePayload {
  name: string;
  score: number;
  level: number;
  avatar?: string;
}

const SKIN_AVATAR_MAP: Record<string, string> = {
  classic: '🏓',
  carpenter_apprentice: '🪚',
  conspiracy_theorist: '🛸',
  turbo_swatter_pro: '⚡',
  ice_wall_scout: '🧊',
  penguin_infiltrator: '🐧',
  dome_guardian: '🛡️',
  cyber_cartographer: '🧭',
  enlightened_flat_earther: '👁️',
  emperor_of_the_disk: '👑',
};

export function resolveAvatarForSkin(skinId: string | undefined): string {
  const mapped = (skinId && SKIN_AVATAR_MAP[skinId]) || '🏓';
  return mapped.slice(0, MAX_AVATAR_LEN);
}

function hashNameHex(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function slugifyPlayerName(rawName: string): string {
  const cleaned = rawName
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, MAX_SLUG_LEN);
  return cleaned.length > 0 ? cleaned : `p-${hashNameHex(rawName.trim() || 'player')}`;
}

function sanitizeScore(score: number): number {
  if (!Number.isFinite(score)) return 0;
  return Math.max(0, Math.min(MAX_SCORE, Math.round(score)));
}

function sanitizeLevel(level: number): number {
  if (!Number.isFinite(level)) return 0;
  return Math.max(0, Math.min(MAX_LEVEL, Math.round(level)));
}

function sanitizeName(name: string): string {
  return name.trim().slice(0, MAX_NAME_LEN);
}

function sanitizeAvatar(avatar: string | undefined): string {
  const safe = (avatar ?? '🏓').trim();
  return (safe || '🏓').slice(0, MAX_AVATAR_LEN);
}

interface FirestoreHandle {
  db: import('firebase/firestore').Firestore;
  fs: typeof import('firebase/firestore');
}

let cachedHandlePromise: Promise<FirestoreHandle> | null = null;

async function getFirestoreHandle(): Promise<FirestoreHandle> {
  if (!cachedHandlePromise) {
    cachedHandlePromise = (async () => {
      const [{ initializeApp, getApps, getApp }, fs] = await Promise.all([
        import('firebase/app'),
        import('firebase/firestore'),
      ]);
      const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
      const db = fs.getFirestore(app, FIRESTORE_DATABASE_ID);
      return { db, fs };
    })().catch((err) => {
      cachedHandlePromise = null;
      throw err;
    });
  }
  return cachedHandlePromise;
}

export async function submitOnlineScore(
  payload: SubmitOnlinePayload
): Promise<SubmitOnlineResult> {
  const name = sanitizeName(payload.name);
  if (!name) return { status: 'error' };
  const score = sanitizeScore(payload.score);
  const level = sanitizeLevel(payload.level);
  const avatar = sanitizeAvatar(payload.avatar);
  const docId = slugifyPlayerName(name);

  try {
    const { db, fs } = await getFirestoreHandle();
    const ref = fs.doc(db, LEADERBOARD_COLLECTION, docId);
    const existingSnap = await fs.getDoc(ref);

    if (existingSnap.exists()) {
      const data = existingSnap.data() as Record<string, unknown>;
      const existingScore = typeof data.score === 'number' ? data.score : 0;
      const existingName = typeof data.name === 'string' ? data.name : name;
      if (existingScore >= score) {
        return { status: 'already-higher', existingScore, docId };
      }
      if (existingName !== name) {
        console.warn('[onlineLeaderboard] Name mismatch for slug:', docId);
        return { status: 'error', existingScore, docId };
      }
    }

    // Strict 5-field payload matching Firestore rules hasOnly([...])
    await fs.setDoc(ref, {
      name,
      score,
      level,
      avatar,
      updatedAt: fs.serverTimestamp(),
    });
    return { status: 'submitted', submittedScore: score, docId };
  } catch (err) {
    console.warn('[onlineLeaderboard] submitOnlineScore failed:', err);
    return { status: 'error', docId };
  }
}

export function isConfirmedPlayerSave(save: GameProgressSave | null | undefined): boolean {
  if (!save || save.nameConfirmed !== true) return false;
  const clean = save.playerName.trim();
  return clean.length >= 1 && clean.length <= MAX_NAME_LEN;
}

export function buildPayloadFromSave(save: GameProgressSave): SubmitOnlinePayload {
  const customAvatar = save.profileAvatar?.trim();
  return {
    name: save.playerName,
    score: computeTotalScore(save),
    level: computeLevelsCleared(save),
    avatar: customAvatar ? customAvatar.slice(0, MAX_AVATAR_LEN) : resolveAvatarForSkin(save.selectedSkinId),
  };
}

export async function submitOnlineScoreFromSave(
  save: GameProgressSave
): Promise<SubmitOnlineResult> {
  if (!isConfirmedPlayerSave(save)) return { status: 'error' };
  return submitOnlineScore(buildPayloadFromSave(save));
}

export async function fetchOnlineLeaderboard(maxCount = 20): Promise<FetchOnlineResult> {
  const safeLimit = Math.max(1, Math.min(50, Math.round(maxCount)));
  try {
    const { db, fs } = await getFirestoreHandle();
    const q = fs.query(
      fs.collection(db, LEADERBOARD_COLLECTION),
      fs.orderBy('score', 'desc'),
      fs.limit(safeLimit)
    );
    const snap = await fs.getDocs(q);
    const entries: OnlineLeaderboardEntry[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      const rawUpdated = d.updatedAt as { toMillis?: () => number } | undefined;
      entries.push({
        id: docSnap.id,
        name: typeof d.name === 'string' ? d.name : docSnap.id,
        score: typeof d.score === 'number' && Number.isFinite(d.score) ? d.score : 0,
        level: typeof d.level === 'number' && Number.isFinite(d.level) ? d.level : 0,
        avatar: typeof d.avatar === 'string' && d.avatar.trim() ? d.avatar.trim() : '🏓',
        updatedAtMillis:
          rawUpdated && typeof rawUpdated.toMillis === 'function' ? rawUpdated.toMillis() : 0,
      });
    });
    return { entries, status: 'ok' };
  } catch (err) {
    console.warn('[onlineLeaderboard] fetchOnlineLeaderboard failed:', err);
    return { entries: [], status: 'error' };
  }
}

let debounceTimer: number | null = null;
let lastSubmittedSig = '';

export function scheduleOnlineScoreSubmit(
  save: GameProgressSave,
  delayMs = 1500,
  force = false
): void {
  if (!isConfirmedPlayerSave(save)) return;
  const payload = buildPayloadFromSave(save);
  const name = sanitizeName(payload.name);
  if (!name) return;
  const sig = `${slugifyPlayerName(name)}:${name}:${sanitizeScore(payload.score)}:${sanitizeLevel(payload.level)}:${sanitizeAvatar(payload.avatar)}`;
  if (!force && sig === lastSubmittedSig) return;

  if (debounceTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(debounceTimer);
  }
  if (typeof window === 'undefined') return;
  debounceTimer = window.setTimeout(() => {
    debounceTimer = null;
    lastSubmittedSig = sig;
    void submitOnlineScore(payload);
  }, delayMs);
}
