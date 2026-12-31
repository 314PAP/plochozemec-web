import { EnemyEntity, EnemyKind, isEnemyBoss, PlayerActionState, PlayerState } from '../../types/game';

/**
 * Adds lively, cute vector accents on top of Dominik's pixel sprite so he feels
 * modern, expressive, and full of personality while preserving the 8-bit charm.
 */
export function drawDominikFaceExpression(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  scale: number,
  elapsedSeconds: number
): void {
  const faceDir = player.facingRight ? 1 : -1;
  const cx = sx + sw * 0.5 + faceDir * sw * 0.08;
  const eyeY = sy + sh * 0.34;
  const eyeSpacing = sw * 0.14;
  const isHurt = player.actionState === PlayerActionState.HURT || player.invulnerableTimer > 0.7;
  const isSlapping = player.slapTimer > 0;
  const isAirborne = !player.onGround;
  const isFallingFast = isAirborne && player.vy > 220;
  const isBlinking = !isHurt && !isSlapping && Math.sin(elapsedSeconds * 1.9 + 0.6) > 0.96;

  ctx.save();
  // Cute rosy cheeks for charm
  if (!isHurt) {
    ctx.fillStyle = isSlapping ? 'rgba(255, 107, 139, 0.45)' : 'rgba(255, 133, 161, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx - eyeSpacing * 1.15, eyeY + sh * 0.08, sw * 0.075, sh * 0.032, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + eyeSpacing * 1.15, eyeY + sh * 0.08, sw * 0.075, sh * 0.032, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const side of [-1, 1]) {
    const ex = cx + side * eyeSpacing * 0.72;
    if (isHurt) {
      // Dizzy X eyes
      ctx.strokeStyle = '#0B1320';
      ctx.lineWidth = Math.max(1.4, 2 * scale);
      ctx.lineCap = 'round';
      const r = 2.6 * scale;
      ctx.beginPath();
      ctx.moveTo(ex - r, eyeY - r);
      ctx.lineTo(ex + r, eyeY + r);
      ctx.moveTo(ex + r, eyeY - r);
      ctx.lineTo(ex - r, eyeY + r);
      ctx.stroke();
    } else if (isBlinking) {
      ctx.strokeStyle = '#0B1320';
      ctx.lineWidth = Math.max(1.4, 1.8 * scale);
      ctx.beginPath();
      ctx.moveTo(ex - 2.4 * scale, eyeY);
      ctx.lineTo(ex + 2.4 * scale, eyeY);
      ctx.stroke();
    } else {
      // Crisp expressive eye with white glint
      const eyeR = (isFallingFast ? 3.1 : 2.5) * scale;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeR * 0.9, eyeR * 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(ex + faceDir * 0.8 * scale, eyeY + (isFallingFast ? 0.5 : 0) * scale, eyeR * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + faceDir * 0.3 * scale, eyeY - eyeR * 0.35, Math.max(0.7, 0.85 * scale), 0, Math.PI * 2);
      ctx.fill();
    }

    // Determined eyebrows during slap!
    if (isSlapping && !isHurt) {
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = Math.max(1.3, 1.8 * scale);
      ctx.beginPath();
      ctx.moveTo(ex - 2.8 * scale, eyeY - 3.6 * scale + (side === faceDir ? 1.2 * scale : -0.6 * scale));
      ctx.lineTo(ex + 2.8 * scale, eyeY - 3.6 * scale + (side === faceDir ? -0.6 * scale : 1.2 * scale));
      ctx.stroke();
    }
  }

  // Expressive mouth reaction
  const mouthY = eyeY + sh * 0.095;
  ctx.strokeStyle = '#0F172A';
  ctx.fillStyle = '#0F172A';
  ctx.lineWidth = Math.max(1.3, 1.6 * scale);
  ctx.lineCap = 'round';
  if (isFallingFast || isHurt) {
    ctx.beginPath();
    ctx.ellipse(cx, mouthY, 2.3 * scale, 2.9 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (isSlapping) {
    ctx.beginPath();
    ctx.arc(cx, mouthY - 0.5 * scale, 2.6 * scale, 0, Math.PI);
    ctx.fillStyle = '#FF5C75';
    ctx.fill();
    ctx.stroke();
  } else if (player.domeShieldCharges > 0 || Math.abs(player.vx) > 150) {
    ctx.beginPath();
    ctx.arc(cx, mouthY - 0.8 * scale, 2.5 * scale, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSwatterMotionTrail(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  scale: number,
  hasTurbo: boolean,
  hasCurved: boolean
): void {
  if (player.slapTimer <= 0) return;
  const dir = player.facingRight ? 1 : -1;
  const colorRgb = hasTurbo ? '255, 77, 154' : hasCurved ? '255, 214, 0' : '0, 229, 255';
  const progress = Math.max(0, Math.min(1, 1 - player.slapTimer / 0.24));
  const originX = sx + sw * (dir > 0 ? 0.65 : 0.35);
  const originY = sy + sh * 0.45;
  const reach = (56 + (hasCurved ? 22 : 0) + (hasTurbo ? 16 : 0)) * scale;

  ctx.save();
  for (let i = 0; i < 4; i++) {
    const spread = (i - 1.5) * 0.24;
    const tipX = originX + dir * Math.cos(spread) * reach * (0.72 + progress * 0.34);
    const tipY = originY + Math.sin(spread) * reach * 0.56;
    const alpha = (0.55 - i * 0.08) * (1 - progress * 0.5);
    ctx.fillStyle = `rgba(${colorRgb}, ${Math.max(0.1, alpha).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(tipX, tipY, Math.max(2, (3.8 - i * 0.5) * scale), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Adds animated wings, tracking eyes, boss crowns, and happy flat-earther halos
 * to give every enemy and converted NPC playful character.
 */
export function drawEnemyPersonalityOverlay(
  ctx: CanvasRenderingContext2D,
  enemy: EnemyEntity,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  scale: number,
  elapsedSeconds: number,
  playerScreenX: number
): void {
  const cx = sx + sw * 0.5;
  const cy = sy + sh * 0.5;
  ctx.save();

  if (enemy.convertedToFlatEarther) {
    // Joyful golden halo + floating tiny sparkle
    const floatY = sy - 7 * scale + Math.sin(elapsedSeconds * 3.8 + enemy.x) * 2.5 * scale;
    ctx.strokeStyle = 'rgba(255, 224, 102, 0.9)';
    ctx.lineWidth = Math.max(1.5, 2.2 * scale);
    ctx.beginPath();
    ctx.ellipse(cx, floatY, sw * 0.26, 3.2 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Happy heart/sparkle dot on the side
    const hx = cx + sw * 0.36;
    const hy = sy + sh * 0.14 + Math.cos(elapsedSeconds * 4.5 + enemy.x) * 2.8 * scale;
    ctx.fillStyle = '#39E75F';
    ctx.beginPath();
    ctx.arc(hx, hy, 2.8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Fluttering translucent wings for globe-fly / drone enemies
  const isWinged =
    enemy.kind === EnemyKind.DRONE_GLOBER ||
    enemy.kind === EnemyKind.PATROL_GLOBER ||
    enemy.kind === EnemyKind.SHOCK_GLOBER ||
    enemy.kind === EnemyKind.CURVED_GLOBER;
  if (isWinged) {
    const flap = Math.sin(elapsedSeconds * 24 + enemy.x * 0.1) * 0.45;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + side * sw * 0.38, sy + sh * 0.3);
      ctx.rotate(side * (-0.35 + flap));
      ctx.fillStyle = 'rgba(224, 242, 254, 0.48)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
      ctx.lineWidth = Math.max(1, 1.2 * scale);
      ctx.beginPath();
      ctx.ellipse(side * 8 * scale, 0, 9 * scale, 4.8 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Boss glowing crown emblem for extra presence
  if (isEnemyBoss(enemy.kind)) {
    const crownY = sy - 6 * scale + Math.sin(elapsedSeconds * 4.5) * 1.8 * scale;
    const cw = Math.min(28 * scale, sw * 0.46);
    ctx.fillStyle = '#FFD600';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = Math.max(1.2, 1.6 * scale);
    ctx.beginPath();
    ctx.moveTo(cx - cw * 0.5, crownY + 8 * scale);
    ctx.lineTo(cx - cw * 0.5, crownY);
    ctx.lineTo(cx - cw * 0.2, crownY + 4 * scale);
    ctx.lineTo(cx, crownY - 4 * scale);
    ctx.lineTo(cx + cw * 0.2, crownY + 4 * scale);
    ctx.lineTo(cx + cw * 0.5, crownY);
    ctx.lineTo(cx + cw * 0.5, crownY + 8 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Expressive eyes that glance toward Dominik
  const lookDir = playerScreenX >= cx ? 1 : -1;
  const eyeY = sy + sh * 0.36;
  const eyeGap = Math.max(4 * scale, sw * 0.17);
  const eyeR = Math.max(2.4 * scale, (isEnemyBoss(enemy.kind) ? 4.2 : 2.9) * scale);
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeGap;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isEnemyBoss(enemy.kind) ? '#FF2E55' : '#0F172A';
    ctx.beginPath();
    ctx.arc(ex + lookDir * eyeR * 0.32, eyeY, eyeR * 0.52, 0, Math.PI * 2);
    ctx.fill();
    // Cheeky angry brow
    ctx.strokeStyle = '#0B1320';
    ctx.lineWidth = Math.max(1.2, 1.7 * scale);
    ctx.beginPath();
    ctx.moveTo(ex - eyeR, eyeY - eyeR * 1.15 - side * 1.1 * scale);
    ctx.lineTo(ex + eyeR, eyeY - eyeR * 0.72 + side * 1.1 * scale);
    ctx.stroke();
  }

  ctx.restore();
}
