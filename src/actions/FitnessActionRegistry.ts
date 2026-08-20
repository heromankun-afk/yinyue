import { ActionType, ActionDefinition } from './types';

/**
 * Centralized Fitness Action Registry.
 * All action metadata is stored here, decoupled from rendering and game loop logic.
 */
export const FITNESS_ACTIONS: Record<ActionType, ActionDefinition> = {
  PUNCH_LEFT: {
    id: 'PUNCH_LEFT',
    name: 'Left Punch (Jab)',
    shortName: 'L-PUNCH',
    category: 'punch',
    defaultLane: 'left',
    color: '#00f2ff', // Cyan
    glowColor: 'rgba(0, 242, 255, 0.6)',
    poseAssetKey: 'pose.punchLeft',
    caloriesPerSec: 0.12,
    description: 'Snap left fist forward into the cyan target',
    defaultTravelTime: 1.5,
    keyboardHint: 'A / Left Arrow',
  },
  PUNCH_RIGHT: {
    id: 'PUNCH_RIGHT',
    name: 'Right Punch (Cross)',
    shortName: 'R-PUNCH',
    category: 'punch',
    defaultLane: 'right',
    color: '#ff00ff', // Magenta
    glowColor: 'rgba(255, 0, 255, 0.6)',
    poseAssetKey: 'pose.punchRight',
    caloriesPerSec: 0.12,
    description: 'Drive right fist forward into the magenta target',
    defaultTravelTime: 1.5,
    keyboardHint: 'D / Right Arrow',
  },
  DOUBLE_PUNCH: {
    id: 'DOUBLE_PUNCH',
    name: 'Double Punch',
    shortName: 'DUAL-PUNCH',
    category: 'punch',
    defaultLane: 'center',
    color: '#ffee00', // Yellow
    glowColor: 'rgba(255, 238, 0, 0.7)',
    poseAssetKey: 'pose.doublePunch',
    caloriesPerSec: 0.18,
    description: 'Explosive dual forward strike with both fists',
    defaultTravelTime: 1.5,
    keyboardHint: 'W / Up Arrow',
  },
  DODGE_LEFT: {
    id: 'DODGE_LEFT',
    name: 'Dodge Left (Slip)',
    shortName: 'DODGE-L',
    category: 'dodge',
    defaultLane: 'right', // Obstacle is on right, requiring dodge to left
    color: '#38bdf8', // Sky Blue
    glowColor: 'rgba(56, 189, 248, 0.6)',
    poseAssetKey: 'pose.dodgeLeft',
    caloriesPerSec: 0.15,
    description: 'Shift torso and slip body laterally to the left',
    defaultTravelTime: 1.8,
    keyboardHint: 'Q / Num 4',
  },
  DODGE_RIGHT: {
    id: 'DODGE_RIGHT',
    name: 'Dodge Right (Slip)',
    shortName: 'DODGE-R',
    category: 'dodge',
    defaultLane: 'left', // Obstacle is on left, requiring dodge to right
    color: '#f43f5e', // Rose
    glowColor: 'rgba(244, 63, 94, 0.6)',
    poseAssetKey: 'pose.dodgeRight',
    caloriesPerSec: 0.15,
    description: 'Shift torso and slip body laterally to the right',
    defaultTravelTime: 1.8,
    keyboardHint: 'E / Num 6',
  },
  SQUAT: {
    id: 'SQUAT',
    name: 'Squat',
    shortName: 'SQUAT',
    category: 'body',
    defaultLane: 'overhead',
    color: '#f97316', // Orange
    glowColor: 'rgba(249, 115, 22, 0.7)',
    poseAssetKey: 'pose.squat',
    caloriesPerSec: 0.25,
    description: 'Bend knees and drop hips to dodge the overhead beam',
    defaultTravelTime: 2.0,
    keyboardHint: 'S / Down Arrow',
  },
  JUMP: {
    id: 'JUMP',
    name: 'Jump',
    shortName: 'JUMP',
    category: 'body',
    defaultLane: 'low',
    color: '#a855f7', // Purple
    glowColor: 'rgba(168, 85, 247, 0.7)',
    poseAssetKey: 'pose.jump',
    caloriesPerSec: 0.28,
    description: 'Leap upward over the oncoming low ground hurdle',
    defaultTravelTime: 1.8,
    keyboardHint: 'Space',
  },
  LEAN_LEFT: {
    id: 'LEAN_LEFT',
    name: 'Lean Left',
    shortName: 'LEAN-L',
    category: 'dodge',
    defaultLane: 'far-left',
    color: '#22d3ee',
    glowColor: 'rgba(34, 211, 238, 0.6)',
    poseAssetKey: 'pose.leanLeft',
    caloriesPerSec: 0.14,
    description: 'Tilt upper body deeply to the left side',
    defaultTravelTime: 1.8,
  },
  LEAN_RIGHT: {
    id: 'LEAN_RIGHT',
    name: 'Lean Right',
    shortName: 'LEAN-R',
    category: 'dodge',
    defaultLane: 'far-right',
    color: '#fb7185',
    glowColor: 'rgba(251, 113, 133, 0.6)',
    poseAssetKey: 'pose.leanRight',
    caloriesPerSec: 0.14,
    description: 'Tilt upper body deeply to the right side',
    defaultTravelTime: 1.8,
  },
  RUN_IN_PLACE: {
    id: 'RUN_IN_PLACE',
    name: 'High Knees / Sprint',
    shortName: 'SPRINT',
    category: 'cardio',
    defaultLane: 'center',
    color: '#10b981', // Emerald
    glowColor: 'rgba(16, 185, 129, 0.7)',
    poseAssetKey: 'pose.runInPlace',
    caloriesPerSec: 0.30,
    description: 'Rapid high knees pumping in place',
    defaultTravelTime: 2.0,
  },
  REST: {
    id: 'REST',
    name: 'Rest / Reset Stance',
    shortName: 'REST',
    category: 'rest',
    defaultLane: 'center',
    color: '#64748b', // Slate
    glowColor: 'rgba(100, 116, 139, 0.3)',
    poseAssetKey: 'pose.rest',
    caloriesPerSec: 0.02,
    description: 'Breathe and maintain steady active rhythm stance',
    defaultTravelTime: 1.5,
  },
};

export const ALL_ACTION_TYPES: ActionType[] = [
  'PUNCH_LEFT',
  'PUNCH_RIGHT',
  'DOUBLE_PUNCH',
  'DODGE_LEFT',
  'DODGE_RIGHT',
  'SQUAT',
  'JUMP',
  'LEAN_LEFT',
  'LEAN_RIGHT',
  'RUN_IN_PLACE',
  'REST',
];

export function getActionDef(type: ActionType): ActionDefinition {
  return FITNESS_ACTIONS[type] || FITNESS_ACTIONS.REST;
}
