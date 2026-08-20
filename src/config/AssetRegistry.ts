/**
 * AssetRegistry.ts
 * Centralized Asset Registry for replaceable graphics, audio, pose guides, notes, and UI elements.
 * 
 * All game visuals and assets reference conceptual keys from this registry.
 * External coding agents (like Codex) or artists can replace the underlying SVG/PNG/Audio files
 * in `/public/assets/...` or update the registry mapping without touching gameplay logic.
 */

export interface AssetEntry {
  id: string;
  path: string;
  type: 'image' | 'svg' | 'audio' | 'prefab';
  description: string;
  fallbackSvg?: string;
}

export const ASSET_REGISTRY: Record<string, AssetEntry> = {
  // Environments & Backgrounds
  'environment.background': {
    id: 'environment.background',
    path: '/assets/environments/neon_tunnel_bg.svg',
    type: 'svg',
    description: 'Background skybox / horizon visual',
  },
  'track.main': {
    id: 'track.main',
    path: '/assets/environments/track_perspective.svg',
    type: 'svg',
    description: 'Perspective floor grid texture',
  },

  // Rhythm Object Skins
  'note.leftPunch': {
    id: 'note.leftPunch',
    path: '/assets/notes/orb_cyan.svg',
    type: 'svg',
    description: 'Left punch orb (electric cyan)',
  },
  'note.rightPunch': {
    id: 'note.rightPunch',
    path: '/assets/notes/orb_pink.svg',
    type: 'svg',
    description: 'Right punch orb (hyper pink/magenta)',
  },
  'note.doublePunch': {
    id: 'note.doublePunch',
    path: '/assets/notes/orb_yellow.svg',
    type: 'svg',
    description: 'Dual punch twin orbs / power note',
  },
  'note.kick': {
    id: 'note.kick',
    path: '/assets/notes/ring_orange.svg',
    type: 'svg',
    description: 'Kick / lower-body strike ring',
  },

  // Obstacle Skins
  'obstacle.squat': {
    id: 'obstacle.squat',
    path: '/assets/obstacles/overhead_beam.svg',
    type: 'svg',
    description: 'Overhead neon laser bar requiring a squat',
  },
  'obstacle.jump': {
    id: 'obstacle.jump',
    path: '/assets/obstacles/low_hurdle.svg',
    type: 'svg',
    description: 'Low neon hurdle requiring a jump',
  },
  'obstacle.dodgeLeft': {
    id: 'obstacle.dodgeLeft',
    path: '/assets/obstacles/right_barrier.svg',
    type: 'svg',
    description: 'Right side energy barrier requiring a dodge to the left',
  },
  'obstacle.dodgeRight': {
    id: 'obstacle.dodgeRight',
    path: '/assets/obstacles/left_barrier.svg',
    type: 'svg',
    description: 'Left side energy barrier requiring a dodge to the right',
  },

  // Pose Guide Assets (Human Figure Visuals)
  'pose.rest': {
    id: 'pose.rest',
    path: '/assets/pose-guides/pose_rest.svg',
    type: 'svg',
    description: 'Neutral ready stance',
  },
  'pose.punchLeft': {
    id: 'pose.punchLeft',
    path: '/assets/pose-guides/pose_punch_left.svg',
    type: 'svg',
    description: 'Left jab / cross pose guide',
  },
  'pose.punchRight': {
    id: 'pose.punchRight',
    path: '/assets/pose-guides/pose_punch_right.svg',
    type: 'svg',
    description: 'Right cross / jab pose guide',
  },
  'pose.doublePunch': {
    id: 'pose.doublePunch',
    path: '/assets/pose-guides/pose_double_punch.svg',
    type: 'svg',
    description: 'Double punch forward extension',
  },
  'pose.squat': {
    id: 'pose.squat',
    path: '/assets/pose-guides/pose_squat.svg',
    type: 'svg',
    description: 'Deep squat pose guide',
  },
  'pose.jump': {
    id: 'pose.jump',
    path: '/assets/pose-guides/pose_jump.svg',
    type: 'svg',
    description: 'Jump / vertical hop pose guide',
  },
  'pose.dodgeLeft': {
    id: 'pose.dodgeLeft',
    path: '/assets/pose-guides/pose_dodge_left.svg',
    type: 'svg',
    description: 'Left slip / lateral dodge pose guide',
  },
  'pose.dodgeRight': {
    id: 'pose.dodgeRight',
    path: '/assets/pose-guides/pose_dodge_right.svg',
    type: 'svg',
    description: 'Right slip / lateral dodge pose guide',
  },
  'pose.leanLeft': {
    id: 'pose.leanLeft',
    path: '/assets/pose-guides/pose_lean_left.svg',
    type: 'svg',
    description: 'Left torso lean pose guide',
  },
  'pose.leanRight': {
    id: 'pose.leanRight',
    path: '/assets/pose-guides/pose_lean_right.svg',
    type: 'svg',
    description: 'Right torso lean pose guide',
  },
  'pose.runInPlace': {
    id: 'pose.runInPlace',
    path: '/assets/pose-guides/pose_run.svg',
    type: 'svg',
    description: 'High knees / sprint in place pose guide',
  },

  // UI & Feedback Sprites
  'ui.perfect': {
    id: 'ui.perfect',
    path: '/assets/ui/rating_perfect.svg',
    type: 'svg',
    description: 'PERFECT hit rating badge',
  },
  'ui.superb': {
    id: 'ui.superb',
    path: '/assets/ui/rating_superb.svg',
    type: 'svg',
    description: 'SUPERB hit rating badge',
  },
  'ui.good': {
    id: 'ui.good',
    path: '/assets/ui/rating_good.svg',
    type: 'svg',
    description: 'GOOD hit rating badge',
  },
  'ui.miss': {
    id: 'ui.miss',
    path: '/assets/ui/rating_miss.svg',
    type: 'svg',
    description: 'MISS rating badge',
  },

  // Sound Effects (Audio triggers)
  'audio.hitPerfect': {
    id: 'audio.hitPerfect',
    path: '/assets/audio/hit_perfect.wav',
    type: 'audio',
    description: 'Crisp synth punch impact',
  },
  'audio.hitDodge': {
    id: 'audio.hitDodge',
    path: '/assets/audio/hit_dodge.wav',
    type: 'audio',
    description: 'Whoosh sweep sound effect',
  },
};

/**
 * Retrieves the asset path for a conceptual key, with fallback safety.
 */
export function getAssetPath(key: string): string {
  const asset = ASSET_REGISTRY[key];
  return asset ? asset.path : `/assets/${key.replace('.', '/')}.svg`;
}
