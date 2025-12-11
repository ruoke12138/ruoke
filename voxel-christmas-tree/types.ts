export enum ParticleType {
  LEAF = 'LEAF',
  TRUNK = 'TRUNK',
  LIGHT = 'LIGHT',
  ORNAMENT = 'ORNAMENT',
  STAR = 'STAR',
  SNOW = 'SNOW',
  GROUND = 'GROUND',
  CAT = 'CAT',
  GARLAND = 'GARLAND'
}

export interface Particle {
  type: ParticleType;
  x: number;
  y: number;
  z: number;
  ox: number; // Original X
  oz: number; // Original Z
  oy: number; // Original Y (for movement)
  color: string;
  size: number;
  alphaBase: number;
  blinkOffset: number;
  vx?: number;
  vy?: number;
}

export interface TreeSettings {
  leafCount: number;
  trunkCount: number;
  snowCount: number;
  rotationSpeed: number;
  treeXOffset: number;
  treeYOffset: number;
  particleScale: number;
}