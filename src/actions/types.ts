/**
 * Fitness Action Types
 */

export type ActionType =
  | 'PUNCH_LEFT'
  | 'PUNCH_RIGHT'
  | 'DOUBLE_PUNCH'
  | 'DODGE_LEFT'
  | 'DODGE_RIGHT'
  | 'SQUAT'
  | 'JUMP'
  | 'LEAN_LEFT'
  | 'LEAN_RIGHT'
  | 'RUN_IN_PLACE'
  | 'REST';

export type LaneType = 'left' | 'center' | 'right' | 'overhead' | 'low' | 'far-left' | 'far-right';

export interface ActionDefinition {
  id: ActionType;
  name: string;
  shortName: string;
  category: 'punch' | 'dodge' | 'body' | 'cardio' | 'rest';
  defaultLane: LaneType;
  color: string;
  glowColor: string;
  poseAssetKey: string;
  caloriesPerSec: number; // Approximate kcal/s burn rate during action
  description: string;
  defaultTravelTime: number; // in seconds
  keyboardHint?: string;
}
