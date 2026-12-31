import { DominikSkin } from "../../types/game";

export function drawSkinVisualFlair(
  ctx: CanvasRenderingContext2D,
  skin: DominikSkin,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  scale: number,
  elapsedSeconds: number
): void {
  const cx = sx + sw * 0.5;
  const cy = sy + sh * 0.5;

  switch (skin) {
    case DominikSkin.CARPENTER_APPRENTICE: {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 159, 28, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, sw * 0.66, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case DominikSkin.CONSPIRACY_THEORIST: {
      const cycle = (elapsedSeconds * 1.6) % 1;
      const pingRadius = sw * (0.28 + cycle * 0.48);
      const pingAlpha = (1 - cycle) * 0.7;
      ctx.save();
      ctx.strokeStyle = `rgba(57, 231, 95, ${pingAlpha.toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, sy, pingRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#39E75F';
      ctx.beginPath();
      ctx.arc(cx, sy - 1 * scale, 2.6 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
    case DominikSkin.TURBO_SWATTER_PRO: {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 61, 87, 0.35)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, sw * 0.72 + Math.sin(elapsedSeconds * 10) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case DominikSkin.ICE_WALL_SCOUT:
    case DominikSkin.PENGUIN_INFILTRATOR: {
      ctx.save();
      ctx.fillStyle =
        skin === DominikSkin.ICE_WALL_SCOUT
          ? 'rgba(168, 230, 255, 0.8)'
          : 'rgba(76, 201, 240, 0.8)';
      for (let i = 0; i < 3; i++) {
        const a = elapsedSeconds * 2.4 + i * 2.094;
        const px = cx + Math.cos(a) * sw * 0.65;
        const py = cy + Math.sin(a) * sh * 0.46;
        ctx.fillRect(px - 1.5 * scale, py - 1.5 * scale, 3 * scale, 3 * scale);
      }
      ctx.restore();
      break;
    }
    case DominikSkin.DOME_GUARDIAN: {
      ctx.save();
      ctx.strokeStyle = 'rgba(157, 78, 221, 0.36)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, sw * 0.7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case DominikSkin.CYBER_CARTOGRAPHER: {
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 255, 159, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      const start = ((elapsedSeconds * 140) % 360) * (Math.PI / 180);
      ctx.beginPath();
      ctx.ellipse(cx, cy, sw * 0.72, sh * 0.62, 0, start, start + (110 * Math.PI) / 180);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case DominikSkin.ENLIGHTENED_FLAT_EARTHER: {
      const haloPulse = Math.sin(elapsedSeconds * 5) * 2.5;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 214, 0, 0.24)';
      ctx.beginPath();
      ctx.arc(cx, sy + sh * 0.45, sw * 0.74 + haloPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
    case DominikSkin.EMPEROR_OF_THE_DISK: {
      const pulse = Math.sin(elapsedSeconds * 6) * 2.8;
      const r = sw * 0.88 + pulse;
      ctx.save();
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, 'rgba(255, 42, 133, 0.32)');
      grad.addColorStop(0.55, 'rgba(255, 214, 0, 0.16)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFD600';
      for (let i = 0; i < 4; i++) {
        const a = elapsedSeconds * 3.1 + i * 1.57;
        const px = cx + Math.cos(a) * sw * 0.68;
        const py = cy + Math.sin(a) * sh * 0.52;
        ctx.fillRect(px - 1.5 * scale, py - 1.5 * scale, 3 * scale, 3 * scale);
      }
      ctx.restore();
      break;
    }
    case DominikSkin.CLASSIC:
      break;
  }
}