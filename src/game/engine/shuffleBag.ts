const SHUFFLE_STORAGE_KEY = 'plochozemec_shuffle_v1';

interface ShuffleBagState {
  remaining: number[];
  lastIndex: number;
  poolSize: number;
}

type AllBags = Record<string, ShuffleBagState>;

let memoryCache: AllBags | null = null;

function loadBags(): AllBags {
  if (memoryCache) return memoryCache;
  if (typeof localStorage === 'undefined') {
    memoryCache = {};
    return memoryCache;
  }
  try {
    const raw = localStorage.getItem(SHUFFLE_STORAGE_KEY);
    if (!raw) {
      memoryCache = {};
      return memoryCache;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      memoryCache = parsed as AllBags;
      return memoryCache;
    }
  } catch {
    // Ignore storage errors (private mode / quota / Node)
  }
  memoryCache = {};
  return memoryCache;
}

function saveBags(bags: AllBags): void {
  memoryCache = bags;
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SHUFFLE_STORAGE_KEY, JSON.stringify(bags));
  } catch {
    // Ignore storage quota errors
  }
}

function fisherYates(indices: number[]): number[] {
  const arr = indices.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Picks an item from a persistent shuffle bag stored in localStorage.
 * Every item in the pool is shown exactly once before reshuffling,
 * and the first item after a reshuffle never matches the last shown item.
 */
export function pickFromShuffleBag(poolKey: string, items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];

  const bags = loadBags();
  let state = bags[poolKey];

  if (!state || !Array.isArray(state.remaining) || state.poolSize !== items.length) {
    state = {
      remaining: fisherYates(items.map((_, i) => i)),
      lastIndex: -1,
      poolSize: items.length,
    };
  }

  // Filter any stale indices if list changed
  state.remaining = state.remaining.filter((idx) => Number.isInteger(idx) && idx >= 0 && idx < items.length);

  if (state.remaining.length === 0) {
    const fresh = fisherYates(items.map((_, i) => i));
    // Never show the same item twice in a row even across a reshuffle or reload
    if (fresh.length > 1 && fresh[0] === state.lastIndex) {
      const swapIdx = 1 + Math.floor(Math.random() * (fresh.length - 1));
      const tmp = fresh[0];
      fresh[0] = fresh[swapIdx];
      fresh[swapIdx] = tmp;
    }
    state.remaining = fresh;
  }

  const chosen = state.remaining.shift()!;
  state.lastIndex = chosen;
  state.poolSize = items.length;
  bags[poolKey] = state;
  saveBags(bags);
  return items[chosen];
}
