import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllWorldThemes, hexToRgb, paletteFor } from '../src/game/graphics/themePalettes';

test('Every WorldTheme has a unique, valid hex biome palette and thumbnail gradient', () => {
  const themes = getAllWorldThemes();
  assert.equal(themes.length, 22);

  const signatures = new Set<string>();
  const hexPattern = /^#[0-9A-Fa-f]{6}$/;

  for (const theme of themes) {
    const p = paletteFor(theme);
    const hexFields = [
      p.skyTop,
      p.skyMid,
      p.skyHorizon,
      p.mountainFar,
      p.mountainNear,
      p.domeAccent,
      p.ambientMote,
      p.horizonGlow,
      p.fogTint,
      p.platformTop,
      p.platformRim,
      p.platformBodyTop,
      p.platformBodyBot,
      ...p.thumbnailStops,
    ];
    for (const h of hexFields) {
      assert.match(h, hexPattern, `Invalid hex color ${h} in ${theme}`);
    }

    const sig = `${p.skyTop}:${p.skyHorizon}:${p.platformTop}:${p.domeAccent}`;
    assert.ok(!signatures.has(sig), `Duplicate palette signature for ${theme}`);
    signatures.add(sig);

    const [r1, g1, b1] = hexToRgb(p.skyTop);
    const [r2, g2, b2] = hexToRgb(p.platformRim);
    const skyLum = 0.2126 * r1 + 0.7152 * g1 + 0.0722 * b1;
    const rimLum = 0.2126 * r2 + 0.7152 * g2 + 0.0722 * b2;
    assert.ok(rimLum > skyLum + 100, `Insufficient sky-to-platform contrast in ${theme}`);
  }
});
