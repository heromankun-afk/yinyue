/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ActionType = 
  | 'PUNCH_L' 
  | 'PUNCH_R' 
  | 'MOVE_L' 
  | 'MOVE_R' 
  | 'SQUAT' 
  | 'JUMP';

export type HitRating = 'PERFECT' | 'SUPERB' | 'GOOD' | 'MISS';

export interface TimelineNote {
  id: string;
  time: number; // Timestamp in seconds
  action: ActionType;
  lane?: number; // -1 (left), 0 (center), 1 (right)
  duration?: number; // Optional hold duration in seconds (for sustained squat or dodge)
  label?: string;
  customColor?: string;
}

export interface WorkoutTrack {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Extreme';
  bpm: number;
  duration: number; // Total duration in seconds
  description: string;
  notes: TimelineNote[];
  musicGenre?: string;
}

export interface GameStats {
  score: number;
  combo: number;
  maxCombo: number;
  perfectCount: number;
  superbCount: number;
  goodCount: number;
  missCount: number;
  calories: number;
  accuracy: number;
  heartRate: number;
  currentRating?: {
    text: HitRating;
    id: number;
    scoreVal: number;
  };
}

export type ThemeType = 'cyberpunk' | 'solar' | 'matrix' | 'ultraviolet';

export interface ThemeConfig {
  id: ThemeType;
  name: string;
  bgDark: string;
  primary: string; // Left / main neon
  secondary: string; // Right / accent neon
  accent: string; // Highlights
  warning: string; // Obstacles / dodges
  gridColor: string;
  tunnelRingColor: string;
  sunGlow: string;
  particleColors: string[];
}

export interface GameSettings {
  autoplay: boolean;
  approachTime: number; // Seconds for note to travel from horizon (e.g., 2.0s)
  soundEnabled: boolean;
  musicEnabled: boolean;
  sfxVolume: number;
  musicVolume: number;
  theme: ThemeType;
  showStickGuide: boolean;
  showHUD: boolean;
  showTimelineBar: boolean;
  showHitZones: boolean;
  showWatermark: boolean;
  channelName: string;
  workoutTitle: string;
  viewMode: 'first-person' | 'third-person';
  cameraShake: boolean;
  showPoseCountdown: boolean;
}
