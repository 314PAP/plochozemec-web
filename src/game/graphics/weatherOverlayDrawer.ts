import { WeatherState, WeatherType } from "../../types/game";

export function drawWeatherOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  weather: WeatherState,
  elapsedSeconds: number
): void {
  if (weather.intensity <= 0.05 && !weather.lightningFlash) return;

  const drawRain = (heavy: boolean) => {
    const count = heavy ? 32 : 18;
    const speed = heavy ? 540 : 380;
    const alpha = (heavy ? 0.53 : 0.4) * weather.intensity;
    ctx.save();
    ctx.strokeStyle = heavy
      ? `rgba(168, 230, 255, ${alpha.toFixed(3)})`
      : `rgba(76, 201, 240, ${alpha.toFixed(3)})`;
    ctx.lineWidth = heavy ? 2.2 : 1.6;
    for (let i = 0; i < count; i++) {
      const rx = ((i * 79 + elapsedSeconds * 145) % (width + 60)) - 30;
      const ry = ((i * 113 + elapsedSeconds * speed) % (height + 60)) - 30;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - (heavy ? 11 : 6), ry + (heavy ? 24 : 15));
      ctx.stroke();
    }
    ctx.restore();
  };

  if (weather.type === WeatherType.RAIN) {
    ctx.fillStyle = `rgba(6, 21, 36, ${(weather.intensity * 0.24).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    drawRain(false);
  } else if (weather.type === WeatherType.FOG) {
    ctx.fillStyle = `rgba(217, 243, 247, ${(weather.intensity * 0.16).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    for (let band = 0; band < 4; band++) {
      const y = height * (0.24 + band * 0.18) + Math.sin(elapsedSeconds * 0.8 + band) * 14;
      const fogGrad = ctx.createLinearGradient(0, y, 0, y + 48);
      fogGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      fogGrad.addColorStop(0.5, `rgba(224, 247, 250, ${(0.12 * weather.intensity).toFixed(3)})`);
      fogGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, y, width, 48);
    }
  } else if (weather.type === WeatherType.THUNDERSTORM) {
    ctx.fillStyle = `rgba(4, 6, 14, ${(weather.intensity * 0.36).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    drawRain(true);
    if (weather.lightningFlash) {
      ctx.fillStyle = 'rgba(0, 229, 255, 0.07)';
      ctx.fillRect(0, 0, width, height);
      const boltX = width * (0.25 + ((elapsedSeconds * 17) % 0.5));
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(boltX, 0);
      ctx.lineTo(boltX - 18, height * 0.22);
      ctx.lineTo(boltX + 12, height * 0.24);
      ctx.lineTo(boltX - 24, height * 0.52);
      ctx.strokeStyle = 'rgba(76, 201, 240, 0.35)';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(224, 247, 250, 0.55)';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    }
  }
}
