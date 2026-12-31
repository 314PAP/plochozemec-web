import { WorldTheme } from "../../types/game";

export interface BiomePalette {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  mountainFar: string;
  mountainNear: string;
  domeAccent: string;
  ambientMote: string;
  horizonGlow: string;
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

export function paletteFor(theme: WorldTheme): BiomePalette {
  switch (theme) {
    case WorldTheme.EDGE_MEADOW:
      return {
        skyTop: '#061124',
        skyMid: '#102A4C',
        skyHorizon: '#1D5475',
        mountainFar: '#0D2640',
        mountainNear: '#17405E',
        domeAccent: '#4CC9F0',
        ambientMote: '#FFE066',
        horizonGlow: '#39E75F',
      };
    case WorldTheme.ICE_WALL:
    case WorldTheme.PENGUIN_FORTRESS:
    case WorldTheme.SILICON_TUNDRA:
    case WorldTheme.BOSS_ANTARCTICA:
      return {
        skyTop: '#041326',
        skyMid: '#0F3558',
        skyHorizon: '#28729A',
        mountainFar: '#1A4B73',
        mountainNear: '#2A6F99',
        domeAccent: '#A8E6FF',
        ambientMote: '#E6F8FF',
        horizonGlow: '#56F0C8',
      };
    case WorldTheme.GLASS_OCEAN:
      return {
        skyTop: '#021622',
        skyMid: '#0A3956',
        skyHorizon: '#167294',
        mountainFar: '#0A344D',
        mountainNear: '#125275',
        domeAccent: '#00E5FF',
        ambientMote: '#9DF7FF',
        horizonGlow: '#00F5D4',
      };
    case WorldTheme.FOUCAULT_LAB:
    case WorldTheme.PERSPECTIVE_TOWER:
    case WorldTheme.STAR_PROJECTOR:
    case WorldTheme.EDGE_ABYSS:
    case WorldTheme.BOSS_ORBIT:
    case WorldTheme.BOSS_EMPEROR:
      return {
        skyTop: '#090418',
        skyMid: '#1F0E47',
        skyHorizon: '#432075',
        mountainFar: '#24124D',
        mountainNear: '#381E6E',
        domeAccent: '#B56CFF',
        ambientMote: '#E0AAFF',
        horizonGlow: '#4CC9F0',
      };
    case WorldTheme.MOON_STUDIO:
    case WorldTheme.BOSS_STUDIO:
      return {
        skyTop: '#0E0F18',
        skyMid: '#22243B',
        skyHorizon: '#3E4166',
        mountainFar: '#262840',
        mountainNear: '#3E4266',
        domeAccent: '#E0AAFF',
        ambientMote: '#FFE599',
        horizonGlow: '#A8E6FF',
      };
    case WorldTheme.BERMUDA_VOID:
    case WorldTheme.HYPERBOREA_CORE:
      return {
        skyTop: '#03141B',
        skyMid: '#0B3540',
        skyHorizon: '#166B70',
        mountainFar: '#0C3C46',
        mountainNear: '#155B63',
        domeAccent: '#00F5D4',
        ambientMote: '#80FFEA',
        horizonGlow: '#00E5FF',
      };
    case WorldTheme.SATELLITE_FACTORY:
      return {
        skyTop: '#0B1119',
        skyMid: '#1B2C40',
        skyHorizon: '#395168',
        mountainFar: '#1D2E42',
        mountainNear: '#2F4863',
        domeAccent: '#FFB703',
        ambientMote: '#FFD666',
        horizonGlow: '#FF9F1C',
      };
    case WorldTheme.SOLAR_CLOCKWORK:
    case WorldTheme.BOSS_CARTOGRAPHER:
      return {
        skyTop: '#170B04',
        skyMid: '#3A1D09',
        skyHorizon: '#703B14',
        mountainFar: '#3D220E',
        mountainNear: '#5E3616',
        domeAccent: '#FFD600',
        ambientMote: '#FFE08A',
        horizonGlow: '#FF9F1C',
      };
    case WorldTheme.CARTOGRAPHY_VAULT:
      return {
        skyTop: '#0B140C',
        skyMid: '#1E3422',
        skyHorizon: '#395E36',
        mountainFar: '#223B24',
        mountainNear: '#345634',
        domeAccent: '#39E75F',
        ambientMote: '#A8FFB8',
        horizonGlow: '#00F5D4',
      };
    case WorldTheme.FIRMAMENT_DOME:
      return {
        skyTop: '#030814',
        skyMid: '#0C214A',
        skyHorizon: '#1B4580',
        mountainFar: '#0F2752',
        mountainNear: '#1A3C73',
        domeAccent: '#00E5FF',
        ambientMote: '#D6F9FF',
        horizonGlow: '#A8E6FF',
      };
    case WorldTheme.BOSS_ARCHITECT:
      return {
        skyTop: '#140519',
        skyMid: '#320D3A',
        skyHorizon: '#5E1752',
        mountainFar: '#340E3B',
        mountainNear: '#521754',
        domeAccent: '#FF2A85',
        ambientMote: '#FF99C8',
        horizonGlow: '#FFD600',
      };
  }
}
