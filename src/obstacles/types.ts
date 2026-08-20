/**
 * Rhythm Object & Obstacle 3D Types
 */

export type RhythmObjectType =
  | 'Orb'
  | 'Ring'
  | 'Block'
  | 'Arrow'
  | 'Wall'
  | 'Gate'
  | 'Tunnel'
  | 'Wave'
  | 'CustomPrefab';

export interface RhythmObjectDefinition {
  id: RhythmObjectType;
  name: string;
  category: 'note' | 'barrier' | 'gate' | 'portal';
  defaultRadius: number; // In world units
  defaultWidth?: number;
  defaultHeight?: number;
  assetKey: string;
  wireframe: boolean;
  pulsing: boolean;
  description: string;
}
