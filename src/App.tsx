/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  ActionType, 
  TimelineNote, 
  WorkoutTrack, 
  GameSettings, 
  GameStats, 
  HitRating 
} from './types';
import { PRESET_TRACKS, THEMES, ACTION_CONFIG } from './data/presets';
import { soundEngine } from './audio/soundEngine';
import { NeonTunnelCanvas } from './components/NeonTunnelCanvas';
import { StickFigureGuide } from './components/StickFigureGuide';
import { ScoreComboHUD } from './components/ScoreComboHUD';
import { TimelineEditor } from './components/TimelineEditor';
import { WorkoutControls } from './components/WorkoutControls';
import { RecordingOverlays } from './components/RecordingOverlays';

export default function App() {
  // Workout Track & Timeline State
  const [currentTrack, setCurrentTrack] = useState<WorkoutTrack>(PRESET_TRACKS[0]);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  // Active pose on stick figure / player
  const [currentAction, setCurrentAction] = useState<ActionType | 'IDLE'>('IDLE');
  const activePoseTimeoutRef = useRef<number | null>(null);

  // Studio / Recording Viewport mode
  const [isRecordingMode, setIsRecordingMode] = useState<boolean>(false);
  const [isTimelineOpen, setIsTimelineOpen] = useState<boolean>(false);

  // Settings
  const [settings, setSettings] = useState<GameSettings>({
    autoplay: true,
    approachTime: 2.0,
    soundEnabled: true,
    musicEnabled: true,
    sfxVolume: 0.8,
    musicVolume: 0.45,
    theme: 'cyberpunk',
    showStickGuide: true,
    showHUD: true,
    showTimelineBar: true,
    showHitZones: true,
    showWatermark: true,
    channelName: '@NeonFitness',
    workoutTitle: '10-Min Cardio Boxing & Agility',
    viewMode: 'first-person',
    cameraShake: true,
    showPoseCountdown: true,
  });

  // Telemetry & Workout Stats
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    combo: 0,
    maxCombo: 0,
    perfectCount: 0,
    superbCount: 0,
    goodCount: 0,
    missCount: 0,
    calories: 0,
    accuracy: 100,
    heartRate: 128,
  });

  const theme = THEMES[settings.theme] || THEMES.cyberpunk;

  // Animation / Time synchronization references
  const lastFrameTimeRef = useRef<number | null>(null);
  const currentTimeRef = useRef<number>(0);
  currentTimeRef.current = currentTime;

  // Trigger pose action helper
  const triggerPose = useCallback((action: ActionType, durationMs: number = 380) => {
    setCurrentAction(action);
    if (activePoseTimeoutRef.current) {
      window.clearTimeout(activePoseTimeoutRef.current);
    }
    activePoseTimeoutRef.current = window.setTimeout(() => {
      setCurrentAction('IDLE');
    }, durationMs);
  }, []);

  // Handle Note Hit in Autoplay or Manual Play
  const handleNoteHit = useCallback((note: TimelineNote, rating: HitRating = 'PERFECT') => {
    // 1. Trigger Stick figure pose
    triggerPose(note.action, 420);

    // 2. Play Sound Effect
    if (settings.soundEnabled) {
      soundEngine.playActionHit(note.action, rating);
    }

    // 3. Update Workout Score & Stats
    const config = ACTION_CONFIG[note.action];
    const scoreVal = rating === 'SUPERB' ? 150 : rating === 'PERFECT' ? 100 : rating === 'GOOD' ? 50 : 0;
    const calVal = config ? config.caloriesPerHit : 0.4;

    setStats((prev) => {
      const newCombo = prev.combo + 1;
      const newMaxCombo = Math.max(prev.maxCombo, newCombo);
      const newScore = prev.score + scoreVal * (1 + Math.floor(newCombo / 10) * 0.1);
      const newCals = prev.calories + calVal;
      const totalHits = prev.perfectCount + prev.superbCount + prev.goodCount + prev.missCount + 1;
      const accurateHits = (rating === 'SUPERB' || rating === 'PERFECT' ? 1 : 0.75) + prev.perfectCount + prev.superbCount + (prev.goodCount * 0.75);
      const newAccuracy = (accurateHits / totalHits) * 100;

      return {
        ...prev,
        score: Math.round(newScore),
        combo: newCombo,
        maxCombo: newMaxCombo,
        calories: newCals,
        accuracy: Math.min(100, newAccuracy),
        perfectCount: rating === 'PERFECT' ? prev.perfectCount + 1 : prev.perfectCount,
        superbCount: rating === 'SUPERB' ? prev.superbCount + 1 : prev.superbCount,
        goodCount: rating === 'GOOD' ? prev.goodCount + 1 : prev.goodCount,
        currentRating: {
          text: rating,
          id: Date.now(),
          scoreVal,
        },
      };
    });
  }, [settings.soundEnabled, triggerPose]);

  // Autoplay Trigger callback from Canvas
  const handleCanvasNoteTrigger = useCallback((note: TimelineNote) => {
    if (settings.autoplay) {
      // Randomly award SUPERB or PERFECT for vibrant workout replay
      const rating: HitRating = Math.random() > 0.35 ? 'PERFECT' : 'SUPERB';
      handleNoteHit(note, rating);
    }
  }, [settings.autoplay, handleNoteHit]);

  // Main Playback Time Loop
  useEffect(() => {
    let animationId: number;

    const tick = (timestamp: number) => {
      if (!lastFrameTimeRef.current) {
        lastFrameTimeRef.current = timestamp;
      }
      const delta = (timestamp - lastFrameTimeRef.current) / 1000;
      lastFrameTimeRef.current = timestamp;

      if (isPlaying) {
        setCurrentTime((prevTime) => {
          const nextTime = prevTime + delta;
          if (nextTime >= currentTrack.duration) {
            setIsPlaying(false);
            soundEngine.stopProceduralMusic();
            soundEngine.pauseCustomAudio();
            return currentTrack.duration;
          }
          return nextTime;
        });
      }

      animationId = requestAnimationFrame(tick);
    };

    animationId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animationId);
      lastFrameTimeRef.current = null;
    };
  }, [isPlaying, currentTrack.duration]);

  // Toggle Play / Start with Countdown
  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      soundEngine.stopProceduralMusic();
      soundEngine.pauseCustomAudio();
      setCountdown(null);
    } else {
      if (currentTime >= currentTrack.duration) {
        setCurrentTime(0);
      }
      // Start 3-second countdown if at start
      if (currentTime < 0.5) {
        setCountdown(3);
        const countTimer = window.setInterval(() => {
          setCountdown((c) => {
            if (c === null || c <= 1) {
              window.clearInterval(countTimer);
              setIsPlaying(true);
              if (settings.musicEnabled) {
                soundEngine.startProceduralMusic(currentTrack.bpm);
              }
              soundEngine.playCustomAudio(0);
              return null;
            }
            return c - 1;
          });
        }, 800);
      } else {
        setIsPlaying(true);
        if (settings.musicEnabled) {
          soundEngine.startProceduralMusic(currentTrack.bpm);
        }
        soundEngine.playCustomAudio(currentTime);
      }
    }
  };

  // Restart to beginning
  const handleRestart = () => {
    setCurrentTime(0);
    setIsPlaying(false);
    soundEngine.stopProceduralMusic();
    soundEngine.seekCustomAudio(0);
    setStats({
      score: 0,
      combo: 0,
      maxCombo: 0,
      perfectCount: 0,
      superbCount: 0,
      goodCount: 0,
      missCount: 0,
      calories: 0,
      accuracy: 100,
      heartRate: currentTrack.bpm,
    });
    setCurrentAction('IDLE');
    setCountdown(null);
  };

  // Seek time
  const handleSeek = (newTime: number) => {
    const clamped = Math.max(0, Math.min(currentTrack.duration, newTime));
    setCurrentTime(clamped);
    soundEngine.seekCustomAudio(clamped);
  };

  // Switch Track
  const handleSelectTrack = (track: WorkoutTrack) => {
    setCurrentTrack(track);
    handleRestart();
  };

  // Update Settings
  const handleUpdateSettings = (newSettings: Partial<GameSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      if (newSettings.musicEnabled !== undefined || newSettings.soundEnabled !== undefined) {
        soundEngine.setVolumes(
          updated.musicEnabled ? updated.musicVolume : 0,
          updated.soundEnabled ? updated.sfxVolume : 0
        );
        if (!updated.musicEnabled) {
          soundEngine.stopProceduralMusic();
        } else if (isPlaying) {
          soundEngine.startProceduralMusic(currentTrack.bpm);
        }
      }
      return updated;
    });
  };

  // Manual Keyboard Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }

      const key = e.key.toLowerCase();
      let matchedAction: ActionType | null = null;

      if (key === 'q' || key === 'j') matchedAction = 'PUNCH_L';
      else if (key === 'w' || key === 'k') matchedAction = 'PUNCH_R';
      else if (key === 'a' || key === 'arrowleft') matchedAction = 'MOVE_L';
      else if (key === 'd' || key === 'arrowright') matchedAction = 'MOVE_R';
      else if (key === 's' || key === 'arrowdown') matchedAction = 'SQUAT';
      else if (key === ' ' || key === 'arrowup') {
        matchedAction = 'JUMP';
        e.preventDefault();
      }

      if (matchedAction) {
        triggerPose(matchedAction, 380);

        // Check if matching note is close in time
        const curr = currentTimeRef.current;
        const targetNote = currentTrack.notes.find(
          (n) => n.action === matchedAction && Math.abs(n.time - curr) <= 0.35
        );

        if (targetNote) {
          const diff = Math.abs(targetNote.time - curr);
          const rating: HitRating = diff < 0.12 ? 'SUPERB' : diff < 0.22 ? 'PERFECT' : 'GOOD';
          handleNoteHit(targetNote, rating);
        } else if (!settings.autoplay) {
          if (settings.soundEnabled) {
            soundEngine.playActionHit(matchedAction, 'GOOD');
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentTrack.notes, triggerPose, handleNoteHit, settings.autoplay, settings.soundEnabled]);

  // Find upcoming next note for pose guide preview
  const nextNote = currentTrack.notes.find((n) => n.time > currentTime) || null;

  return (
    <div 
      id="app-root-container"
      className="min-h-screen w-full bg-[#020205] text-white flex flex-col items-center justify-between overflow-hidden font-sans select-none"
    >
      {/* Top Header / Broadcast Bar (Hidden in full recording mode) */}
      {!isRecordingMode && (
        <header className="w-full bg-[#0a0614]/90 backdrop-blur-xl border-b border-white/10 px-4 py-2.5 flex items-center justify-between z-30">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#00f2ff] to-[#7000ff] flex items-center justify-center font-black text-white text-xs shadow-[0_0_15px_rgba(0,242,255,0.4)]">
              NR
            </div>
            <div>
              <h1 className="text-sm font-black tracking-wide text-white uppercase flex items-center gap-2">
                Neon Rhythm Fitness
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#00f2ff]/20 text-[#00f2ff] border border-[#00f2ff]/30">
                  16:9 Studio
                </span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-xs text-white/50">
              Auto-recording ready for YouTube workout channels
            </span>
          </div>
        </header>
      )}

      {/* 16:9 Dedicated Video Stage Frame Container */}
      <main 
        id="video-viewport-container"
        className={`relative flex-1 w-full flex items-center justify-center p-0 ${
          isRecordingMode ? 'max-w-none h-screen bg-[#020205]' : 'max-w-[1400px] p-2 sm:p-4'
        }`}
      >
        {/* 16:9 Aspect Ratio Frame Box */}
        <div 
          id="game-16-9-viewport"
          className="relative w-full aspect-video max-h-[85vh] rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-black flex items-center justify-center"
          style={{
            boxShadow: `0 0 60px rgba(0, 242, 255, 0.15)`,
          }}
        >
          {/* Main Neon Tunnel 3D Canvas */}
          <NeonTunnelCanvas
            currentTime={currentTime}
            notes={currentTrack.notes}
            approachTime={settings.approachTime}
            theme={theme}
            bpm={currentTrack.bpm}
            currentAction={currentAction}
            cameraShake={settings.cameraShake}
            viewMode={settings.viewMode}
            onNoteTrigger={handleCanvasNoteTrigger}
          />

          {/* Upper Left: Dynamic Stick-Figure Pose Guide */}
          {settings.showStickGuide && (
            <div className="absolute top-4 left-4 z-20">
              <StickFigureGuide
                currentAction={currentAction}
                nextNote={nextNote}
                currentTime={currentTime}
                theme={theme}
                bpm={currentTrack.bpm}
              />
            </div>
          )}

          {/* Upper Right: Score & Combo Feedback HUD */}
          {settings.showHUD && (
            <div className="absolute top-4 right-4 z-20">
              <ScoreComboHUD
                stats={stats}
                theme={theme}
                bpm={currentTrack.bpm}
              />
            </div>
          )}

          {/* Broadcast Overlays (Watermark, Countdown, Custom audio, Rec tag) */}
          <RecordingOverlays
            isRecordingMode={isRecordingMode}
            onExitRecordingMode={() => setIsRecordingMode(false)}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            currentTrack={currentTrack}
            countdown={countdown}
            theme={theme}
          />
        </div>
      </main>

      {/* Interactive Timeline Sequencer & Editor (Collapsible on bottom) */}
      {!isRecordingMode && (
        <TimelineEditor
          currentTrack={currentTrack}
          currentTime={currentTime}
          onSeek={handleSeek}
          onUpdateNotes={(updatedNotes) => {
            setCurrentTrack((prev) => ({ ...prev, notes: updatedNotes }));
          }}
          theme={theme}
          isOpen={isTimelineOpen}
          onToggleOpen={() => setIsTimelineOpen((open) => !open)}
        />
      )}

      {/* Workout Control Bar on Bottom (Playback, Autoplay, Track, Themes, Rec Mode) */}
      {!isRecordingMode && (
        <WorkoutControls
          isPlaying={isPlaying}
          onTogglePlay={handleTogglePlay}
          onRestart={handleRestart}
          currentTime={currentTime}
          duration={currentTrack.duration}
          onSeek={handleSeek}
          currentTrack={currentTrack}
          onSelectTrack={handleSelectTrack}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          isRecordingMode={isRecordingMode}
          onToggleRecordingMode={() => setIsRecordingMode(true)}
        />
      )}
    </div>
  );
}
