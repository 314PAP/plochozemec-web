import { CollectibleKind, SpecialAbilityType } from "../types/game";
import { GameLocale } from "./locale";

export function collectibleTitle(kind: CollectibleKind): string {
  if (!GameLocale.isEnglish) {
    switch (kind) {
      case CollectibleKind.FLAT_COIN: return 'Plochá mince';
      case CollectibleKind.CARPENTER_LEVEL: return 'Zednická vodováha';
      case CollectibleKind.NORTH_COMPASS: return 'Středový kompas';
      case CollectibleKind.DOME_CRYSTAL: return 'Úlomek kopule';
      case CollectibleKind.FOIL_HAT: return 'Alobalová čepička';
      case CollectibleKind.PENGUIN_PASSPORT: return 'Pas tučňáka NASA';
      case CollectibleKind.FLAT_TEA: return 'Plochý čaj';
      case CollectibleKind.ANTIGLOBE_SPRAY: return 'Antiglobe sprej';
      case CollectibleKind.TURBO_SWATTER: return 'Turbo plácačka';
      case CollectibleKind.MAGNET_DISK: return 'Magnetický disk';
      case CollectibleKind.SHIELD_UMBRELLA: return 'Deštník kopule';
      case CollectibleKind.TRUTH_TROPHY: return 'Zlatá vodováha';
    }
  }
  switch (kind) {
    case CollectibleKind.FLAT_COIN: return 'Flat Coin';
    case CollectibleKind.CARPENTER_LEVEL: return 'Spirit Level';
    case CollectibleKind.NORTH_COMPASS: return 'Center Compass';
    case CollectibleKind.DOME_CRYSTAL: return 'Dome Shard';
    case CollectibleKind.FOIL_HAT: return 'Tinfoil Hat';
    case CollectibleKind.PENGUIN_PASSPORT: return 'NASA Penguin Pass';
    case CollectibleKind.FLAT_TEA: return 'Flat Tea';
    case CollectibleKind.ANTIGLOBE_SPRAY: return 'Anti-Globe Spray';
    case CollectibleKind.TURBO_SWATTER: return 'Turbo Swatter';
    case CollectibleKind.MAGNET_DISK: return 'Magnetic Disk';
    case CollectibleKind.SHIELD_UMBRELLA: return 'Dome Shield';
    case CollectibleKind.TRUTH_TROPHY: return 'Golden Spirit Level';
  }
}

export function collectiblePoints(kind: CollectibleKind): number {
  switch (kind) {
    case CollectibleKind.FLAT_COIN: return 50;
    case CollectibleKind.CARPENTER_LEVEL: return 150;
    case CollectibleKind.NORTH_COMPASS: return 200;
    case CollectibleKind.DOME_CRYSTAL: return 250;
    case CollectibleKind.FOIL_HAT: return 300;
    case CollectibleKind.PENGUIN_PASSPORT: return 400;
    case CollectibleKind.FLAT_TEA: return 220;
    case CollectibleKind.ANTIGLOBE_SPRAY: return 280;
    case CollectibleKind.TURBO_SWATTER: return 320;
    case CollectibleKind.MAGNET_DISK: return 260;
    case CollectibleKind.SHIELD_UMBRELLA: return 250;
    case CollectibleKind.TRUTH_TROPHY: return 500;
  }
}

export function collectibleHealsOnPickup(kind: CollectibleKind): boolean {
  return kind === CollectibleKind.TRUTH_TROPHY;
}

export function abilityTitle(type: SpecialAbilityType): string {
  if (!GameLocale.isEnglish) {
    switch (type) {
      case SpecialAbilityType.GRAVITY_SHOCK: return 'GRAVITAČNÍ ŠOK';
      case SpecialAbilityType.CURVED_ATTACK: return 'ZAKŘIVENÝ ÚTOK';
      case SpecialAbilityType.FLAT_TEA_BOOST: return 'RYCHLOST PLOCHÉHO ČAJE';
      case SpecialAbilityType.ANTIGLOBE_SPRAY: return 'ANTIGLOBE SPREJ';
      case SpecialAbilityType.TURBO_SWATTER: return 'TURBO PLÁCAČKA';
      case SpecialAbilityType.COIN_MAGNET: return 'MAGNETICKÝ DISK';
    }
  }
  switch (type) {
    case SpecialAbilityType.GRAVITY_SHOCK: return 'GRAVITY SHOCK';
    case SpecialAbilityType.CURVED_ATTACK: return 'CURVED STRIKE';
    case SpecialAbilityType.FLAT_TEA_BOOST: return 'FLAT TEA BOOST';
    case SpecialAbilityType.ANTIGLOBE_SPRAY: return 'ANTI-GLOBE SPRAY';
    case SpecialAbilityType.TURBO_SWATTER: return 'TURBO SWATTER';
    case SpecialAbilityType.COIN_MAGNET: return 'MAGNETIC DISK';
  }
}

export function abilityShortLabel(type: SpecialAbilityType): string {
  if (!GameLocale.isEnglish) {
    switch (type) {
      case SpecialAbilityType.GRAVITY_SHOCK: return 'ŠOK';
      case SpecialAbilityType.CURVED_ATTACK: return 'KŘIVKA';
      case SpecialAbilityType.FLAT_TEA_BOOST: return 'ČAJ';
      case SpecialAbilityType.ANTIGLOBE_SPRAY: return 'SPREJ';
      case SpecialAbilityType.TURBO_SWATTER: return 'TURBO';
      case SpecialAbilityType.COIN_MAGNET: return 'MAGNET';
    }
  }
  switch (type) {
    case SpecialAbilityType.GRAVITY_SHOCK: return 'SHOCK';
    case SpecialAbilityType.CURVED_ATTACK: return 'CURVE';
    case SpecialAbilityType.FLAT_TEA_BOOST: return 'TEA';
    case SpecialAbilityType.ANTIGLOBE_SPRAY: return 'SPRAY';
    case SpecialAbilityType.TURBO_SWATTER: return 'TURBO';
    case SpecialAbilityType.COIN_MAGNET: return 'MAGNET';
  }
}

export function abilityDuration(type: SpecialAbilityType): number {
  switch (type) {
    case SpecialAbilityType.GRAVITY_SHOCK: return 10;
    case SpecialAbilityType.CURVED_ATTACK: return 12;
    case SpecialAbilityType.FLAT_TEA_BOOST: return 10;
    case SpecialAbilityType.ANTIGLOBE_SPRAY: return 5;
    case SpecialAbilityType.TURBO_SWATTER: return 12;
    case SpecialAbilityType.COIN_MAGNET: return 15;
  }
}

export function abilityColorHex(type: SpecialAbilityType): string {
  switch (type) {
    case SpecialAbilityType.GRAVITY_SHOCK: return '#9D4EDD';
    case SpecialAbilityType.CURVED_ATTACK: return '#FFD600';
    case SpecialAbilityType.FLAT_TEA_BOOST: return '#39E75F';
    case SpecialAbilityType.ANTIGLOBE_SPRAY: return '#00E5FF';
    case SpecialAbilityType.TURBO_SWATTER: return '#FF2A85';
    case SpecialAbilityType.COIN_MAGNET: return '#FF9F1C';
  }
}

export function localizedPhysicsName(displayNameCz: string): string {
  if (!GameLocale.isEnglish) return displayNameCz;
  switch (displayNameCz) {
    case 'Standardní hustota': return 'Standard Density';
    case 'Kluzká ledová stěna': return 'Slick Ice Wall';
    case 'Nízká hustota kopule': return 'Low Dome Density';
    case 'Aréna pravdy': return 'Arena of Truth';
    default: return displayNameCz;
  }
}

export function localizedBossTitle(kind: string): string {
  if (!GameLocale.isEnglish) {
    switch (kind) {
      case 'BOSS_SCORE_GLOBER': return 'Arciglober';
      case 'BOSS_CAPTAIN_NASA': return 'Kapitán NASA';
      case 'BOSS_STUDIO_DIRECTOR': return 'Režisér Kubrick';
      case 'BOSS_ICE_GUARDIAN': return 'Ledový Strážce';
      case 'BOSS_GREAT_GLOBE': return 'Velký Globus';
      case 'BOSS_CARTOGRAPHER': return 'Kartograf Mercator';
      case 'BOSS_FIRMAMENT_EMPEROR': return 'Nejvyšší Kopulátor';
      default: return '';
    }
  }
  switch (kind) {
    case 'BOSS_SCORE_GLOBER': return 'Arch-Glober';
    case 'BOSS_CAPTAIN_NASA': return 'Captain NASA';
    case 'BOSS_STUDIO_DIRECTOR': return 'Director Kubrick';
    case 'BOSS_ICE_GUARDIAN': return 'Ice Guardian';
    case 'BOSS_GREAT_GLOBE': return 'The Great Globe';
    case 'BOSS_CARTOGRAPHER': return 'Cartographer Mercator';
    case 'BOSS_FIRMAMENT_EMPEROR': return 'Supreme Firmament';
    default: return '';
  }
}

export function localizedBossStrategyHint(kind: string, shieldCharges: number): string {
  if (!GameLocale.isEnglish) {
    switch (kind) {
      case 'BOSS_SCORE_GLOBER': return 'PLÁCEJ OPAKOVANĚ!';
      case 'BOSS_GREAT_GLOBE': return 'ŠTÍT: ODRAZ KOULI!';
      case 'BOSS_CARTOGRAPHER': return 'KRYT: VYKRYJ NÁLET!';
      case 'BOSS_FIRMAMENT_EMPEROR':
        return shieldCharges > 1 ? `KOPULE x${shieldCharges}: ODRAZ!` : 'KOPULE: ODRAZ SALVU!';
      default: return 'ODRAZ!';
    }
  }
  switch (kind) {
    case 'BOSS_SCORE_GLOBER': return 'SWAT REPEATEDLY!';
    case 'BOSS_GREAT_GLOBE': return 'SHIELD: REFLECT ORB!';
    case 'BOSS_CARTOGRAPHER': return 'GUARD: PARRY CHARGE!';
    case 'BOSS_FIRMAMENT_EMPEROR':
      return shieldCharges > 1 ? `DOME x${shieldCharges}: REFLECT!` : 'DOME: REFLECT SALVO!';
    default: return 'REFLECT!';
  }
}

export function formatTimeMillis(ms: number): string {
  if (ms <= 0 || !Number.isFinite(ms)) return '--:--';
  const clamped = Math.max(0, Math.floor(ms));
  const totalSeconds = Math.floor(clamped / 1000);
  const hundredths = Math.floor((clamped % 1000) / 10);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes > 0) {
    return `${minutes}:${String(seconds).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
  }
  return `${seconds}.${String(hundredths).padStart(2, '0')} s`;
}
