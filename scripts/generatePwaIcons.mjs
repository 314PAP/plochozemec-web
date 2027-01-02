import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

// Pure Node PNG encoder (CRC32 + deflate) — zero external dependencies.
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  CRC_TABLE[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const body = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter None
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([signature, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

function hex(str) {
  const v = parseInt(str.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

function blend(buf, w, h, x, y, rgb, a) {
  if (x < 0 || y < 0 || x >= w || y >= h || a <= 0) return;
  const idx = (y * w + x) * 4;
  const inv = 1 - a;
  buf[idx] = Math.round(buf[idx] * inv + rgb[0] * a);
  buf[idx + 1] = Math.round(buf[idx + 1] * inv + rgb[1] * a);
  buf[idx + 2] = Math.round(buf[idx + 2] * inv + rgb[2] * a);
  buf[idx + 3] = 255;
}

function fillRect(buf, w, h, x0, y0, rw, rh, rgb, a = 1) {
  const minX = Math.max(0, Math.floor(x0));
  const maxX = Math.min(w, Math.ceil(x0 + rw));
  const minY = Math.max(0, Math.floor(y0));
  const maxY = Math.min(h, Math.ceil(y0 + rh));
  for (let y = minY; y < maxY; y++) {
    for (let x = minX; x < maxX; x++) {
      blend(buf, w, h, x, y, rgb, a);
    }
  }
}

function fillCircle(buf, w, h, cx, cy, r, rgb, a = 1) {
  const minX = Math.max(0, Math.floor(cx - r - 1));
  const maxX = Math.min(w, Math.ceil(cx + r + 1));
  const minY = Math.max(0, Math.floor(cy - r - 1));
  const maxY = Math.min(h, Math.ceil(cy + r + 1));
  for (let y = minY; y < maxY; y++) {
    for (let x = minX; x < maxX; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const cov = clamp01(r + 0.5 - d);
      if (cov > 0) blend(buf, w, h, x, y, rgb, a * cov);
    }
  }
}

function renderIcon(size, maskable) {
  const buf = Buffer.alloc(size * size * 4);
  const bgTop = hex('#060C16');
  const bgBot = hex('#0E2136');
  const cyan = hex('#00E5FF');
  const ice = hex('#B8EEFF');
  const ocean = hex('#0E7490');
  const grass = hex('#39E75F');
  const soil = hex('#7C4A22');
  const sun = hex('#FFD600');
  const cap = hex('#00E5FF');
  const capDark = hex('#0284C7');
  const skin = hex('#FCD5B5');
  const shirt = hex('#FF3D57');
  const pants = hex('#2563EB');
  const shoe = hex('#F4F8FF');
  const eye = hex('#0F172A');
  const white = hex('#F8FAFC');

  // Full-bleed vertical gradient sky
  for (let y = 0; y < size; y++) {
    const t = y / (size - 1);
    const r = Math.round(bgTop[0] + (bgBot[0] - bgTop[0]) * t);
    const g = Math.round(bgTop[1] + (bgBot[1] - bgTop[1]) * t);
    const b = Math.round(bgTop[2] + (bgBot[2] - bgTop[2]) * t);
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      buf[idx] = r; buf[idx + 1] = g; buf[idx + 2] = b; buf[idx + 3] = 255;
    }
  }

  // Maskable safe zone: scale art to 0.72 centered so all edges have ~14% margin
  const artScale = maskable ? 0.72 : 0.92;
  const ox = (size - size * artScale) * 0.5;
  const oy = (size - size * artScale) * 0.5;
  const S = size * artScale;
  const u = (v) => ox + v * S;
  const v = (val) => oy + val * S;

  // Deterministic twinkling stars inside dome region
  const stars = [
    [0.24, 0.22, 0.011], [0.76, 0.21, 0.010], [0.36, 0.14, 0.008],
    [0.64, 0.13, 0.009], [0.50, 0.10, 0.012], [0.18, 0.36, 0.008],
    [0.82, 0.35, 0.008], [0.30, 0.29, 0.007], [0.70, 0.30, 0.007],
  ];
  for (const [sx, sy, sr] of stars) {
    fillCircle(buf, size, size, u(sx), v(sy), sr * S, white, 0.82);
  }

  // Soft aura behind dome
  const domeCx = u(0.5);
  const domeCy = v(0.66);
  const domeRx = 0.43 * S;
  const domeRy = 0.48 * S;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5 - domeCx) / domeRx;
      const dy = (y + 0.5 - domeCy) / domeRy;
      const d = Math.hypot(dx, dy);
      if (dy <= 0.04 && d <= 1.18) {
        const innerGlow = d <= 1.0 ? 0.14 * (1 - d * 0.65) : 0;
        const ring = Math.exp(-Math.pow((d - 1.0) / 0.045, 2)) * 0.92;
        const outerGlow = d > 1.0 ? 0.24 * Math.exp(-(d - 1.0) * 14) : 0;
        const alpha = clamp01(innerGlow + ring + outerGlow);
        if (alpha > 0.01) blend(buf, size, size, x, y, cyan, alpha);
      }
    }
  }

  // Warm sun inside the dome
  fillCircle(buf, size, size, u(0.70), v(0.37), 0.085 * S, sun, 0.26);
  fillCircle(buf, size, size, u(0.70), v(0.37), 0.056 * S, sun, 1.0);

  // Flat-earth disc layers (ice wall rim, ocean band, green horizon, soil underside)
  fillRect(buf, size, size, u(0.06), v(0.65), 0.88 * S, 0.065 * S, ice, 1);
  fillRect(buf, size, size, u(0.11), v(0.61), 0.78 * S, 0.048 * S, ocean, 1);
  fillRect(buf, size, size, u(0.13), v(0.58), 0.74 * S, 0.052 * S, grass, 1);
  fillRect(buf, size, size, u(0.10), v(0.715), 0.80 * S, 0.055 * S, soil, 1);
  // Crisp cyan horizon highlight on top of ice wall
  fillRect(buf, size, size, u(0.06), v(0.65), 0.88 * S, 0.012 * S, white, 0.65);

  // Iconic pixel-inspired Dominik standing proudly at center
  const px = (gx, gy, gw, gh, rgb) => {
    fillRect(buf, size, size, u(0.5 + (gx - 6) * 0.032), v(0.33 + gy * 0.032), gw * 0.032 * S, gh * 0.032 * S, rgb, 1);
  };
  // Cap + visor
  px(2, 0, 8, 1.5, cap);
  px(1, 1.4, 10.5, 1.1, capDark);
  // Head
  px(2.5, 2.5, 7, 2.7, skin);
  // Eyes
  px(4.1, 3.3, 1.0, 1.1, eye);
  px(7.0, 3.3, 1.0, 1.1, eye);
  // Torso (Dominik red jersey)
  px(2.2, 5.2, 7.6, 3.0, shirt);
  // Arms
  px(0.9, 5.3, 1.4, 2.2, skin);
  px(9.7, 5.3, 1.4, 2.2, skin);
  // Pants & legs
  px(2.4, 8.2, 3.2, 1.8, pants);
  px(6.4, 8.2, 3.2, 1.8, pants);
  // Shoes
  px(2.0, 9.8, 3.8, 0.9, shoe);
  px(6.2, 9.8, 3.8, 0.9, shoe);

  return buf;
}

const outDir = path.resolve(process.cwd(), 'public');
fs.mkdirSync(outDir, { recursive: true });

const targets = [
  { name: 'pwa-192x192.png', size: 192, maskable: false },
  { name: 'pwa-512x512.png', size: 512, maskable: false },
  { name: 'pwa-maskable-512x512.png', size: 512, maskable: true },
  { name: 'apple-touch-icon.png', size: 180, maskable: false },
];

for (const t of targets) {
  const rgba = renderIcon(t.size, t.maskable);
  const png = encodePng(t.size, t.size, rgba);
  fs.writeFileSync(path.join(outDir, t.name), png);
  console.log(`Generated ${t.name} (${t.size}x${t.size}, maskable=${t.maskable}, ${png.length} bytes)`);
}
