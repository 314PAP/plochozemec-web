import { CollectibleKind, DominikSkin, EnemyKind } from '../../types/game';

const PALETTE: Record<string, [number, number, number, number]> = {
  '.': [0, 0, 0, 0],
  K: [8, 14, 23, 255],
  C: [0, 229, 255, 255],
  c: [0, 153, 187, 255],
  B: [0, 136, 204, 255],
  b: [0, 85, 153, 255],
  S: [255, 204, 153, 255],
  s: [224, 159, 112, 255],
  W: [244, 248, 255, 255],
  L: [255, 243, 204, 255],
  R: [255, 61, 87, 255],
  r: [184, 29, 56, 255],
  D: [141, 85, 36, 255],
  d: [92, 52, 20, 255],
  Y: [255, 214, 0, 255],
  y: [212, 155, 0, 255],
  G: [57, 231, 95, 255],
  g: [31, 157, 69, 255],
  P: [157, 78, 221, 255],
  p: [106, 36, 181, 255],
  O: [255, 159, 28, 255],
  I: [168, 230, 255, 255],
  M: [90, 107, 124, 255],
  m: [168, 184, 200, 255],
  N: [31, 53, 80, 255],
  n: [16, 30, 51, 255],
  E: [0, 255, 159, 255],
  F: [255, 42, 133, 255],
};

function compileSprite(rows: string[]): HTMLCanvasElement {
  const height = rows.length;
  const width = rows[0]?.length ?? 1;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;
  for (let y = 0; y < height; y++) {
    const row = rows[y];
    for (let x = 0; x < width; x++) {
      const ch = x < row.length ? row[x] : '.';
      const rgba = PALETTE[ch] ?? PALETTE['.'];
      const offset = (y * width + x) * 4;
      data[offset] = rgba[0];
      data[offset + 1] = rgba[1];
      data[offset + 2] = rgba[2];
      data[offset + 3] = rgba[3];
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

import { savedFlatEartherRows, enemyRowsMap } from "./spriteEnemies";
import { collectibleRowsMap } from "./spriteCollectibles";
import { buildSkinSpec } from "./spriteDominik";

function buildSwatterFrames(head: string, grid: string, handle: string, spark: string): HTMLCanvasElement[] {
  const mapRow = (rows: string[]) =>
    rows.map((row) =>
      row
        .replace(/H/g, head)
        .replace(/M/g, grid)
        .replace(/L/g, handle)
        .replace(/X/g, spark)
    );

  const rest = mapRow([
    '....KKKKKKKK....',
    '...KHHHHHHHHK...',
    '..KHHMHMHMHHHK..',
    '..KHHHHMHHHHHK..',
    '..KHHMHMHMHHHK..',
    '..KHHHHMHHHHHK..',
    '...KHHHHHHHHK...',
    '....KKKKKKKK....',
    '.......KK.......',
    '.......KL.......',
    '.......KL.......',
    '.......KL.......',
    '.......KL.......',
    '.......KL.......',
    '.......KY.......',
    '.......KK.......',
  ]);
  const windup = mapRow([
    '.KKKKKKKK.......',
    'KHHHHHHHHK......',
    'KHMHMHMHHK......',
    'KHHHHMHHHK......',
    'KHMHMHMHHK......',
    '.KKKKKKKK.......',
    '.....KK.........',
    '......KL........',
    '.......KL.......',
    '........KL......',
    '.........KL.....',
    '..........KL....',
    '...........KK...',
    '................',
    '................',
    '................',
  ]);
  const strike = mapRow([
    '.......XX.......',
    '.....KKKKKKKK...',
    '....KHHHHHHHHK..',
    '.XX.KHMHMHMHHK..',
    '....KHHHHMHHHK..',
    '.XX.KHMHMHMHHK..',
    '....KHHHHHHHHK..',
    '.....KKKKKKKK...',
    '....KK..........',
    '...KL...........',
    '..KL............',
    '.KL.............',
    '.KK.............',
    '.......XX.......',
    '................',
    '................',
  ]);
  const followThrough = mapRow([
    '................',
    '................',
    '...XX...........',
    '......KKKKKKKK..',
    '.....KHHHHHHHHK.',
    '..XX.KHMHMHMHHK.',
    '.....KHHHHMHHHK.',
    '.....KHHHHHHHHK.',
    '......KKKKKKKK..',
    '...KKK..........',
    '..KL............',
    '.KL.............',
    '.KK......XX.....',
    '................',
    '................',
    '................',
  ]);

  return [rest, windup, strike, followThrough].map(compileSprite);
}

let savedFlatEartherCache: HTMLCanvasElement | null = null;
const enemyCache = new Map<EnemyKind, HTMLCanvasElement>();
const collectibleCache = new Map<CollectibleKind, HTMLCanvasElement>();
const skinFramesCache = new Map<DominikSkin, HTMLCanvasElement[]>();
let normalSwatterCache: HTMLCanvasElement[] | null = null;
let turboSwatterCache: HTMLCanvasElement[] | null = null;

export function getSavedFlatEartherSprite(): HTMLCanvasElement {
  if (!savedFlatEartherCache) {
    savedFlatEartherCache = compileSprite(savedFlatEartherRows);
  }
  return savedFlatEartherCache;
}

export function getEnemySprite(kind: EnemyKind): HTMLCanvasElement {
  let cached = enemyCache.get(kind);
  if (!cached) {
    cached = compileSprite(enemyRowsMap[kind]);
    enemyCache.set(kind, cached);
  }
  return cached;
}

export function getCollectibleSprite(kind: CollectibleKind): HTMLCanvasElement {
  let cached = collectibleCache.get(kind);
  if (!cached) {
    cached = compileSprite(collectibleRowsMap[kind]);
    collectibleCache.set(kind, cached);
  }
  return cached;
}

export function getDominikFrame(skin: DominikSkin, frameIndex: number): HTMLCanvasElement {
  let frames = skinFramesCache.get(skin);
  if (!frames) {
    const spec = buildSkinSpec(skin);
    const rawFrames = [
      [...spec.headTop, ...spec.faceRows, ...spec.torsoIdle, ...spec.legsIdle],
      ['................', ...spec.headTop, ...spec.faceRows, ...spec.torsoIdle.slice(0, -1), ...spec.legsIdle],
      [...spec.headTop, ...spec.faceRows, ...spec.torsoRun0, ...spec.legsRun0],
      [...spec.headTop, ...spec.faceRows, ...spec.torsoRun1, ...spec.legsRun1],
      [...spec.headTop, ...spec.faceRows, ...spec.torsoJump, ...spec.legsJump],
      [...spec.headTop, ...spec.faceRows, ...spec.torsoSlap, ...spec.legsIdle],
    ];
    frames = rawFrames.map(compileSprite);
    skinFramesCache.set(skin, frames);
  }
  return frames[Math.max(0, Math.min(frames.length - 1, frameIndex))];
}

export function getSwatterFrame(turbo: boolean, frameIndex: number): HTMLCanvasElement {
  if (turbo) {
    if (!turboSwatterCache) {
      turboSwatterCache = buildSwatterFrames('Y', 'C', 'R', 'E');
    }
    return turboSwatterCache[Math.max(0, Math.min(turboSwatterCache.length - 1, frameIndex))];
  }
  if (!normalSwatterCache) {
    normalSwatterCache = buildSwatterFrames('R', 'K', 'D', 'W');
  }
  return normalSwatterCache[Math.max(0, Math.min(normalSwatterCache.length - 1, frameIndex))];
}
