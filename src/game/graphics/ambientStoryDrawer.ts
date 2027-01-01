import { getStoryForLevel, AmbientNpcRole } from '../../data/storyArcData';
import { GameSnapshot, Platform } from '../../types/game';
import { roundRectPath } from './skyDrawers';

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
  const candidates = [preferredX, preferredX - 48, preferredX + 48, preferredX - 96, preferredX + 96];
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

function drawWorldSignBoard(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  screenX: number,
  groundScreenY: number,
  text: string,
  accent: string,
  scale: number,
  verticalOffsetPx: number
): void {
  if (!text || screenX < -180 || screenX > viewWidth + 180) return;
  const s = Math.max(0.68, scale);
  const fontSize = Math.round(Math.max(10, Math.min(13, 11.2 * s)));

  ctx.save();
  ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const textW = ctx.measureText(text).width;
  const boardW = Math.min(viewWidth * 0.44, Math.max(76, textW + 16));
  const boardH = fontSize + 11;
  const postH = 42 * s;

  // Clamp top away from HUD (top ~44px in screen space)
  const rawBoardTop = groundScreenY - postH - boardH;
  const minScreenY = 48 - verticalOffsetPx;
  const boardTop = Math.max(minScreenY, rawBoardTop);
  const boardLeft = Math.max(8, Math.min(viewWidth - boardW - 8, screenX - boardW * 0.5));

  // Wooden post
  const postTop = boardTop + boardH - 2;
  const postHeight = Math.max(6, groundScreenY - postTop);
  ctx.fillStyle = '#4A2B13';
  ctx.fillRect(screenX - 3 * s, postTop, 6 * s, postHeight);
  ctx.fillStyle = '#7A4922';
  ctx.fillRect(screenX - 1.5 * s, postTop, 2.5 * s, postHeight);

  // Sign plaque
  ctx.fillStyle = 'rgba(13, 24, 38, 0.88)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, boardLeft, boardTop, boardW, boardH, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F1F7FF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, boardLeft + boardW * 0.5, boardTop + boardH * 0.5 + 0.5, boardW - 10);
  ctx.restore();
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

  // 1) In-world ambient signs (start, checkpoint, boss gate) — readable if pausing, ignorable if running
  const startSpot = resolveSafeWorldX(snapshot, 188);
  if (startSpot) {
    drawWorldSignBoard(
      ctx,
      viewWidth,
      (startSpot.x - camX) * scale,
      startSpot.y * scale,
      isEnglish ? story.startSignEn : story.startSignCz,
      '#38BDF8',
      scale,
      verticalOffsetPx
    );
  }

  if (snapshot.hasCheckpoint && (story.checkpointSignCz || story.checkpointSignEn)) {
    const cpText = isEnglish ? (story.checkpointSignEn ?? '') : (story.checkpointSignCz ?? '');
    if (cpText) {
      drawWorldSignBoard(
        ctx,
        viewWidth,
        (snapshot.checkpointX - 38 - camX) * scale,
        snapshot.checkpointY * scale,
        cpText,
        snapshot.checkpointReached ? '#39E75F' : '#94A3B8',
        scale,
        verticalOffsetPx
      );
    }
  }

  if (!snapshot.isBonusBoss && !snapshot.portalUnlocked && (story.bossSignCz || story.bossSignEn)) {
    const bossSpot = resolveSafeWorldX(snapshot, snapshot.bossArenaTriggerX - 65);
    const bossText = isEnglish ? (story.bossSignEn ?? '') : (story.bossSignCz ?? '');
    if (bossSpot && bossText) {
      drawWorldSignBoard(
        ctx,
        viewWidth,
        (bossSpot.x - camX) * scale,
        bossSpot.y * scale,
        bossText,
        '#FF9F1C',
        scale,
        verticalOffsetPx
      );
    }
  }

  // 2) Standing ambient NPC + proximity auto-fading speech bubble (no pause, no click)
  const npc = story.npc;
  if (!npc) return;
  const preferredNpcX = Math.max(255, Math.min(snapshot.portalX - 240, snapshot.worldWidth * npc.xRatio));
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

  // Proximity speech bubble when Dominik walks near
  const playerCenterX = snapshot.player.x + snapshot.player.width * 0.5;
  const dist = Math.abs(playerCenterX - npcSpot.x);
  if (dist < 195) {
    const fade = Math.min(1, (195 - dist) / 55);
    const bubbleLine = isEnglish ? npc.bubbleEn : npc.bubbleCz;
    const npcName = isEnglish ? npc.nameEn : npc.nameCz;
    const fullText = `${npcName}: ${bubbleLine}`;
    const bFont = Math.round(Math.max(10.5, Math.min(13.5, 11.8 * s)));
    ctx.font = `700 ${bFont}px "Plus Jakarta Sans", system-ui, sans-serif`;
    const bw = Math.min(viewWidth - 20, Math.max(120, ctx.measureText(fullText).width + 18));
    const bh = bFont + 14;
    const bx = Math.max(10, Math.min(viewWidth - bw - 10, sx - bw * 0.5));
    const minTop = 48 - verticalOffsetPx;
    const by = Math.max(minTop, sy - 42 * s - bh);

    ctx.globalAlpha = fade;
    ctx.fillStyle = 'rgba(11, 21, 34, 0.92)';
    ctx.strokeStyle = npc.accent;
    ctx.lineWidth = 1.8;
    roundRectPath(ctx, bx, by, bw, bh, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#F8FAFC';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fullText, bx + bw * 0.5, by + bh * 0.5 + 0.5, bw - 14);
  }
  ctx.restore();
}
