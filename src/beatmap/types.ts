import { ActionType, LaneType } from '../actions/types';
import { RhythmObjectType } from '../obstacles/types';

export type HitFeedbackType = 'PERFECT' | 'SUPERB' | 'GOOD' | 'MISS' | 'NONE';

export type CameraEffectType = 
  | 'none'
  | 'smallImpact'
  | 'heavyImpact'
  | 'fovKick'
  | 'tiltLeft'
  | 'tiltRight'
  | 'dropShake';

export interface BeatmapEvent {
  id: string;
  time: number;             // Timestamp in seconds when note reaches Hit Zone
  action: ActionType;       // Fitness action required
  objectType: RhythmObjectType; // 3D Visual geometry
  lane: LaneType;           // Movement lane
  travelTime: number;       // Seconds taken to travel from spawn horizon to hit zone
  feedback?: HitFeedbackType; // Autoplay default rating or evaluated score
  cameraEffect?: CameraEffectType; // Camera effect triggered on hit
  vfxEffect?: string;       // Custom particle burst effect
  customLabel?: string;     // Text feedback / display cue
  duration?: number;        // For sustained actions like RUN_IN_PLACE or continuous squats
  selected?: boolean;       // Editor selection state
}

export type TimelineTrackType =
  | 'AUDIO'
  | 'BEATS'
  | 'FITNESS_ACTIONS'
  | 'RHYTHM_OBJECTS'
  | 'OBSTACLES'
  | 'CAMERA_FX'
  | 'VFX'
  | 'TEXT_FEEDBACK';

export interface BeatmapProject {
  version: string;
  id: string;
  name: string;
  musicFileName: string;
  musicUrl?: string;
  audioDuration: number;
  bpm: number;
  beatOffset: number;       // In seconds (e.g. 0.083s)
  timeSignature: [number, number]; // e.g. [4, 4]
  beatDivision: number;     // 1, 2, 4, 8, 16 (for snapping)
  theme: string;            // 'neon' | 'cyber' | 'synthwave' | 'futuristic'
  approachTime: number;     // Default global travel time in seconds
  events: BeatmapEvent[];
  patterns?: ChoreographyPattern[];
  metadata?: {
    author?: string;
    description?: string;
    difficulty?: 'beginner' | 'moderate' | 'intense' | 'hiit';
    targetCaloriesBurn?: number;
    createdAt?: string;
    updatedAt?: string;
  };
}

export interface ChoreographyPatternItem {
  beatOffset: number;       // Offset in beats from pattern origin (e.g. 0, 1, 2, 3)
  action: ActionType;
  objectType: RhythmObjectType;
  lane: LaneType;
  cameraEffect?: CameraEffectType;
}

export interface ChoreographyPattern {
  id: string;
  name: string;
  description: string;
  category: 'boxing' | 'dodge' | 'hiit' | 'legs' | 'combo';
  durationInBeats: number;
  items: ChoreographyPatternItem[];
}
