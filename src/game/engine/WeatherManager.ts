import { Particle, ParticleShape, WeatherState, WeatherType } from '../../types/game';
import { MAX_ACTIVE_PARTICLES } from './ParticleEmitter';

export class WeatherManager {
  currentWeather: WeatherType = WeatherType.CLEAR;
  intensity = 0;
  lightningFlash = false;
  private weatherTimer = 0;
  private flashTimer = 0;
  private changeInterval = 30;

  forceWeather(type: WeatherType, targetIntensity = 1): void {
    this.currentWeather = type;
    this.intensity = targetIntensity;
    this.weatherTimer = 0;
    this.lightningFlash = false;
  }

  update(dt: number, cameraX: number, _worldWidth: number, particles: Particle[]): void {
    this.weatherTimer += dt;

    if (this.lightningFlash) {
      this.flashTimer -= dt;
      if (this.flashTimer <= 0) {
        this.lightningFlash = false;
      }
    }

    if (this.weatherTimer >= this.changeInterval) {
      this.weatherTimer = 0;
      this.changeInterval = 25 + Math.random() * 20;
      switch (this.currentWeather) {
        case WeatherType.CLEAR:
          this.currentWeather = WeatherType.RAIN;
          break;
        case WeatherType.RAIN:
          this.currentWeather = WeatherType.FOG;
          break;
        case WeatherType.FOG:
          this.currentWeather = WeatherType.THUNDERSTORM;
          break;
        case WeatherType.THUNDERSTORM:
          this.currentWeather = WeatherType.CLEAR;
          break;
      }
    }

    const targetIntensity = this.currentWeather === WeatherType.CLEAR ? 0 : 0.85;
    this.intensity += (targetIntensity - this.intensity) * (dt * 1.5);

    if (this.currentWeather === WeatherType.THUNDERSTORM && this.intensity > 0.4) {
      if (Math.random() < dt * 0.3 && !this.lightningFlash) {
        this.lightningFlash = true;
        this.flashTimer = 0.12;
        for (let i = 0; i < 5; i++) {
          particles.push({
            x: cameraX + Math.random() * 850,
            y: Math.random() * 180,
            vx: (Math.random() - 0.5) * 120,
            vy: 220 + Math.random() * 180,
            colorArgb: 0xff00e5ff,
            size: 5.5,
            life: 0.22,
            maxLife: 0.22,
            shape: ParticleShape.PIXEL_SPARK,
            gravityFactor: 0,
            drag: 0,
            expandRate: 0,
          });
        }
      }
    }

    if (this.intensity > 0.08 && particles.length < MAX_ACTIVE_PARTICLES) {
      if (this.currentWeather === WeatherType.RAIN || this.currentWeather === WeatherType.THUNDERSTORM) {
        const count = this.currentWeather === WeatherType.THUNDERSTORM ? 4 : 2;
        for (let i = 0; i < count; i++) {
          if (Math.random() < dt * 50 * this.intensity) {
            particles.push({
              x: cameraX + Math.random() * 920 - 40,
              y: -25,
              vx: -130,
              vy: 580 + Math.random() * 160,
              colorArgb: 0xaa4cc9f0,
              size: this.currentWeather === WeatherType.THUNDERSTORM ? 5 : 3.5,
              life: 0.85,
              maxLife: 0.85,
              shape: ParticleShape.PIXEL_SQUARE,
              gravityFactor: 0.5,
              drag: 0,
              expandRate: 0,
            });
          }
        }
      } else if (this.currentWeather === WeatherType.FOG) {
        if (Math.random() < dt * 7 * this.intensity) {
          particles.push({
            x: cameraX + Math.random() * 920,
            y: 40 + Math.random() * 320,
            vx: -20 - Math.random() * 15,
            vy: (Math.random() - 0.5) * 8,
            colorArgb: 0x33f4f8ff,
            size: 18 + Math.random() * 12,
            life: 2.8,
            maxLife: 2.8,
            shape: ParticleShape.PIXEL_SQUARE,
            gravityFactor: -0.04,
            drag: 0,
            expandRate: 0,
          });
        }
      }
    }
  }

  snapshot(): WeatherState {
    return {
      type: this.currentWeather,
      intensity: this.intensity,
      remainingSeconds: Math.max(0, this.changeInterval - this.weatherTimer),
      lightningFlash: this.lightningFlash,
    };
  }
}
