export enum GameLanguage {
  CZECH = 'cs',
  ENGLISH = 'en',
}

export enum WorldTheme {
  EDGE_MEADOW = 'EDGE_MEADOW',
  ICE_WALL = 'ICE_WALL',
  GLASS_OCEAN = 'GLASS_OCEAN',
  FOUCAULT_LAB = 'FOUCAULT_LAB',
  MOON_STUDIO = 'MOON_STUDIO',
  BERMUDA_VOID = 'BERMUDA_VOID',
  PENGUIN_FORTRESS = 'PENGUIN_FORTRESS',
  PERSPECTIVE_TOWER = 'PERSPECTIVE_TOWER',
  SATELLITE_FACTORY = 'SATELLITE_FACTORY',
  HYPERBOREA_CORE = 'HYPERBOREA_CORE',
  FIRMAMENT_DOME = 'FIRMAMENT_DOME',
  STAR_PROJECTOR = 'STAR_PROJECTOR',
  SOLAR_CLOCKWORK = 'SOLAR_CLOCKWORK',
  CARTOGRAPHY_VAULT = 'CARTOGRAPHY_VAULT',
  SILICON_TUNDRA = 'SILICON_TUNDRA',
  EDGE_ABYSS = 'EDGE_ABYSS',
  BOSS_ORBIT = 'BOSS_ORBIT',
  BOSS_STUDIO = 'BOSS_STUDIO',
  BOSS_ANTARCTICA = 'BOSS_ANTARCTICA',
  BOSS_ARCHITECT = 'BOSS_ARCHITECT',
  BOSS_CARTOGRAPHER = 'BOSS_CARTOGRAPHER',
  BOSS_EMPEROR = 'BOSS_EMPEROR',
}

export enum PhysicsKind {
  STANDARD_DENSITY = 'STANDARD_DENSITY',
  ANTARCTIC_ICE = 'ANTARCTIC_ICE',
  LOW_DENSITY_DOME = 'LOW_DENSITY_DOME',
  ORBITAL_BOSS = 'ORBITAL_BOSS',
}

export enum PlatformType {
  SOLID = 'SOLID',
  MOVING = 'MOVING',
  CLOUD_FADING = 'CLOUD_FADING',
  ICE = 'ICE',
  WALL_OBSTACLE = 'WALL_OBSTACLE',
  BOUNCE_PAD = 'BOUNCE_PAD',
}

export interface Platform {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: PlatformType;
  moveRangeX: number;
  moveRangeY: number;
  moveSpeed: number;
  originX: number;
  originY: number;
  fadeTimer: number;
  isFadedOut: boolean;
  deltaX: number;
  deltaY: number;
}

export enum HazardKind {
  ICE_SPIKE = 'ICE_SPIKE',
  DENSITY_APPLE = 'DENSITY_APPLE',
  PERSPECTIVE_LASER = 'PERSPECTIVE_LASER',
}

export interface Hazard {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  kind: HazardKind;
}

export interface Signpost {
  id: string;
  x: number;
  y: number;
  title: string;
  message: string;
  triggered: boolean;
}

export enum CollectibleKind {
  FLAT_COIN = 'FLAT_COIN',
  CARPENTER_LEVEL = 'CARPENTER_LEVEL',
  NORTH_COMPASS = 'NORTH_COMPASS',
  DOME_CRYSTAL = 'DOME_CRYSTAL',
  FOIL_HAT = 'FOIL_HAT',
  PENGUIN_PASSPORT = 'PENGUIN_PASSPORT',
  FLAT_TEA = 'FLAT_TEA',
  ANTIGLOBE_SPRAY = 'ANTIGLOBE_SPRAY',
  TURBO_SWATTER = 'TURBO_SWATTER',
  MAGNET_DISK = 'MAGNET_DISK',
  SHIELD_UMBRELLA = 'SHIELD_UMBRELLA',
  TRUTH_TROPHY = 'TRUTH_TROPHY',
}

export interface Collectible {
  id: string;
  x: number;
  y: number;
  kind: CollectibleKind;
  collected: boolean;
}

export enum EnemyKind {
  PATROL_GLOBER = 'PATROL_GLOBER',
  SKATER_GLOBER = 'SKATER_GLOBER',
  DRONE_GLOBER = 'DRONE_GLOBER',
  SHOCK_GLOBER = 'SHOCK_GLOBER',
  CURVED_GLOBER = 'CURVED_GLOBER',
  JUMPER_GLOBER = 'JUMPER_GLOBER',
  TURRET_GLOBER = 'TURRET_GLOBER',
  BOSS_SCORE_GLOBER = 'BOSS_SCORE_GLOBER',
  BOSS_CAPTAIN_NASA = 'BOSS_CAPTAIN_NASA',
  BOSS_STUDIO_DIRECTOR = 'BOSS_STUDIO_DIRECTOR',
  BOSS_ICE_GUARDIAN = 'BOSS_ICE_GUARDIAN',
  BOSS_GREAT_GLOBE = 'BOSS_GREAT_GLOBE',
  BOSS_CARTOGRAPHER = 'BOSS_CARTOGRAPHER',
  BOSS_FIRMAMENT_EMPEROR = 'BOSS_FIRMAMENT_EMPEROR',
}

export function isEnemyBoss(kind: EnemyKind): boolean {
  return (
    kind === EnemyKind.BOSS_SCORE_GLOBER ||
    kind === EnemyKind.BOSS_CAPTAIN_NASA ||
    kind === EnemyKind.BOSS_STUDIO_DIRECTOR ||
    kind === EnemyKind.BOSS_ICE_GUARDIAN ||
    kind === EnemyKind.BOSS_GREAT_GLOBE ||
    kind === EnemyKind.BOSS_CARTOGRAPHER ||
    kind === EnemyKind.BOSS_FIRMAMENT_EMPEROR
  );
}

export interface EnemyEntity {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  patrolMinX: number;
  patrolMaxX: number;
  originY: number;
  hp: number;
  maxHp: number;
  facingRight: boolean;
  convertedToFlatEarther: boolean;
  stateTimer: number;
  attackCooldown: number;
  hurtFlashTimer: number;
  shieldActive: boolean;
  shieldCharges: number;
  vulnerableTimer: number;
  isTelegraphingCharge: boolean;
  isCharging: boolean;
  stunnedTimer: number;
  bossPhase: number;
  patternCounter: number;
  tauntTimer: number;
  thankYouMessage?: string;
}

export enum ProjectileKind {
  FAKE_MARBLE = 'FAKE_MARBLE',
  MINI_SATELLITE = 'MINI_SATELLITE',
  ICE_WAVE = 'ICE_WAVE',
  MERIDIAN_ORB = 'MERIDIAN_ORB',
}

export interface Projectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  kind: ProjectileKind;
  reflectedByPlayer: boolean;
  lifeSeconds: number;
}

export enum SpecialAbilityType {
  GRAVITY_SHOCK = 'GRAVITY_SHOCK',
  CURVED_ATTACK = 'CURVED_ATTACK',
  FLAT_TEA_BOOST = 'FLAT_TEA_BOOST',
  ANTIGLOBE_SPRAY = 'ANTIGLOBE_SPRAY',
  TURBO_SWATTER = 'TURBO_SWATTER',
  COIN_MAGNET = 'COIN_MAGNET',
}

export interface ActiveAbilityState {
  type: SpecialAbilityType;
  remainingSeconds: number;
  totalSeconds: number;
}

export enum PlayerActionState {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  JUMPING = 'JUMPING',
  SLAPPING = 'SLAPPING',
  HURT = 'HURT',
}

export interface PlayerState {
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  facingRight: boolean;
  onGround: boolean;
  hp: number;
  maxHp: number;
  domeShieldCharges: number;
  invulnerableTimer: number;
  slapTimer: number;
  slapCooldown: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  doubleJumpRequested: boolean;
  airJumpsRemaining: number;
  maxAirJumps: number;
  squashX: number;
  squashY: number;
  actionState: PlayerActionState;
  animTimer: number;
}

export interface PlayerInput {
  moveLeft: boolean;
  moveRight: boolean;
  jumpPressed: boolean;
  jumpHeld: boolean;
  slapPressed: boolean;
}

export enum WeatherType {
  CLEAR = 'CLEAR',
  RAIN = 'RAIN',
  FOG = 'FOG',
  THUNDERSTORM = 'THUNDERSTORM',
}

export interface WeatherState {
  type: WeatherType;
  intensity: number;
  remainingSeconds: number;
  lightningFlash: boolean;
}

export enum ParticleShape {
  PIXEL_SQUARE = 'PIXEL_SQUARE',
  PIXEL_SPARK = 'PIXEL_SPARK',
  PIXEL_RING = 'PIXEL_RING',
  GLOBE_SHARD = 'GLOBE_SHARD',
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  colorArgb: number;
  life: number;
  maxLife: number;
  shape: ParticleShape;
  gravityFactor: number;
  drag: number;
  expandRate: number;
}

export interface FloatingBubble {
  id: string;
  x: number;
  y: number;
  text: string;
  accentColorArgb: number;
  remainingSeconds: number;
}
