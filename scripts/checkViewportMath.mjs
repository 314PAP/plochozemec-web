// Automated mathematical overflow guard matching src/fluidScale.css exact clamp() formulas.
const clamp = (min, val, max) => Math.max(min, Math.min(max, val));

function tokens(w, h) {
  const vw = w / 100;
  const vh = h / 100;
  const safeTop = clamp(4, 1.05 * vh, 12);
  const safeBot = clamp(4, 1.05 * vh, 12);
  const pad = clamp(6, Math.min(1.8 * vw, 1.85 * vh), 18);
  const padSm = clamp(4, Math.min(1.25 * vw, 1.25 * vh), 12);
  const gap = clamp(4, Math.min(1.15 * vw, 1.15 * vh), 11);
  const gapSm = clamp(3, Math.min(0.85 * vw, 0.85 * vh), 8);
  const btnH = clamp(38, 8.2 * vh, 60);
  const btnLg = clamp(42, 9.0 * vh, 66);
  const btnSm = clamp(34, 6.8 * vh, 50);
  const rowH = clamp(32, 7.6 * vh, 60);
  const textXl = clamp(17.6, Math.min(3.8 * vw, 4.9 * vh), 44);
  const textLg = clamp(14.72, Math.min(2.45 * vw, 3.1 * vh), 25.28);
  const textMd = clamp(14.08, Math.min(2.15 * vw, 2.75 * vh), 21.12);
  const textBase = clamp(13.12, Math.min(1.85 * vw, 2.4 * vh), 17.92);
  const textSm = clamp(11.84, Math.min(1.6 * vw, 2.05 * vh), 16.0);
  const textXs = clamp(10.88, Math.min(1.35 * vw, 1.75 * vh), 14.08);

  const showDecor = h > 500;
  const showSub = h > 440 && !(w <= 480 && h <= 680);
  const showFact = h > 440;
  const wideTitle = w >= 660;
  const wideCtrl = w >= 520;

  return {
    safeTop, safeBot, pad, padSm, gap, gapSm,
    btnH, btnLg, btnSm, rowH,
    textXl, textLg, textMd, textBase, textSm, textXs,
    showDecor, showSub, showFact, wideTitle, wideCtrl,
    innerH: h - safeTop - safeBot,
  };
}

function measureScreens(w, h) {
  const t = tokens(w, h);
  const isCompactH = h <= 440;
  const ctrlItemH = 2 * clamp(3, 0.7 * (h / 100), 7) + (t.textSm + (isCompactH ? 0 : t.textXs)) * 1.25;
  const ctrlH = 2 * (isCompactH ? clamp(2, 0.5 * (h / 100), 5) : t.padSm) + (t.wideCtrl ? ctrlItemH : 2 * ctrlItemH + t.gapSm) + 2;
  const factLineH = t.textSm * 1.38 * 2 + 2 * clamp(5, 1 * (h / 100), 10) + 2;
  const titleHeaderH = t.textXl * 1.2 + (t.showSub ? t.textSm * 1.35 + 2 : 0);
  const titleSecondaryH = t.wideTitle ? t.btnH : 3 * t.btnH + 2 * t.gapSm;
  const titlePadV = isCompactH ? (h <= 380 ? 6 : clamp(6, 1.5 * (h / 100), 12)) : clamp(8, 2.1 * (h / 100), 24);
  const titleGapV = isCompactH ? (h <= 380 ? 5 : clamp(5, 1.2 * (h / 100), 9)) : clamp(6, 1.55 * (h / 100), 16);
  const titleItems = [t.btnSm, Math.max(titleHeaderH, t.showDecor && w >= 640 ? 46 : 0), t.btnLg, titleSecondaryH, ctrlH];
  if (t.showFact) titleItems.push(factLineH);
  const titleH = 2 * titlePadV + titleItems.reduce((a, b) => a + b, 0) + (titleItems.length - 1) * titleGapV + 3;

  const headerH = 2 * t.padSm + t.btnSm + 3;
  const fbCardH = Math.max(t.btnLg, 2 * t.padSm + t.textBase * 1.25 + t.textXs * 1.25 + 4);
  const settingsAudioTabH = 2 * t.pad + (w >= 640 ? (2 * t.padSm + t.btnSm + 14) : 2 * (2 * t.padSm + t.btnSm + 14) + t.gapSm) + t.gap + (t.textSm * 1.3 + 4) + (w >= 640 ? t.btnSm : 3 * t.btnSm + 2 * t.gapSm) + 3;
  const settingsH = headerH + t.btnH + settingsAudioTabH + fbCardH + 3 * t.gap;

  const lbH = headerH + t.btnH + (2 * t.pad + t.textXs * 1.3 + 5 * t.rowH + 5 * t.gapSm + 3) + t.btnSm + 3 * t.gap;
  const authH = 2 * t.pad + (t.textLg * 1.25 + (t.showSub ? t.textSm * 1.35 : 0)) + t.btnH + t.btnSm + t.btnLg + (t.textXs * 1.4) + 4 * t.gap + 2 * t.gapSm + 3;
  const pauseH = 2 * t.pad + t.btnSm + (2 * t.padSm + t.textSm * 1.3 + 14) + (t.btnLg + t.btnH + t.gapSm) + (t.showSub ? ctrlH : 0) + (t.showDecor ? factLineH : 0) + (3 + (t.showSub ? 1 : 0) + (t.showDecor ? 1 : 0)) * t.gap + 4;
  const endH = 2 * t.pad + t.textLg * 1.3 + (t.showSub ? t.textBase * 1.35 * 2 : 0) + (2 * t.padSm + t.textXs * 1.3 + t.textMd * 1.25) + (2 * t.padSm + t.textSm * 1.3 + (t.showSub ? t.textXs * 1.3 : 0)) + (t.btnLg + t.btnH + t.gapSm) + 4 * t.gap + 4;
  const mapMinRowH = 44;
  const mapRows = w >= 640 ? 2 : 4;
  const mapH = headerH + t.btnH + (mapRows * mapMinRowH + (mapRows - 1) * t.gapSm) + 2 * t.gap;

  return { t, screens: { titleH, settingsH, authH, lbH, pauseH, endH, mapH } };
}

const MATRIX = [
  ['DeX 1280×720', 1280, 720],
  ['DeX 1024×600', 1024, 600],
  ['DeX 800×480', 800, 480],
  ['Monitor 1920×1080', 1920, 1080],
  ['Monitor 1366×768', 1366, 768],
  ['Phone P 412×915', 412, 915],
  ['Phone P 360×640', 360, 640],
  ['Phone L 915×412', 915, 412],
  ['Phone L 915×360', 915, 360],
  ['Phone L 740×360', 740, 360],
  ['Phone L 640×360', 640, 360],
  ['Tablet 768×1024', 768, 1024],
  ['Tablet 1024×768', 1024, 768],
  ['Ultrawide 2560×1080', 2560, 1080],
  ['Short-wide 1600×600', 1600, 600],
];

let failed = 0;
console.log('Viewport             | innerH | title  | sett.  | auth   | lb     | pause  | end    | map    | btn/base');
console.log('---------------------+--------+--------+--------+--------+--------+--------+--------+--------+---------');
for (const [label, w, h] of MATRIX) {
  const { t, screens } = measureScreens(w, h);
  const overflow = Object.entries(screens).filter(([, val]) => val > t.innerH + 0.5);
  if (overflow.length > 0) failed++;
  const fmt = (v) => `${Math.round(v).toString().padStart(3)}${v <= t.innerH + 0.5 ? ' OK' : ' !!'}`;
  console.log(
    `${label.padEnd(20)} | ${String(Math.round(t.innerH)).padStart(6)} | ${fmt(screens.titleH)} | ${fmt(screens.settingsH)} | ${fmt(screens.authH)} | ${fmt(screens.lbH)} | ${fmt(screens.pauseH)} | ${fmt(screens.endH)} | ${fmt(screens.mapH)} | ${t.btnH.toFixed(0)}/${t.textBase.toFixed(1)}`
  );
  if (overflow.length > 0) {
    console.log(`  OVERFLOW at ${label}:`, overflow.map(([k, v]) => `${k}=${v.toFixed(1)} > ${t.innerH.toFixed(1)}`).join(', '));
  }
}

if (failed > 0) {
  process.exit(1);
}
console.log(`\nALL_${MATRIX.length}_VIEWPORTS_FIT_WITH_ZERO_OVERFLOW`);
