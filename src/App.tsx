/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AudioEngine } from './audio/AudioEngine';
import { AudioClock } from './core/AudioClock';
import { BeatmapData } from './beatmap/BeatmapData';
import { BeatGrid } from './rhythm/BeatGrid';
import { IRenderer } from './renderer/IRenderer';
import { CanvasTunnelRenderer } from './renderer/CanvasTunnelRenderer';
import { DEFAULT_WORKOUT_PROJECT, ProjectManager } from './core/ProjectManager';
import { getTheme, THEME_NEON } from './themes/ThemeRegistry';
import { ThemeDefinition } from './themes/types';
import { BeatmapEvent, BeatmapProject, HitFeedbackType } from './beatmap/types';
import { ActionType } from './actions/types';
import { TimingCalculator } from './rhythm/TimingCalculator';
import { WaveformAnalyzer } from './audio/WaveformAnalyzer';

// Modular UI Components
import { EditorToolbar } from './ui/EditorToolbar';
import { PoseGuide } from './ui/PoseGuide';
import { ScoreComboHUD } from './ui/ScoreComboHUD';
import { VideoRecordingBar } from './ui/VideoRecordingBar';
import { BeatmapTimelineEditor } from './editor/BeatmapTimelineEditor';

export default function App() {
  // --- Core Engines & Data References ---
  const audioEngineRef = useRef<AudioEngine>(new AudioEngine());
  const audioClockRef = useRef<AudioClock>(new AudioClock(audioEngineRef.current));
  const rendererRef = useRef<IRenderer>(new CanvasTunnelRenderer());

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // --- Project & Beatmap State ---
  const [project, setProject] = useState<BeatmapProject>(DEFAULT_WORKOUT_PROJECT);
  const [beatmapData] = useState<BeatmapData>(new BeatmapData(DEFAULT_WORKOUT_PROJECT.events));
  const [beatGrid, setBeatGrid] = useState<BeatGrid>(
    new BeatGrid({
      bpm: DEFAULT_WORKOUT_PROJECT.bpm,
      beatOffset: DEFAULT_WORKOUT_PROJECT.beatOffset,
      timeSignature: DEFAULT_WORKOUT_PROJECT.timeSignature,
      beatDivision: DEFAULT_WORKOUT_PROJECT.beatDivision,
    })
  );

  // --- Audio & Waveform State ---
  const [musicFileName, setMusicFileName] = useState<string>(DEFAULT_WORKOUT_PROJECT.musicFileName);
  const [waveformPeaks, setWaveformPeaks] = useState<Float32Array | null>(() =>
    WaveformAnalyzer.generateSyntheticWaveform(DEFAULT_WORKOUT_PROJECT.audioDuration, DEFAULT_WORKOUT_PROJECT.bpm, 1500)
  );
  const [duration, setDuration] = useState<number>(DEFAULT_WORKOUT_PROJECT.audioDuration);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // --- Application Mode & Theme ---
  const [mode, setMode] = useState<'editor' | 'video'>('editor');
  const [currentTheme, setCurrentTheme] = useState<ThemeDefinition>(getTheme(DEFAULT_WORKOUT_PROJECT.theme));

  // --- Live Gameplay & Pose Guide Telemetry ---
  const [currentAction, setCurrentAction] = useState<ActionType>('REST');
  const [upcomingAction, setUpcomingAction] = useState<ActionType | undefined>(undefined);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [caloriesBurned, setCaloriesBurned] = useState<number>(0);
  const [latestRating, setLatestRating] = useState<HitFeedbackType | null>(null);
  const [ratingTriggerId, setRatingTriggerId] = useState<number>(0);

  // --- Studio Overlays & Safe Zones ---
  const [showWatermark, setShowWatermark] = useState<boolean>(true);
  const [showSafeZones, setShowSafeZones] = useState<boolean>(false);
  const [channelName, setChannelName] = useState<string>('@NeonFitnessStudio');
  const [workoutTitle, setWorkoutTitle] = useState<string>(DEFAULT_WORKOUT_PROJECT.name);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Version counter to force re-renders on beatmap mutations
  const [, setBeatmapVersion] = useState<number>(0);

  // Initialize Canvas Renderer
  useEffect(() => {
    if (canvasRef.current) {
      rendererRef.current.init(canvasRef.current);
      rendererRef.current.setTheme(currentTheme);
    }
    return () => {
      rendererRef.current.destroy();
    };
  }, []);

  // Update theme in renderer
  useEffect(() => {
    rendererRef.current.setTheme(currentTheme);
  }, [currentTheme]);

  // Handle Resize for 16:9 canvas
  const handleResize = useCallback(() => {
    if (canvasRef.current && containerRef.current) {
      const w = 1920;
      const h = 1080;
      rendererRef.current.resize(w, h);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, [handleResize]);

  // Master 60 FPS Game Loop
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const engineTime = audioClockRef.current.getCurrentTime();
      setCurrentTime(engineTime);

      const bpm = beatGrid.getConfig().bpm;
      const beatPos = beatGrid.getBeatPosition(engineTime);

      // Query active events from beatmap engine
      const activeEvents = beatmapData.getVisibleEvents(engineTime, 2.5, 0.2);

      // Check upcoming actions for Pose Guide
      const upcoming = activeEvents.find((e) => e.time > engineTime);
      if (upcoming) {
        setUpcomingAction(upcoming.action);
      } else {
        setUpcomingAction(undefined);
      }

      // Check hit note arrival at hit zone (autoplay evaluation)
      for (const evt of activeEvents) {
        if (!audioClockRef.current.hasTriggered(evt.id)) {
          // Object arrives at hit zone window
          if (engineTime >= evt.time - 0.04) {
            audioClockRef.current.markTriggered(evt.id);

            const hitResult = TimingCalculator.evaluateHit(engineTime, evt.time, combo);
            const finalRating = evt.feedback || hitResult.rating;

            // Trigger visual hit burst & camera effect
            rendererRef.current.triggerHit(evt, finalRating);
            audioEngineRef.current.playHitSound(finalRating);

            // Update Pose Guide
            setCurrentAction(evt.action);

            // Update Score & Combo
            if (finalRating !== 'MISS') {
              setScore((s) => s + hitResult.finalScore);
              setCombo((c) => {
                const nextCombo = c + 1;
                setMaxCombo((mc) => Math.max(mc, nextCombo));
                return nextCombo;
              });
              setCaloriesBurned((cal) => cal + 0.15);
            } else {
              setCombo(0);
            }

            setLatestRating(finalRating);
            setRatingTriggerId(Date.now());
          }
        }
      }

      // Render 3D scene
      rendererRef.current.render({
        currentTime: engineTime,
        bpm,
        beatProgress: beatPos.fraction,
        activeEvents,
        combo,
        score,
        width: 1920,
        height: 1080,
        dt,
      });

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [beatGrid, beatmapData, combo, score]);

  // Audio Playback Handlers
  const handlePlay = () => {
    audioClockRef.current.play(currentTime);
    setIsPlaying(true);
  };

  const handlePause = () => {
    const pauseTime = audioClockRef.current.pause();
    setCurrentTime(pauseTime);
    setIsPlaying(false);
  };

  const handleSeek = (timeSec: number) => {
    audioClockRef.current.seek(timeSec);
    setCurrentTime(timeSec);
  };

  const handleReset = () => {
    handleSeek(0);
    setScore(0);
    setCombo(0);
    setCaloriesBurned(0);
    setCurrentAction('REST');
    audioClockRef.current.resetTriggeredSet();
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioEngineRef.current.setVolume(nextMuted ? 0 : 0.8);
  };

  // Music Import Handler (MP3 / WAV / M4A)
  const handleImportMusic = async (file: File) => {
    try {
      const { buffer, peaks, duration: audioDur } = await audioEngineRef.current.loadAudioFile(file);
      setMusicFileName(file.name);
      setWaveformPeaks(peaks);
      setDuration(audioDur);
      setProject((p) => ({
        ...p,
        musicFileName: file.name,
        audioDuration: audioDur,
      }));
      handleSeek(0);
    } catch (err) {
      console.error('Audio import failed:', err);
    }
  };

  // Project Export & Import
  const handleExportProject = () => {
    const projectToSave: BeatmapProject = {
      ...project,
      bpm: beatGrid.getConfig().bpm,
      beatOffset: beatGrid.getConfig().beatOffset,
      beatDivision: beatGrid.getConfig().beatDivision,
      theme: currentTheme.id,
      audioDuration: duration,
      events: beatmapData.getEvents(),
      name: workoutTitle,
    };
    ProjectManager.downloadProjectFile(projectToSave);
  };

  const handleImportProject = async (file: File) => {
    try {
      const text = await file.text();
      const imported = ProjectManager.importFromJson(text);
      setProject(imported);
      setWorkoutTitle(imported.name);
      beatmapData.setEvents(imported.events);
      beatGrid.updateConfig({
        bpm: imported.bpm,
        beatOffset: imported.beatOffset,
        beatDivision: imported.beatDivision,
      });
      setCurrentTheme(getTheme(imported.theme));
      setBeatmapVersion((v) => v + 1);
      handleSeek(0);
    } catch (err) {
      console.error('Project import failed:', err);
    }
  };

  // Beat Grid Settings Update
  const handleUpdateGrid = (newBpm: number, newOffset: number, newDivision: number) => {
    beatGrid.updateConfig({
      bpm: newBpm,
      beatOffset: newOffset,
      beatDivision: newDivision,
    });
    setBeatGrid(new BeatGrid(beatGrid.getConfig()));
  };

  // Fullscreen toggle
  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      id="app-root-container"
      className="min-h-screen w-full bg-[#020205] text-white flex flex-col items-center justify-between overflow-hidden font-sans select-none"
    >
      {/* Top Header / Editor Toolbar (Hidden in Video Mode) */}
      {mode === 'editor' && (
        <EditorToolbar
          mode={mode}
          onSetMode={setMode}
          beatGrid={beatGrid}
          onUpdateGrid={handleUpdateGrid}
          currentTheme={currentTheme}
          onSelectTheme={(id) => setCurrentTheme(getTheme(id))}
          onImportMusic={handleImportMusic}
          onExportProject={handleExportProject}
          onImportProject={handleImportProject}
          musicFileName={musicFileName}
        />
      )}

      {/* Main 16:9 Video Canvas Frame Viewport */}
      <main
        id="video-viewport-container"
        ref={containerRef}
        className={`relative flex-1 w-full flex items-center justify-center p-0 ${
          mode === 'video' ? 'max-w-none h-screen bg-[#020205]' : 'max-w-[1440px] p-2 sm:p-4'
        }`}
      >
        {/* 16:9 Aspect Ratio Game Box */}
        <div
          id="game-16-9-viewport"
          className="relative w-full aspect-video max-h-[85vh] rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-black flex items-center justify-center"
          style={{
            boxShadow: `0 0 60px ${currentTheme.colors.primary}22`,
          }}
        >
          {/* Main 3D Canvas */}
          <canvas
            ref={canvasRef}
            width={1920}
            height={1080}
            className="w-full h-full object-contain"
          />

          {/* YouTube 16:9 Safe Zone Grid Overlay */}
          {showSafeZones && (
            <div className="absolute inset-0 pointer-events-none border-2 border-dashed border-[#00f2ff]/30 flex flex-col justify-between p-8">
              <div className="flex justify-between text-[10px] font-mono text-[#00f2ff]/50">
                <span>SAFE ZONE TOP-LEFT</span>
                <span>YOUTUBE 16:9 (1920x1080)</span>
                <span>SAFE ZONE TOP-RIGHT</span>
              </div>
              <div className="w-full border-t border-dashed border-white/10" />
              <div className="flex justify-between text-[10px] font-mono text-[#00f2ff]/50">
                <span>BOTTOM-LEFT CUE</span>
                <span>CENTER HIT TARGET</span>
                <span>BOTTOM-RIGHT HUD</span>
              </div>
            </div>
          )}

          {/* Upper-Left: Animated Pose Guide */}
          <div className="absolute top-4 left-4 z-30">
            <PoseGuide
              currentAction={currentAction}
              upcomingAction={upcomingAction}
              bpm={beatGrid.getConfig().bpm}
              beatProgress={beatGrid.getBeatPosition(currentTime).fraction}
            />
          </div>

          {/* Upper-Right: Score / Combo HUD */}
          <div className="absolute top-4 right-4 z-30">
            <ScoreComboHUD
              score={score}
              combo={combo}
              maxCombo={maxCombo}
              caloriesBurned={caloriesBurned}
              bpm={beatGrid.getConfig().bpm}
              latestRating={latestRating}
              ratingTriggerId={ratingTriggerId}
              currentTime={currentTime}
              totalDuration={duration}
            />
          </div>

          {/* Watermark & Channel Title Overlay */}
          {showWatermark && (
            <div className="absolute bottom-4 left-4 z-30 pointer-events-none flex flex-col items-start bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
              <span className="text-xs font-black text-white tracking-wider">
                {workoutTitle}
              </span>
              <span className="text-[10px] font-bold text-[#00f2ff]">
                {channelName}
              </span>
            </div>
          )}
        </div>
      </main>

      {/* Mode-Specific Bottom Controls */}
      {mode === 'editor' ? (
        <BeatmapTimelineEditor
          beatmapData={beatmapData}
          beatGrid={beatGrid}
          currentTime={currentTime}
          duration={duration}
          isPlaying={isPlaying}
          peaks={waveformPeaks}
          onPlay={handlePlay}
          onPause={handlePause}
          onSeek={handleSeek}
          onBeatmapChanged={() => setBeatmapVersion((v) => v + 1)}
        />
      ) : (
        <VideoRecordingBar
          isPlaying={isPlaying}
          onPlay={handlePlay}
          onPause={handlePause}
          onReset={handleReset}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          showWatermark={showWatermark}
          onToggleWatermark={() => setShowWatermark(!showWatermark)}
          channelName={channelName}
          workoutTitle={workoutTitle}
          showSafeZones={showSafeZones}
          onToggleSafeZones={() => setShowSafeZones(!showSafeZones)}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
          onExitVideoMode={() => setMode('editor')}
        />
      )}
    </div>
  );
}
