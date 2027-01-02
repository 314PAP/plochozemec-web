import { CollectibleKind, EnemyKind, GameSnapshot, isEnemyBoss, ProjectileKind, SpecialAbilityType } from "../../types/game";
import { getCollectibleSprite, getEnemySprite, getSavedFlatEartherSprite } from "./PixelArtSprites";
import { drawEnemyPersonalityOverlay } from "./characterExpressiveness";
import { calmPulse, findGroundBelowRect } from "./visualPolishHelpers";

export function drawCollectibles(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  snapshot: GameSnapshot,
  camX: number,
  scale: number,
  reducedMotion = false
): void {
  for (const item of snapshot.collectibles) {
    if (item.collected) continue;
    const bob = reducedMotion ? 0 : Math.sin(snapshot.elapsedSeconds * 4.0 + item.x * 0.05) * 3.5;
    const sx = Math.round((item.x - camX) * scale);
    const sy = Math.round((item.y + bob) * scale);
    const sizePx = Math.max(1, Math.round(28 * scale));
    if (sx + sizePx < 0 || sx > viewWidth) continue;

    let haloRgb = '255, 214, 0';
    let haloAlpha = 0.27;
    switch (item.kind) {
      case CollectibleKind.FLAT_TEA:
        haloRgb = '57, 231, 95';
        haloAlpha = 0.4;
        break;
      case CollectibleKind.ANTIGLOBE_SPRAY:
      case CollectibleKind.SHIELD_UMBRELLA:
        haloRgb = '0, 229, 255';
        haloAlpha = 0.4;
        break;
      case CollectibleKind.TURBO_SWATTER:
        haloRgb = '255, 42, 133';
        haloAlpha = 0.4;
        break;
      case CollectibleKind.MAGNET_DISK:
        haloRgb = '157, 78, 221';
        haloAlpha = 0.4;
        break;
      case CollectibleKind.TRUTH_TROPHY:
        haloRgb = '255, 214, 0';
        haloAlpha = 0.47;
        break;
      default:
        break;
    }

    const cx = sx + sizePx * 0.5;
    const cy = sy + sizePx * 0.5;
    // Grounded contact shadow on the nearest platform below so pickups feel anchored in space
    const ground = findGroundBelowRect(snapshot.platforms, item.x + 14, item.y + 28, 120);
    if (ground) {
      const dropRatio = Math.max(0.28, 1 - ground.drop / 120);
      ctx.fillStyle = `rgba(3, 7, 18, ${(0.36 * dropRatio).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx, ground.y * scale, sizePx * 0.34 * dropRatio, Math.max(1.5, 3.2 * scale * dropRatio), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const pulse = reducedMotion ? 0 : Math.sin(snapshot.elapsedSeconds * 4.5 + item.x * 0.1) * 2.4;
    const glowR = Math.max(4, sizePx * 0.78 + pulse);

    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR);
    grad.addColorStop(0, `rgba(${haloRgb}, ${haloAlpha})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(getCollectibleSprite(item.kind), sx, sy, sizePx, sizePx);
    ctx.restore();

    const sparkleAngle = snapshot.elapsedSeconds * 3.1 + item.x * 0.04;
    const glintX = cx + Math.cos(sparkleAngle) * (sizePx * 0.54);
    const glintY = cy + Math.sin(sparkleAngle) * (sizePx * 0.42);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.93)';
    ctx.fillRect(glintX - 1.8, glintY - 1.8, 3.6, 3.6);

    const glint2X = cx + Math.cos(sparkleAngle + 3.14) * (sizePx * 0.46);
    const glint2Y = cy + Math.sin(sparkleAngle + 3.14) * (sizePx * 0.36);
    ctx.fillStyle = `rgba(${haloRgb}, 0.85)`;
    ctx.fillRect(glint2X - 1.4, glint2Y - 1.4, 2.8, 2.8);
  }
}

export function drawEnemies(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  snapshot: GameSnapshot,
  camX: number,
  scale: number,
  reducedMotion = false
): void {
  const shockActive = snapshot.activeAbilities.some(
    (a) => a.type === SpecialAbilityType.GRAVITY_SHOCK
  );
  const sprayFrozen = snapshot.activeAbilities.some(
    (a) => a.type === SpecialAbilityType.ANTIGLOBE_SPRAY
  );

  for (const enemy of snapshot.enemies) {
    const isHovering =
      !enemy.convertedToFlatEarther &&
      (enemy.kind === EnemyKind.DRONE_GLOBER ||
        enemy.kind === EnemyKind.BOSS_CAPTAIN_NASA ||
        enemy.kind === EnemyKind.BOSS_GREAT_GLOBE ||
        enemy.kind === EnemyKind.BOSS_FIRMAMENT_EMPEROR);
    const hoverOffset = isHovering && !reducedMotion
      ? Math.sin(snapshot.elapsedSeconds * 4.4 + enemy.x * 0.04) * 2.5
      : 0;
    const sx = Math.round((enemy.x - camX) * scale);
    const sy = Math.round((enemy.y + hoverOffset) * scale);
    const baseSy = Math.round(enemy.y * scale);
    const sw = Math.max(1, Math.round(enemy.width * scale));
    const sh = Math.max(1, Math.round(enemy.height * scale));
    if (sx + sw < -24 || sx > viewWidth + 24) continue;

    const cx = sx + sw * 0.5;
    const cy = sy + sh * 0.5;

    const ground = findGroundBelowRect(
      snapshot.platforms,
      enemy.x + enemy.width * 0.5,
      enemy.y + enemy.height,
      160
    );
    const shadowY = ground ? ground.y * scale : baseSy + sh;
    const shadowFactor = ground ? Math.max(0.28, 1 - ground.drop / 160) : (isHovering ? 0.65 : 1);
    ctx.fillStyle = `rgba(3, 7, 18, ${(0.34 * shadowFactor).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(cx, shadowY, sw * 0.38 * shadowFactor, Math.max(2, 3.6 * scale * shadowFactor), 0, 0, Math.PI * 2);
    ctx.fill();

    if (enemy.convertedToFlatEarther) {
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, sw * 0.75);
      glow.addColorStop(0, 'rgba(57, 231, 95, 0.2)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, sw * 0.75, 0, Math.PI * 2);
      ctx.fill();
    } else if (sprayFrozen) {
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.48)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy, sw * 0.72, 0, Math.PI * 2);
      ctx.stroke();
    } else if (shockActive) {
      ctx.strokeStyle = 'rgba(157, 78, 221, 0.4)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, sw * 0.65, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (!enemy.convertedToFlatEarther && enemy.shieldActive) {
      const shGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, sw * 0.85);
      shGlow.addColorStop(0, 'rgba(76, 201, 240, 0.16)');
      shGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = shGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, sw * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(76, 201, 240, 0.74)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, sw * 0.74, 0, Math.PI * 2);
      ctx.stroke();
      if (enemy.shieldCharges >= 2) {
        ctx.strokeStyle = 'rgba(255, 42, 133, 0.8)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, cy, sw * 0.88, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    if (!enemy.convertedToFlatEarther && (enemy.isTelegraphingCharge || enemy.isCharging)) {
      const pulse = calmPulse(snapshot.elapsedSeconds, 5.2, 2, 7, reducedMotion);
      const rgb = enemy.isCharging ? '255, 61, 87' : '255, 214, 0';
      const cGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, sw * 0.95 + pulse);
      cGlow.addColorStop(0, `rgba(${rgb}, 0.24)`);
      cGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, sw * 0.95 + pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(${rgb}, 0.85)`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, sw * 0.78 + pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (!enemy.convertedToFlatEarther && isEnemyBoss(enemy.kind)) {
      let rgb = '255, 109, 0';
      if (enemy.kind === EnemyKind.BOSS_CAPTAIN_NASA) rgb = '0, 229, 255';
      else if (enemy.kind === EnemyKind.BOSS_STUDIO_DIRECTOR) rgb = '255, 214, 0';
      else if (enemy.kind === EnemyKind.BOSS_ICE_GUARDIAN) rgb = '168, 230, 255';
      else if (enemy.kind === EnemyKind.BOSS_GREAT_GLOBE) rgb = '57, 231, 95';
      else if (enemy.kind === EnemyKind.BOSS_CARTOGRAPHER) rgb = '255, 159, 28';
      else if (enemy.kind === EnemyKind.BOSS_FIRMAMENT_EMPEROR) rgb = '255, 42, 133';

      const pulse = calmPulse(snapshot.elapsedSeconds, 4.2, 1.5, 5.5, reducedMotion);
      const bGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, sw * 0.88 + pulse);
      bGlow.addColorStop(0, `rgba(${rgb}, 0.16)`);
      bGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, sw * 0.88 + pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(${rgb}, 0.67)`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, sw * 0.74 + pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Soft boss ground reflection light
      ctx.fillStyle = `rgba(${rgb}, 0.22)`;
      ctx.beginPath();
      ctx.ellipse(cx, shadowY + 1.5 * scale, sw * 0.76, 6.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Rotating outer boss energy arcs for extra finale punch
      const rot = reducedMotion ? 0 : snapshot.elapsedSeconds * 1.45;
      ctx.strokeStyle = `rgba(${rgb}, 0.52)`;
      ctx.lineWidth = 2.8 * scale;
      for (let arc = 0; arc < 3; arc++) {
        const a0 = rot + arc * ((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.arc(cx, cy, sw * 0.92 + pulse, a0, a0 + 0.95);
        ctx.stroke();
      }
    }

    if (!enemy.convertedToFlatEarther && (enemy.stunnedTimer > 0 || enemy.vulnerableTimer > 0)) {
      ctx.strokeStyle = 'rgba(57, 231, 95, 0.67)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, sw * 0.74, 0, Math.PI * 2);
      ctx.stroke();
    }

    const sprite = enemy.convertedToFlatEarther
      ? getSavedFlatEartherSprite()
      : getEnemySprite(enemy.kind);
    const breathPhase = Math.sin(snapshot.elapsedSeconds * (enemy.convertedToFlatEarther ? 3.2 : 5.5) + enemy.x * 0.08);
    const squashY = 1 + breathPhase * 0.045;
    const squashX = 1 - breathPhase * 0.035;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = enemy.hurtFlashTimer > 0 ? 0.58 : 1.0;
    ctx.translate(cx, sy + sh);
    ctx.scale(squashX, squashY);
    ctx.translate(-cx, -(sy + sh));
    if (!enemy.facingRight && !enemy.convertedToFlatEarther) {
      ctx.translate(cx, 0);
      ctx.scale(-1, 1);
      ctx.translate(-cx, 0);
    }
    ctx.drawImage(sprite, sx, sy, sw, sh);
    ctx.restore();

    const playerScreenX = (snapshot.player.x + snapshot.player.width * 0.5 - camX) * scale;
    drawEnemyPersonalityOverlay(ctx, enemy, sx, sy, sw, sh, scale, snapshot.elapsedSeconds, playerScreenX);

    if (!enemy.convertedToFlatEarther && enemy.maxHp > 1 && enemy.hp < enemy.maxHp) {
      const barW = Math.max(32, sw * 0.95);
      const barH = 4.5 * scale;
      const barX = cx - barW * 0.5;
      const barY = sy - 8 * scale;
      const ratio = Math.max(0, Math.min(1, enemy.hp / enemy.maxHp));
      ctx.fillStyle = 'rgba(8, 14, 23, 0.87)';
      ctx.beginPath();
      ctx.roundRect(barX - 1.5, barY - 1.5, barW + 3, barH + 3, 3.5);
      ctx.fill();

      const hpGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      hpGrad.addColorStop(0, '#FF2E55');
      hpGrad.addColorStop(1, '#FF9F1C');
      ctx.fillStyle = hpGrad;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW * ratio, barH, 2.5);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.53)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(barX - 1.5, barY - 1.5, barW + 3, barH + 3, 3.5);
      ctx.stroke();
    }
  }
}

export function drawProjectiles(
  ctx: CanvasRenderingContext2D,
  viewWidth: number,
  snapshot: GameSnapshot,
  camX: number,
  scale: number
): void {
  for (const proj of snapshot.projectiles) {
    const sx = (proj.x - camX) * scale;
    const sy = proj.y * scale;
    const r = proj.radius * scale;
    if (sx + r < -24 || sx - r > viewWidth + 24) continue;

    let rgb = '0, 136, 255';
    let hex = '#0088FF';
    if (proj.reflectedByPlayer) {
      rgb = '255, 214, 0';
      hex = '#FFD600';
    } else if (proj.kind === ProjectileKind.MINI_SATELLITE) {
      rgb = '167, 190, 211';
      hex = '#A7BED3';
    } else if (proj.kind === ProjectileKind.ICE_WAVE) {
      rgb = '168, 230, 255';
      hex = '#A8E6FF';
    } else if (proj.kind === ProjectileKind.MERIDIAN_ORB) {
      rgb = '255, 42, 133';
      hex = '#FF2A85';
    }

    const tailX = sx - proj.vx * 0.045 * scale;
    const tailY = sy - proj.vy * 0.045 * scale;
    const trailGrad = ctx.createLinearGradient(sx, sy, tailX, tailY);
    trailGrad.addColorStop(0, `rgba(${rgb}, 0.65)`);
    trailGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.strokeStyle = trailGrad;
    ctx.lineWidth = Math.max(3, r * 1.15);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();

    const pGlow = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 1.9);
    pGlow.addColorStop(0, `rgba(${rgb}, 0.38)`);
    pGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = pGlow;
    ctx.beginPath();
    ctx.arc(sx, sy, r * 1.9, 0, Math.PI * 2);
    ctx.fill();

    if (proj.kind === ProjectileKind.MINI_SATELLITE) {
      ctx.fillStyle = '#00E5FF';
      ctx.fillRect(sx - r * 1.4, sy - r * 0.35, r * 2.8, r * 0.7);
      ctx.fillStyle = hex;
      ctx.fillRect(sx - r * 0.65, sy - r * 0.75, r * 1.3, r * 1.5);
      ctx.strokeStyle = '#F4F8FF';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx - r * 0.65, sy - r * 0.75, r * 1.3, r * 1.5);
    } else if (proj.kind === ProjectileKind.MERIDIAN_ORB) {
      ctx.fillStyle = hex;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F4F8FF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - r, sy);
      ctx.lineTo(sx + r, sy);
      ctx.moveTo(sx, sy - r);
      ctx.lineTo(sx, sy + r);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.stroke();
    } else if (proj.kind === ProjectileKind.ICE_WAVE) {
      ctx.fillStyle = hex;
      ctx.beginPath();
      ctx.moveTo(sx - r, sy + r * 0.7);
      ctx.lineTo(sx, sy - r);
      ctx.lineTo(sx + r, sy + r * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#F4F8FF';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.fillStyle = hex;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#39E75F';
      ctx.beginPath();
      ctx.arc(sx - r * 0.2, sy - r * 0.15, r * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F4F8FF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Crisp specular core glint for instant readability against busy backgrounds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(sx - r * 0.25, sy - r * 0.25, Math.max(1.5, r * 0.28), 0, Math.PI * 2);
    ctx.fill();
  }
}