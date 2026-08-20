/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GameSettings, WorkoutTrack, ThemeType } from '../types';
import { PRESET_TRACKS, THEMES } from '../data/presets';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Video, 
  Settings, 
  Eye, 
  Radio, 
  Music,
  Sliders,
  Palette,
  Sparkles
} from 'lucide-react';

interface WorkoutControlsProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onRestart: () => void;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  currentTrack: WorkoutTrack;
  onSelectTrack: (track: WorkoutTrack) => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  isRecordingMode: boolean;
  onToggleRecordingMode: () => void;
}

export const WorkoutControls: React.FC<WorkoutControlsProps> = ({
  isPlaying,
  onTogglePlay,
  onRestart,
  currentTime,
  duration,
  onSeek,
  currentTrack,
  onSelectTrack,
  settings,
  onUpdateSettings,
  isRecordingMode,
  onToggleRecordingMode,
}) => {
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div 
      id="workout-controls-bar"
      className="w-full bg-[#0a0614]/85 backdrop-blur-xl border-t border-white/10 px-4 py-3 flex flex-col gap-2.5 z-20 transition-colors"
    >
      {/* Top Slider & Progress Row */}
      <div className="w-full flex items-center gap-3">
        <span className="text-xs font-mono font-bold text-white/70 w-12 text-right">
          {formatTime(currentTime)}
        </span>

        {/* Scrubbable Timeline Track Slider */}
        <div className="relative flex-1 flex items-center">
          <input
            type="range"
            min="0"
            max={duration || 60}
            step="0.05"
            value={currentTime}
            onChange={(e) => onSeek(parseFloat(e.target.value))}
            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00f2ff] focus:outline-none"
          />
        </div>

        <span className="text-xs font-mono font-bold text-white/50 w-12">
          {formatTime(duration)}
        </span>
      </div>

      {/* Main Controls & Settings Row */}
      <div className="w-full flex flex-wrap items-center justify-between gap-3">
        {/* Left: Playback & Track Selector */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Play/Pause Button */}
          <button
            id="play-pause-workout-btn"
            onClick={onTogglePlay}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-r from-[#00f2ff] to-[#7000ff] text-white font-black transition-all shadow-[0_0_20px_rgba(0,242,255,0.4)] hover:brightness-110 active:scale-95"
            title={isPlaying ? 'Pause Workout' : 'Start Workout'}
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>

          {/* Restart Button */}
          <button
            id="restart-workout-btn"
            onClick={onRestart}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition border border-white/10"
            title="Restart to Beginning"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Preset Track Dropdown */}
          <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-xl border border-white/10">
            <span className="text-[11px] font-bold text-white/40 uppercase hidden md:inline">Track:</span>
            <select
              value={currentTrack.id}
              onChange={(e) => {
                const found = PRESET_TRACKS.find((t) => t.id === e.target.value);
                if (found) onSelectTrack(found);
              }}
              className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer pr-2"
            >
              {PRESET_TRACKS.map((track) => (
                <option key={track.id} value={track.id} className="bg-[#0e0720] text-white">
                  {track.title} ({track.bpm} BPM)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Center: Autoplay Status & Approach Speed */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Autoplay Toggle Badge */}
          <button
            id="toggle-autoplay-btn"
            onClick={() => onUpdateSettings({ autoplay: !settings.autoplay })}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all border ${
              settings.autoplay
                ? 'bg-[#00f2ff]/20 text-[#00f2ff] border-[#00f2ff]/40 shadow-[0_0_12px_rgba(0,242,255,0.3)]'
                : 'bg-white/5 text-white/50 border-white/10'
            }`}
            title="When active, workout automatically executes actions with perfect timing"
          >
            <Radio className={`w-3.5 h-3.5 ${settings.autoplay ? 'animate-pulse text-[#00f2ff]' : ''}`} />
            <span>AUTOPLAY: {settings.autoplay ? 'ON' : 'MANUAL'}</span>
          </button>

          {/* Approach Travel Speed */}
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-white/70 bg-white/5 px-2.5 py-1.5 rounded-xl border border-white/10">
            <Sliders className="w-3.5 h-3.5 text-[#00f2ff]" />
            <span>Speed:</span>
            <select
              value={settings.approachTime}
              onChange={(e) => onUpdateSettings({ approachTime: parseFloat(e.target.value) })}
              className="bg-transparent font-mono text-[#00f2ff] font-bold focus:outline-none cursor-pointer"
            >
              <option value="1.5" className="bg-[#0e0720]">Fast (1.5s)</option>
              <option value="2.0" className="bg-[#0e0720]">Normal (2.0s)</option>
              <option value="2.5" className="bg-[#0e0720]">Relaxed (2.5s)</option>
            </select>
          </div>
        </div>

        {/* Right: Audio, Theme & YouTube Recording Mode */}
        <div className="flex items-center gap-2">
          {/* Audio Music Toggle */}
          <button
            onClick={() => onUpdateSettings({ musicEnabled: !settings.musicEnabled })}
            className={`p-2 rounded-xl border transition ${
              settings.musicEnabled ? 'bg-white/10 text-[#00f2ff] border-[#00f2ff]/40' : 'bg-white/5 text-white/30 border-white/10'
            }`}
            title={settings.musicEnabled ? 'Synth Music Enabled' : 'Synth Music Muted'}
          >
            <Music className="w-4 h-4" />
          </button>

          {/* SFX Volume Toggle */}
          <button
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`p-2 rounded-xl border transition ${
              settings.soundEnabled ? 'bg-white/10 text-[#ff00ff] border-[#ff00ff]/40' : 'bg-white/5 text-white/30 border-white/10'
            }`}
            title={settings.soundEnabled ? 'Hit SFX Enabled' : 'Hit SFX Muted'}
          >
            {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Visual Theme Selector */}
          <div className="flex items-center gap-1 bg-white/5 px-2 py-1.5 rounded-xl border border-white/10">
            <Palette className="w-3.5 h-3.5 text-[#ffee00]" />
            <select
              value={settings.theme}
              onChange={(e) => onUpdateSettings({ theme: e.target.value as ThemeType })}
              className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
            >
              {Object.values(THEMES).map((t) => (
                <option key={t.id} value={t.id} className="bg-[#0e0720] text-white">
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* YouTube Video Recording Studio Mode Button */}
          <button
            id="youtube-recording-mode-btn"
            onClick={onToggleRecordingMode}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all border ${
              isRecordingMode 
                ? 'bg-red-500 text-white border-red-400 shadow-[0_0_20px_rgba(239,68,68,0.6)] animate-pulse'
                : 'bg-red-500/20 text-red-300 border-red-500/40 hover:bg-red-500/30'
            }`}
            title="Toggle Clean 16:9 YouTube Video Recording View"
          >
            <Video className="w-4 h-4" />
            <span>{isRecordingMode ? 'RECORDING' : 'RECORD VIEW'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
