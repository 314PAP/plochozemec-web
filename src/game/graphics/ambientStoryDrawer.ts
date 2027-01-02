import { getStoryForLevel, AmbientNpcRole } from '../../data/storyArcData';
import { GameSnapshot, Platform } from '../../types/game';
import {
  NPC_BUBBLE_CONFIG,
  ProximityBubbleTracker,
  SIGN_LABEL_CONFIG,
} from './npcBubbleState';
import { computeNpcBubbleBox, computeSignBoardBox, ScreenRect } from './signLayoutHelpers';
import { roundRectPath } from './skyDrawers';

const ambientBubbleTracker = new ProximityBubbleTracker();

export function resetAmbientBubbleTracker(): void {
  ambientBubbleTracker.reset();
}

function findSafeSurfaceY(
  platforms: Platform[],
  worldX: number,
  worldHeight: number
): number | null {
  let bestY: number | null = null;
  for (const p of platforms) {
    if (worldX >= p.x + 14 && worldX <= p.x + p.width - 14) {
      if (p.y >= worldHeight * 0.35 && p.y <= worldHeight - 16) {
        if (bestY === null || p.y > bestY) {
          bestY = p.y;
        }
      }
    }
  }
  return bestY;
}

function resolveSafeWorldX(
  snapshot: GameSnapshot,
  preferredX: number
): { x: number; y: number } | null {
  const candidates = [preferredX, preferredX + 42, preferredX - 42, preferredX + 86, preferredX - 86];
  for (const cx of candidates) {
    if (cx < 90 || cx > snapshot.portalX - 90) continue;
    const nearHazard = snapshot.hazards.some(
      (h) => cx >= h.x - 24 && cx <= h.x + h.width + 24
    );
    if (nearHazard) continue;
    const sy = findSafeSurfaceY(snapshot.platforms, cx, snapshot.worldHeight);
    if (sy !== null) return { x: cx, y: sy };
  }
  return null;
}

export function getStorySignWorldXs(snapshot: GameSnapshot): number[] {
  const story = getStoryForLevel(snapshot.levelId);
  if (!story) return [];
  const xs: number[] = [];
  const startSpot = resolveSafeWorldX(snapshot, 205);
  if (startSpot) xs.push(startSpot.x);
  if (snapshot.hasCheckpoint && (story.checkpointSignCz || story.checkpointSignEn)) {
    xs.push(snapshot.checkpointX - 38);
  }
  if (!snapshot.isBonusBoss && !snapshot.portalUnlocked && (story.bossSignCz || story.bossSignEn)) {
    const bossSpot = resolveSafeWorldX(snapshot, snapshot.bossArenaTriggerX - 65);
    if (bossSpot) xs.push(bossSpot.x);
  }
  return xs;
}

function drawWorldSignBoard(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  viewHeight: number,
  bottomClearancePx: number,
  screenX: number,
  groundScreenY: number,
  text: string,
  accent: string,
  scale: number,
  verticalOffsetPx: number,
  alpha: number,
  avoidPlayerScreenX?: number | null
): ScreenRect | null {
  if (!text || alpha <= 0.02 || screenX < -180 || screenX > viewWidth + 180) return null;
  const s = Math.max(0.7, scale);
  const fontSize = Math.round(Math.max(11.5, Math.min(14.5, 12.8 * s)));

  ctx.save();
  ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const textW = ctx.measureText(text).width;
  const box = computeSignBoardBox({
    viewWidth,
    viewHeight,
    bottomClearancePx,
    anchorScreenX: screenX,
    groundScreenY,
    textWidth: textW,
    fontSize,
    scale: s,
    verticalOffsetPx,
    avoidPlayerScreenX,
  });

  ctx.globalAlpha = alpha;
  // Wooden post centered cleanly beneath anchor
  const postTop = box.top + box.height - 2;
  const postHeight = Math.max(6, Math.min(82 * s, groundScreenY - postTop));
  if (groundScreenY > postTop + 2) {
    ctx.fillStyle = '#4A2B13';
    ctx.fillRect(box.postX - 3 * s, postTop, 6 * s, postHeight);
    ctx.fillStyle = '#8B5529';
    ctx.fillRect(box.postX - 1.5 * s, postTop, 2.5 * s, postHeight);
  }

  // Plaque with crisp contrast & subtle drop shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = 'rgba(10, 20, 34, 0.94)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  roundRectPath(ctx, box.left, box.top, box.width, box.height, 8);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.stroke();

  ctx.fillStyle = '#F5F9FF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, box.left + box.width * 0.5, box.top + box.height * 0.5 + 0.5, box.width - 14);
  ctx.restore();
  return box;
}

function roleColors(role: AmbientNpcRole): { coat: string; hat: string } {
  switch (role) {
    case 'sloj': return { coat: '#10B981', hat: '#065F46' };
    case 'radio': return { coat: '#0EA5E9', hat: '#1E3A8A' };
    case 'surveyor': return { coat: '#F59E0B', hat: '#78350F' };
    case 'baker': return { coat: '#FB7185', hat: '#FFFBEB' };
    case 'watcher': return { coat: '#6366F1', hat: '#312E81' };
    case 'chronicler': return { coat: '#A855F7', hat: '#581C87' };
  }
}

function drawNpcProp(
  ctx: CanvasRenderingContext2D,
  role: AmbientNpcRole,
  cx: number,
  groundY: number,
  s: number
): void {
  if (role === 'sloj') {
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(cx + 14 * s, groundY - 14 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(cx + 11 * s, groundY - 16 * s, 4 * s, 3.5 * s);
  } else if (role === 'radio') {
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 12 * s, groundY - 8 * s);
    ctx.lineTo(cx + 14 * s, groundY - 26 * s);
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(cx + 14 * s, groundY - 26 * s, 2.2 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (role === 'surveyor') {
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 14 * s, groundY - 18 * s);
    ctx.lineTo(cx + 10 * s, groundY);
    ctx.moveTo(cx + 14 * s, groundY - 18 * s);
    ctx.lineTo(cx + 18 * s, groundY);
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(cx + 11 * s, groundY - 21 * s, 7 * s, 4 * s);
  } else if (role === 'baker') {
    ctx.fillStyle = '#D97706';
    roundRectPath(ctx, cx + 10 * s, groundY - 13 * s, 10 * s, 6 * s, 3 * s);
    ctx.fill();
  } else if (role === 'watcher') {
    ctx.strokeStyle = '#93C5FD';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 9 * s, groundY - 16 * s);
    ctx.lineTo(cx + 18 * s, groundY - 23 * s);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(cx + 10 * s, groundY - 18 * s, 7 * s, 9 * s);
  }
}

export function drawAmbientStoryElements(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  viewHeight: number,
  bottomClearancePx: number,
  snapshot: GameSnapshot,
  camX: number,
  scale: number,
  verticalOffsetPx: number,
  isEnglish: boolean,
  reducedMotion: boolean
): void {
  const story = getStoryForLevel(snapshot.levelId);
  if (!story) return;

  const t = snapshot.elapsedSeconds;
  const playerCenterX = snapshot.player.x + snapshot.player.width * 0.5;
  const levelKey = snapshot.levelId;
  const drawnSignBoxes: ScreenRect[] = [];

  // 1) In-world ambient signs — auto-fade after TTL and stay above touch controls
  const startSpot = resolveSafeWorldX(snapshot, 205);
  if (startSpot) {
    const startAlpha = ambientBubbleTracker.sample(
      levelKey,
      'sign_start',
      Math.abs(playerCenterX - startSpot.x),
      t,
      SIGN_LABEL_CONFIG
    );
    const rect = drawWorldSignBoard(
      ctx,
      viewWidth,
      viewHeight,
      bottomClearancePx,
      (startSpot.x - camX) * scale,
      startSpot.y * scale,
      isEnglish ? story.startSignEn : story.startSignCz,
      '#38BDF8',
      scale,
      verticalOffsetPx,
      startAlpha
    );
    if (rect) drawnSignBoxes.push(rect);
  }

  if (snapshot.hasCheckpoint && (story.checkpointSignCz || story.checkpointSignEn)) {
    const cpText = isEnglish ? (story.checkpointSignEn ?? '') : (story.checkpointSignCz ?? '');
    if (cpText) {
      const cpX = snapshot.checkpointX - 38;
      const cpAlpha = ambientBubbleTracker.sample(
        levelKey,
        'sign_cp',
        Math.abs(playerCenterX - cpX),
        t,
        SIGN_LABEL_CONFIG
      );
      const rect = drawWorldSignBoard(
        ctx,
        viewWidth,
        viewHeight,
        bottomClearancePx,
        (cpX - camX) * scale,
        snapshot.checkpointY * scale,
        cpText,
        snapshot.checkpointReached ? '#39E75F' : '#94A3B8',
        scale,
        verticalOffsetPx,
        cpAlpha
      );
      if (rect) drawnSignBoxes.push(rect);
    }
  }

  if (!snapshot.isBonusBoss && !snapshot.portalUnlocked && (story.bossSignCz || story.bossSignEn)) {
    const bossSpot = resolveSafeWorldX(snapshot, snapshot.bossArenaTriggerX - 65);
    const bossText = isEnglish ? (story.bossSignEn ?? '') : (story.bossSignCz ?? '');
    if (bossSpot && bossText) {
      const bossAlpha = ambientBubbleTracker.sample(
        levelKey,
        'sign_boss',
        Math.abs(playerCenterX - bossSpot.x),
        t,
        SIGN_LABEL_CONFIG
      );
      const rect = drawWorldSignBoard(
        ctx,
        viewWidth,
        viewHeight,
        bottomClearancePx,
        (bossSpot.x - camX) * scale,
        bossSpot.y * scale,
        bossText,
        '#FF9F1C',
        scale,
        verticalOffsetPx,
        bossAlpha
      );
      if (rect) drawnSignBoxes.push(rect);
    }
  }

  // 2) Standing ambient NPC + proximity auto-fading speech bubble (no pause, no click)
  const npc = story.npc;
  if (!npc) return;
  const preferredNpcX = Math.max(330, Math.min(snapshot.portalX - 240, snapshot.worldWidth * npc.xRatio));
  const npcSpot = resolveSafeWorldX(snapshot, preferredNpcX);
  if (!npcSpot) return;

  const sx = (npcSpot.x - camX) * scale;
  const sy = npcSpot.y * scale;
  if (sx < -160 || sx > viewWidth + 160) return;

  const s = Math.max(0.72, scale);
  const { coat, hat } = roleColors(npc.role);
  const wave = reducedMotion ? 0 : Math.sin(t * 4.2) * 3.5 * s;

  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(sx, sy, 10 * s, 3 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs + coat body
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(sx - 5 * s, sy - 10 * s, 4 * s, 10 * s);
  ctx.fillRect(sx + 1 * s, sy - 10 * s, 4 * s, 10 * s);
  ctx.fillStyle = coat;
  roundRectPath(ctx, sx - 7 * s, sy - 24 * s, 14 * s, 15 * s, 4 * s);
  ctx.fill();

  // Head + hat + waving hand
  ctx.fillStyle = '#FCD5B5';
  ctx.beginPath();
  ctx.arc(sx, sy - 29 * s, 6.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hat;
  roundRectPath(ctx, sx - 7 * s, sy - 36 * s, 14 * s, 5 * s, 2.5 * s);
  ctx.fill();
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(sx - 2.5 * s, sy - 30 * s, 1.8 * s, 2 * s);
  ctx.fillRect(sx + 1.5 * s, sy - 30 * s, 1.8 * s, 2 * s);

  // Gently waving arm
  ctx.strokeStyle = coat;
  ctx.lineWidth = 3 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx - 6 * s, sy - 20 * s);
  ctx.lineTo(sx - 12 * s, sy - 27 * s + wave);
  ctx.stroke();

  drawNpcProp(ctx, npc.role, sx, sy, s);

  // Proximity speech bubble with TTL auto-fade and touch-control clearance
  const dist = Math.abs(playerCenterX - npcSpot.x);
  const fade = ambientBubbleTracker.sample(
    levelKey,
    `npc_${npc.role}`,
    dist,
    t,
    NPC_BUBBLE_CONFIG
  );
  if (fade > 0.02) {
    const bubbleLine = isEnglish ? npc.bubbleEn : npc.bubbleCz;
    const npcName = isEnglish ? npc.nameEn : npc.nameCz;
    const fullText = `${npcName}: ${bubbleLine}`;
    const bFont = Math.round(Math.max(12, Math.min(15, 13.2 * s)));
    ctx.font = `700 ${bFont}px "Plus Jakarta Sans", system-ui, sans-serif`;
    const bubble = computeNpcBubbleBox({
      viewWidth,
      viewHeight,
      bottomClearancePx,
      npcScreenX: sx,
      npcGroundY: sy,
      textWidth: ctx.measureText(fullText).width,
      fontSize: bFont,
      scale: s,
      verticalOffsetPx,
      reservedBoxes: drawnSignBoxes,
    });

    ctx.globalAlpha = fade;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = 'rgba(10, 20, 34, 0.95)';
    ctx.strokeStyle = npc.accent;
    ctx.lineWidth = 2;
    roundRectPath(ctx, bubble.left, bubble.top, bubble.width, bubble.height, 9);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.stroke();

    // Pointer tail toward NPC head
    ctx.beginPath();
    ctx.moveTo(bubble.tailX - 6, bubble.top + bubble.height - 1);
    ctx.lineTo(bubble.tailX, bubble.top + bubble.height + 7);
    ctx.lineTo(bubble.tailX + 6, bubble.top + bubble.height - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fullText, bubble.left + bubble.width * 0.5, bubble.top + bubble.height * 0.5 + 0.5, bubble.width - 16);
  }
  ctx.restore();
}
