import { ChoreographyPattern } from './types';

/**
 * Reusable Choreography Patterns
 * Used to insert structured, rhythmic fitness sequences into the timeline
 * instead of randomly placing individual events.
 */
export const CHOREOGRAPHY_PATTERNS: ChoreographyPattern[] = [
  {
    id: 'PATTERN_PUNCH_4',
    name: '4-Count Jab/Cross Cadence',
    description: 'Steady 4-beat alternating jab and cross boxing sequence',
    category: 'boxing',
    durationInBeats: 4,
    items: [
      { beatOffset: 0, action: 'PUNCH_LEFT', objectType: 'Orb', lane: 'left', cameraEffect: 'smallImpact' },
      { beatOffset: 1, action: 'PUNCH_RIGHT', objectType: 'Orb', lane: 'right', cameraEffect: 'smallImpact' },
      { beatOffset: 2, action: 'PUNCH_LEFT', objectType: 'Orb', lane: 'left', cameraEffect: 'smallImpact' },
      { beatOffset: 3, action: 'PUNCH_RIGHT', objectType: 'Orb', lane: 'right', cameraEffect: 'smallImpact' },
    ],
  },
  {
    id: 'PATTERN_DODGE_4',
    name: '4-Count Slip & Weave Matrix',
    description: 'Lateral dodging left and right against incoming energy barriers',
    category: 'dodge',
    durationInBeats: 4,
    items: [
      { beatOffset: 0, action: 'DODGE_LEFT', objectType: 'Wall', lane: 'right', cameraEffect: 'tiltLeft' },
      { beatOffset: 1, action: 'DODGE_RIGHT', objectType: 'Wall', lane: 'left', cameraEffect: 'tiltRight' },
      { beatOffset: 2, action: 'DODGE_LEFT', objectType: 'Wall', lane: 'right', cameraEffect: 'tiltLeft' },
      { beatOffset: 3, action: 'DODGE_RIGHT', objectType: 'Wall', lane: 'left', cameraEffect: 'tiltRight' },
    ],
  },
  {
    id: 'PATTERN_PUNCH_COMBO',
    name: 'Strike Combo + Dual Finisher',
    description: 'Left jab, Right cross, Double Punch impact, and recovery stance',
    category: 'combo',
    durationInBeats: 4,
    items: [
      { beatOffset: 0, action: 'PUNCH_LEFT', objectType: 'Orb', lane: 'left', cameraEffect: 'smallImpact' },
      { beatOffset: 1, action: 'PUNCH_RIGHT', objectType: 'Orb', lane: 'right', cameraEffect: 'smallImpact' },
      { beatOffset: 2, action: 'DOUBLE_PUNCH', objectType: 'Block', lane: 'center', cameraEffect: 'heavyImpact' },
      { beatOffset: 3, action: 'REST', objectType: 'Ring', lane: 'center', cameraEffect: 'none' },
    ],
  },
  {
    id: 'PATTERN_SQUAT',
    name: 'Overhead Beam Squat Sequence',
    description: 'Rhythmic deep squats under overhead laser gates with recovery beats',
    category: 'legs',
    durationInBeats: 4,
    items: [
      { beatOffset: 0, action: 'SQUAT', objectType: 'Gate', lane: 'overhead', cameraEffect: 'fovKick' },
      { beatOffset: 1, action: 'REST', objectType: 'Ring', lane: 'center', cameraEffect: 'none' },
      { beatOffset: 2, action: 'SQUAT', objectType: 'Gate', lane: 'overhead', cameraEffect: 'fovKick' },
      { beatOffset: 3, action: 'REST', objectType: 'Ring', lane: 'center', cameraEffect: 'none' },
    ],
  },
  {
    id: 'PATTERN_BUILDUP',
    name: 'High-Energy Buildup Surge',
    description: '6-beat acceleration: 4 rapid alternating punches followed by evasive slips',
    category: 'hiit',
    durationInBeats: 6,
    items: [
      { beatOffset: 0, action: 'PUNCH_LEFT', objectType: 'Orb', lane: 'left', cameraEffect: 'smallImpact' },
      { beatOffset: 1, action: 'PUNCH_RIGHT', objectType: 'Orb', lane: 'right', cameraEffect: 'smallImpact' },
      { beatOffset: 2, action: 'PUNCH_LEFT', objectType: 'Orb', lane: 'left', cameraEffect: 'smallImpact' },
      { beatOffset: 3, action: 'PUNCH_RIGHT', objectType: 'Orb', lane: 'right', cameraEffect: 'smallImpact' },
      { beatOffset: 4, action: 'DODGE_LEFT', objectType: 'Wall', lane: 'right', cameraEffect: 'tiltLeft' },
      { beatOffset: 5, action: 'DODGE_RIGHT', objectType: 'Wall', lane: 'left', cameraEffect: 'tiltRight' },
    ],
  },
  {
    id: 'PATTERN_JUMP_SQUAT',
    name: 'Plyometric Jump & Squat Combo',
    description: 'Dynamic lower body power: low hurdle jump into overhead gate squat',
    category: 'legs',
    durationInBeats: 4,
    items: [
      { beatOffset: 0, action: 'JUMP', objectType: 'Wave', lane: 'low', cameraEffect: 'dropShake' },
      { beatOffset: 1, action: 'REST', objectType: 'Ring', lane: 'center', cameraEffect: 'none' },
      { beatOffset: 2, action: 'SQUAT', objectType: 'Gate', lane: 'overhead', cameraEffect: 'fovKick' },
      { beatOffset: 3, action: 'REST', objectType: 'Ring', lane: 'center', cameraEffect: 'none' },
    ],
  },
  {
    id: 'PATTERN_CARDIO_HIIT',
    name: 'Cardio Sprint Burst + Strike Finisher',
    description: 'High knees sprint leading into rapid 1-2 punch burst',
    category: 'hiit',
    durationInBeats: 4,
    items: [
      { beatOffset: 0, action: 'RUN_IN_PLACE', objectType: 'Ring', lane: 'center', cameraEffect: 'fovKick' },
      { beatOffset: 1, action: 'PUNCH_LEFT', objectType: 'Orb', lane: 'left', cameraEffect: 'smallImpact' },
      { beatOffset: 2, action: 'PUNCH_RIGHT', objectType: 'Orb', lane: 'right', cameraEffect: 'smallImpact' },
      { beatOffset: 3, action: 'DOUBLE_PUNCH', objectType: 'Block', lane: 'center', cameraEffect: 'heavyImpact' },
    ],
  },
];

export function getPatternById(id: string): ChoreographyPattern | undefined {
  return CHOREOGRAPHY_PATTERNS.find((p) => p.id === id);
}
