import { PhysicsKind } from '../../types/game';

export interface WorldPhysicsStrategy {
  displayName: string;
  densityAcceleration: number;
  jumpVelocity: number;
  maxRunSpeed: number;
  runAcceleration: number;
  groundFriction: number;
}

const STANDARD_DENSITY: WorldPhysicsStrategy = {
  displayName: 'Standardní hustota',
  densityAcceleration: 1380,
  jumpVelocity: -560,
  maxRunSpeed: 290,
  runAcceleration: 2100,
  groundFriction: 1650,
};

const ANTARCTIC_ICE: WorldPhysicsStrategy = {
  displayName: 'Kluzká ledová stěna',
  densityAcceleration: 1380,
  jumpVelocity: -565,
  maxRunSpeed: 325,
  runAcceleration: 1400,
  groundFriction: 520,
};

const LOW_DENSITY_DOME: WorldPhysicsStrategy = {
  displayName: 'Nízká hustota kopule',
  densityAcceleration: 1040,
  jumpVelocity: -540,
  maxRunSpeed: 305,
  runAcceleration: 2200,
  groundFriction: 1550,
};

const ORBITAL_BOSS: WorldPhysicsStrategy = {
  displayName: 'Aréna pravdy',
  densityAcceleration: 1420,
  jumpVelocity: -585,
  maxRunSpeed: 330,
  runAcceleration: 2400,
  groundFriction: 1850,
};

export function resolvePhysicsStrategy(kind: PhysicsKind): WorldPhysicsStrategy {
  switch (kind) {
    case PhysicsKind.ANTARCTIC_ICE:
      return ANTARCTIC_ICE;
    case PhysicsKind.LOW_DENSITY_DOME:
      return LOW_DENSITY_DOME;
    case PhysicsKind.ORBITAL_BOSS:
      return ORBITAL_BOSS;
    case PhysicsKind.STANDARD_DENSITY:
    default:
      return STANDARD_DENSITY;
  }
}
