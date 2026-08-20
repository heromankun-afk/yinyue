import { BeatmapProject, BeatmapEvent } from '../beatmap/types';
import { CHOREOGRAPHY_PATTERNS } from '../beatmap/PatternDefinition';

export const DEFAULT_WORKOUT_PROJECT: BeatmapProject = {
  version: '2.0.0',
  id: 'workout_001_synth_surge',
  name: '10-Min Cardio Boxing Surge (128 BPM)',
  musicFileName: 'CyberSurge_128BPM.synth',
  audioDuration: 180, // 3-minute sample track
  bpm: 128,
  beatOffset: 0.08,
  timeSignature: [4, 4],
  beatDivision: 4, // 1/4 quarter note snap
  theme: 'neon',
  approachTime: 1.5,
  metadata: {
    author: 'Rhythm Fitness Studio',
    description: 'High-energy cardio jab-cross cadence, weave dodges, and squat gates.',
    difficulty: 'moderate',
    targetCaloriesBurn: 45,
    createdAt: new Date().toISOString(),
  },
  patterns: CHOREOGRAPHY_PATTERNS,
  events: [
    // Measure 1 (Warmup rhythm punches)
    { id: 'e1', time: 1.00, action: 'PUNCH_LEFT', objectType: 'Orb', lane: 'left', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'smallImpact' },
    { id: 'e2', time: 1.47, action: 'PUNCH_RIGHT', objectType: 'Orb', lane: 'right', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'smallImpact' },
    { id: 'e3', time: 1.94, action: 'PUNCH_LEFT', objectType: 'Orb', lane: 'left', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'smallImpact' },
    { id: 'e4', time: 2.41, action: 'PUNCH_RIGHT', objectType: 'Orb', lane: 'right', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'smallImpact' },

    // Measure 2 (Dodges)
    { id: 'e5', time: 2.88, action: 'DODGE_LEFT', objectType: 'Wall', lane: 'right', travelTime: 1.8, feedback: 'SUPERB', cameraEffect: 'tiltLeft' },
    { id: 'e6', time: 3.82, action: 'DODGE_RIGHT', objectType: 'Wall', lane: 'left', travelTime: 1.8, feedback: 'SUPERB', cameraEffect: 'tiltRight' },

    // Measure 3 (Double Punch Impact)
    { id: 'e7', time: 4.75, action: 'DOUBLE_PUNCH', objectType: 'Block', lane: 'center', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'heavyImpact' },
    { id: 'e8', time: 5.69, action: 'REST', objectType: 'Ring', lane: 'center', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'none' },

    // Measure 4 (Squat Beam)
    { id: 'e9', time: 6.63, action: 'SQUAT', objectType: 'Gate', lane: 'overhead', travelTime: 2.0, feedback: 'PERFECT', cameraEffect: 'fovKick' },
    { id: 'e10', time: 7.56, action: 'REST', objectType: 'Ring', lane: 'center', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'none' },

    // Measure 5 (Rapid Alternating Punch Cadence)
    { id: 'e11', time: 8.50, action: 'PUNCH_LEFT', objectType: 'Orb', lane: 'left', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'smallImpact' },
    { id: 'e12', time: 8.97, action: 'PUNCH_RIGHT', objectType: 'Orb', lane: 'right', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'smallImpact' },
    { id: 'e13', time: 9.44, action: 'PUNCH_LEFT', objectType: 'Orb', lane: 'left', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'smallImpact' },
    { id: 'e14', time: 9.91, action: 'PUNCH_RIGHT', objectType: 'Orb', lane: 'right', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'smallImpact' },

    // Measure 6 (Plyometric Jump hurdle)
    { id: 'e15', time: 10.38, action: 'JUMP', objectType: 'Wave', lane: 'low', travelTime: 1.8, feedback: 'PERFECT', cameraEffect: 'dropShake' },
    { id: 'e16', time: 11.31, action: 'REST', objectType: 'Ring', lane: 'center', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'none' },

    // Measure 7 (Sprint burst + finisher)
    { id: 'e17', time: 12.25, action: 'RUN_IN_PLACE', objectType: 'Ring', lane: 'center', travelTime: 2.0, feedback: 'PERFECT', cameraEffect: 'fovKick' },
    { id: 'e18', time: 13.19, action: 'PUNCH_LEFT', objectType: 'Orb', lane: 'left', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'smallImpact' },
    { id: 'e19', time: 13.66, action: 'PUNCH_RIGHT', objectType: 'Orb', lane: 'right', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'smallImpact' },
    { id: 'e20', time: 14.13, action: 'DOUBLE_PUNCH', objectType: 'Block', lane: 'center', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'heavyImpact' },

    // Measure 8-10 (Extended Buildup)
    { id: 'e21', time: 15.06, action: 'DODGE_LEFT', objectType: 'Wall', lane: 'right', travelTime: 1.8, feedback: 'SUPERB', cameraEffect: 'tiltLeft' },
    { id: 'e22', time: 16.00, action: 'DODGE_RIGHT', objectType: 'Wall', lane: 'left', travelTime: 1.8, feedback: 'SUPERB', cameraEffect: 'tiltRight' },
    { id: 'e23', time: 16.94, action: 'SQUAT', objectType: 'Gate', lane: 'overhead', travelTime: 2.0, feedback: 'PERFECT', cameraEffect: 'fovKick' },
    { id: 'e24', time: 17.88, action: 'PUNCH_LEFT', objectType: 'Orb', lane: 'left', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'smallImpact' },
    { id: 'e25', time: 18.35, action: 'PUNCH_RIGHT', objectType: 'Orb', lane: 'right', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'smallImpact' },
    { id: 'e26', time: 18.82, action: 'DOUBLE_PUNCH', objectType: 'Block', lane: 'center', travelTime: 1.5, feedback: 'PERFECT', cameraEffect: 'heavyImpact' },
  ],
};

export class ProjectManager {
  public static exportToJson(project: BeatmapProject): string {
    return JSON.stringify(project, null, 2);
  }

  public static importFromJson(jsonString: string): BeatmapProject {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || !Array.isArray(parsed.events)) {
        throw new Error('Invalid project JSON: missing events array.');
      }
      return {
        version: parsed.version || '2.0.0',
        id: parsed.id || `project_${Date.now()}`,
        name: parsed.name || 'Untitled Workout Project',
        musicFileName: parsed.musicFileName || 'custom.mp3',
        musicUrl: parsed.musicUrl,
        audioDuration: parsed.audioDuration || 180,
        bpm: parsed.bpm || 128,
        beatOffset: typeof parsed.beatOffset === 'number' ? parsed.beatOffset : 0,
        timeSignature: parsed.timeSignature || [4, 4],
        beatDivision: parsed.beatDivision || 4,
        theme: parsed.theme || 'neon',
        approachTime: parsed.approachTime || 1.5,
        events: parsed.events,
        patterns: parsed.patterns || CHOREOGRAPHY_PATTERNS,
        metadata: parsed.metadata,
      };
    } catch (err) {
      throw new Error(`Failed to parse project JSON: ${(err as Error).message}`);
    }
  }

  public static downloadProjectFile(project: BeatmapProject): void {
    const jsonStr = ProjectManager.exportToJson(project);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = project.name.replace(/[^a-z0-9_-]/gi, '_').toLowerCase();
    a.href = url;
    a.download = `${safeName}.rhythmproject.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
