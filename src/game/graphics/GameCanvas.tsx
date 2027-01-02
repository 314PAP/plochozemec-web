import React, { useEffect, useRef, useState } from 'react';
import { GameLocale } from '../../i18n/locale';
import {
  DominikSkin,
  GameplayMessagesMode,
  GameSnapshot,
  SpecialAbilityType,
} from '../../types/game';
import { drawAmbientStoryElements, getStorySignWorldXs } from './ambientStoryDrawer';
import { drawDominik } from './DominikRenderer';
import {
  drawCheckpointFlag,
  drawHazards,
  drawParallaxBackground,
  drawPlatforms,
  drawPortal,
  drawSignposts,
  drawVignetteOverlay,
  drawWeatherOverlay,
} from './GameBackdropRenderer';
import { drawBiomeLandmarkProps } from './biomeLandmarkProps';
import { drawCoinMagnetLines } from './biomeDecorDrawers';
import { drawBossArenaGate } from './paintedWorldRenderer';
import { drawCollectibles, drawEnemies, drawProjectiles } from './GameEntityDrawers';
import { drawFloatingBubbles, drawGravityShockFlatEarthOverlay, drawOffscreenObjectiveIndicators, drawParticles } from './GameOverlayDrawers';

export interface GameCanvasProps {
  snapshot: GameSnapshot;
  selectedSkin?: DominikSkin;
  messagesMode?: GameplayMessagesMode;
  touchControlsBottomClearancePx?: number;
  onViewportLogicalWidth?: (logicalWidth: number) => void;
}

function computeViewportTransform(w: number, h: number, worldHeight: number) {
  const minScale = h <= 260 ? 0.3 : 0.35;
  const baseScale = Math.max(minScale, Math.min(h / worldHeight, w / 620));
  const isShortLandscape = w > h && h <= 460;
  // Slight zoom-out on short phone landscape gives wider sightlines + headroom above ground for thin HUD
  const scale = isShortLandscape ? baseScale * (h <= 260 ? 0.9 : 0.94) : baseScale;
  const unusedPx = Math.max(0, h - worldHeight * scale);
  const verticalOffsetPx = isShortLandscape ? (h <= 260 ? unusedPx * 0.65 : unusedPx) : unusedPx * 0.5;
  return { scale, verticalOffsetPx };
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  snapshot,
  selectedSkin = DominikSkin.CLASSIC,
  messagesMode = 'menu',
  touchControlsBottomClearancePx = 0,
  onViewportLogicalWidth,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef<{ w: number; h: number }>({ w: 860, h: 480 });
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(160, Math.round(rect.height));
      sizeRef.current = { w, h };
      const dpr = Math.min(3, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const { scale } = computeViewportTransform(w, h, snapshot.worldHeight);
      onViewportLogicalWidth?.(Math.max(620, w / scale));
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    return () => ro.disconnect();
  }, [snapshot.worldHeight, onViewportLogicalWidth]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w: logicalW, h: logicalH } = sizeRef.current;
    const dpr = canvas.width / Math.max(1, logicalW);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, logicalW, logicalH);

    const { scale, verticalOffsetPx } = computeViewportTransform(logicalW, logicalH, snapshot.worldHeight);
    const camX = snapshot.cameraX + snapshot.shakeOffsetX;
    const shakeY = snapshot.shakeOffsetY * scale;

    const bossActive = Boolean(snapshot.scoreBossEncounterActive || snapshot.isBonusBoss);
    drawParallaxBackground(ctx, logicalW, logicalH, snapshot.worldTheme, camX, snapshot.elapsedSeconds, reducedMotion, bossActive);
    drawWeatherOverlay(ctx, logicalW, logicalH, snapshot.weather, snapshot.elapsedSeconds);

    ctx.save();
    ctx.translate(0, shakeY + verticalOffsetPx);
    const storySignXs = getStorySignWorldXs(snapshot);
    drawSignposts(ctx, logicalW, snapshot, camX, scale, storySignXs, reducedMotion);
    drawPlatforms(ctx, logicalW, snapshot, camX, scale, reducedMotion);
    drawBiomeLandmarkProps(ctx, logicalW, snapshot, camX, scale);
    drawCheckpointFlag(ctx, logicalW, snapshot, camX, scale, reducedMotion);
    drawBossArenaGate(ctx, logicalW, snapshot, camX, scale);
    const bottomClearance =
      touchControlsBottomClearancePx > 0
        ? touchControlsBottomClearancePx
        : logicalH <= 260
        ? 40
        : logicalH <= 460
        ? 88
        : 16;
    drawAmbientStoryElements(
      ctx,
      logicalW,
      logicalH,
      bottomClearance,
      snapshot,
      camX,
      scale,
      verticalOffsetPx,
      GameLocale.isEnglish,
      reducedMotion
    );
    drawHazards(ctx, logicalW, snapshot, camX, scale, reducedMotion);
    drawPortal(ctx, snapshot, camX, scale);
    drawCoinMagnetLines(ctx, logicalW, snapshot, camX, scale);
    drawCollectibles(ctx, logicalW, snapshot, camX, scale, reducedMotion);
    drawEnemies(ctx, logicalW, snapshot, camX, scale, reducedMotion);
    drawDominik(
      ctx,
      snapshot.player,
      camX,
      scale,
      snapshot.elapsedSeconds,
      selectedSkin,
      snapshot.activeAbilities,
      snapshot.platforms
    );
    drawProjectiles(ctx, logicalW, snapshot, camX, scale);
    drawParticles(ctx, snapshot, camX, scale);
    drawFloatingBubbles(ctx, logicalW, snapshot, camX, scale, messagesMode);
    ctx.restore();

    drawOffscreenObjectiveIndicators(ctx, logicalW, logicalH, snapshot, camX, scale, verticalOffsetPx);
    drawVignetteOverlay(ctx, logicalW, logicalH);

    const shockAbility = snapshot.activeAbilities.find(
      (a) => a.type === SpecialAbilityType.GRAVITY_SHOCK
    );
    if (shockAbility && shockAbility.remainingSeconds > 0) {
      const intensity = Math.min(1, shockAbility.remainingSeconds / 1.5);
      drawGravityShockFlatEarthOverlay(ctx, logicalW, logicalH, snapshot.elapsedSeconds, intensity);
    }
  }, [snapshot, selectedSkin, messagesMode, reducedMotion, touchControlsBottomClearancePx]);

  const shockAbility = snapshot.activeAbilities.find(
    (a) => a.type === SpecialAbilityType.GRAVITY_SHOCK
  );
  const shockActive = Boolean(shockAbility && shockAbility.remainingSeconds > 0);

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden bg-[#080E17]">
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={
          shockActive
            ? {
                filter: 'saturate(1.22) contrast(1.06)',
              }
            : undefined
        }
      />
    </div>
  );
};
