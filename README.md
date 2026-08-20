# Neon Rhythm Fitness Video Generator (Beat Motion Engine)

A browser-based, music-driven rhythm fitness video production generator and beatmap timeline editor designed for high-energy cardio boxing, agility workouts, and 16:9 1080p 60 FPS OBS recording.

---

## 1. Project Architecture

The codebase is strictly modularized into decoupled subsystems:

```
src/
├── core/                  # AudioClock, GameLoop, EventBus, ProjectManager (Save/Load)
├── rhythm/                # BeatGrid, TimingCalculator, BeatSynchronizer (BPM, Offsets, Snapping)
├── audio/                 # AudioEngine, WebAudioPlayer (Web Audio API), WaveformAnalyzer
├── beatmap/               # BeatmapData, PatternDefinition, TrackManager, Event Types
├── actions/               # FitnessActionRegistry, Action Definitions (Punches, Dodges, Squats)
├── obstacles/             # RhythmObjectRegistry, 3D Geometry Types (Orb, Ring, Block, Wall, Gate)
├── effects/               # ParticleSystem, ObjectPool, Hit Sparkle / Shockwave Emitters
├── camera/                # Camera3D (Perspective Matrix), CameraEffects (Shake, Tilt, FOV Kick)
├── renderer/              # IRenderer Interface, CanvasTunnelRenderer, RendererAdapter (Phaser/ThreeJS)
├── editor/                # BeatmapTimelineEditor, WaveformView, EventInspector, PatternLibraryModal
├── ui/                    # PoseGuide, ScoreComboHUD, EditorToolbar, VideoRecordingBar
├── themes/                # ThemeRegistry (Neon, Cyber, Synthwave, Futuristic)
├── config/                # AssetRegistry, DefaultConfig
└── utils/                 # Math3D, TimeFormatters, FileHandlers

public/
└── assets/
    ├── environments/      # Skybox and horizon backgrounds
    ├── tracks/            # Perspective floor grid textures
    ├── notes/             # 3D Note geometry and skins
    ├── obstacles/         # Evasive barriers, overhead beams, hurdles
    ├── pose-guides/       # Animated human movement guides
    ├── ui/                # Rating badges (PERFECT, SUPERB, GOOD, MISS)
    └── audio/             # Sound effects (hit_perfect.wav, hit_dodge.wav)
```

---

## 2. How Music Timing Works

Timing is governed by the monotonic **Web Audio API** clock rather than variable `setTimeout`/`setInterval`:
1. When music is loaded (`MP3`, `WAV`, `M4A`), `WebAudioPlayer` decodes the file using `audioContext.decodeAudioData()`.
2. `AudioClock.getCurrentTime()` returns `(audioContext.currentTime - startTime) + pauseOffset` with microsecond accuracy.
3. If no audio file is loaded, `AudioEngine` runs an internal procedural synth metronome at the configured BPM.
4. `WaveformAnalyzer` generates normalized peak bins used by `WaveformView` to render audio spikes with zero runtime lag.

---

## 3. How the Beatmap Works

Every rhythm event in the beatmap has a structured JSON representation:

```json
{
  "id": "evt_101",
  "time": 12.500,
  "action": "PUNCH_LEFT",
  "objectType": "Orb",
  "lane": "left",
  "travelTime": 1.5,
  "feedback": "PERFECT",
  "cameraEffect": "smallImpact"
}
```

- `time`: Exact timestamp (in seconds) when the note reaches the hit zone.
- `travelTime`: Time taken (in seconds) for the object to travel from the spawn horizon to the player.
- `BeatmapData.getVisibleEvents(currentTime, maxApproachTime)` performs window queries to return only active notes currently in flight.

---

## 4. How to Add a New Fitness Action

1. Add the action key to `ActionType` in `src/actions/types.ts`:
   ```ts
   export type ActionType = 'PUNCH_LEFT' | ... | 'HIGH_KICK';
   ```
2. Register its metadata in `src/actions/FitnessActionRegistry.ts`:
   ```ts
   HIGH_KICK: {
     id: 'HIGH_KICK',
     name: 'High Kick',
     shortName: 'KICK',
     category: 'cardio',
     defaultLane: 'center',
     color: '#ff8800',
     glowColor: 'rgba(255, 136, 0, 0.6)',
     poseAssetKey: 'pose.highKick',
     caloriesPerSec: 0.28,
     description: 'Explosive high kick strike',
     defaultTravelTime: 1.8,
   }
   ```
3. Add corresponding stick figure keyframe lines in `src/ui/PoseGuide.tsx`.

---

## 5. How to Add a New Rhythm Object

1. Add the geometry type to `RhythmObjectType` in `src/obstacles/types.ts`:
   ```ts
   export type RhythmObjectType = 'Orb' | 'Ring' | 'Block' | 'HexagonTarget';
   ```
2. Configure dimensions and properties in `src/obstacles/RhythmObjectRegistry.ts`.
3. Implement drawing logic in `CanvasTunnelRenderer.ts` (or the WebGL/Three.js shader mesh).

---

## 6. How to Replace Assets

All visual and audio assets are mapped in `src/config/AssetRegistry.ts`:
- Replace any SVG, PNG, WebP, or WAV file inside `/public/assets/...` with your commercial asset file.
- The game automatically loads the updated asset path without modifying gameplay or timing code.

---

## 7. How to Create a New Visual Theme

1. Define a `ThemeDefinition` in `src/themes/types.ts`.
2. Add the theme object to `src/themes/ThemeRegistry.ts`:
   ```ts
   export const THEME_COSMIC: ThemeDefinition = {
     id: 'cosmic',
     name: 'Cosmic Nebula',
     description: 'Deep violet space, starlight nebulae, and stellar flares',
     colors: { ... },
     particleGlowMultiplier: 1.4,
     bloomIntensity: 1.2,
     sunSegments: 12,
     fontFamily: 'sans-serif',
   };
   ```
3. Select the theme in the top toolbar or assign `"theme": "cosmic"` in `.rhythmproject.json`.

---

## 8. How to Add a New Choreography Pattern

Add the pattern definition to `CHOREOGRAPHY_PATTERNS` in `src/beatmap/PatternDefinition.ts`:

```ts
{
  id: 'PATTERN_CARDIO_BLAST',
  name: '8-Count Cardio Boxing Blast',
  description: 'Fast 8-beat sequence: alternating punches into double punch finisher',
  category: 'hiit',
  durationInBeats: 8,
  items: [
    { beatOffset: 0, action: 'PUNCH_LEFT', objectType: 'Orb', lane: 'left' },
    { beatOffset: 1, action: 'PUNCH_RIGHT', objectType: 'Orb', lane: 'right' },
    { beatOffset: 2, action: 'PUNCH_LEFT', objectType: 'Orb', lane: 'left' },
    { beatOffset: 3, action: 'PUNCH_RIGHT', objectType: 'Orb', lane: 'right' },
    { beatOffset: 4, action: 'SQUAT', objectType: 'Gate', lane: 'overhead' },
    { beatOffset: 6, action: 'DOUBLE_PUNCH', objectType: 'Block', lane: 'center', cameraEffect: 'heavyImpact' },
  ],
}
```

The pattern immediately becomes available in the Pattern Library modal and can be stamped onto the timeline at any beat timestamp.

---

## 9. How to Modify the Renderer

The visual rendering layer is isolated via `src/renderer/IRenderer.ts`:
- `init(container)`: Mounts canvas/WebGL viewport.
- `resize(width, height)`: Resizes frame buffers.
- `render(frameContext)`: Executed on requestAnimationFrame. Receives active notes, beat progress, audio timestamp, and delta time.
- `triggerHit(event, rating)`: Fires hit explosions, screen shake, and camera FOV kicks.

---

## 10. How to Migrate from Canvas2D to Phaser/WebGL or Three.js

To switch to a Three.js or Phaser 3D renderer:
1. Create `src/renderer/ThreeJSTunnelRenderer.ts` implementing `IRenderer`.
2. Update `RendererFactory.createRenderer('threejs')` in `src/renderer/RendererAdapter.ts`.
3. Zero modifications are required for audio import, BPM beat grid, timeline editor, choreography patterns, or project files.

---

## 11. How to Build and Run Locally

```bash
# Install dependencies
npm install

# Start Vite development server
npm run dev

# Build for production
npm run build

# Run TypeScript check
npm run lint
```
