import React, { useState } from 'react';
import {
  Video,
  Sparkles,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Sliders,
  Tv,
} from 'lucide-react';

interface VideoRecordingBarProps {
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  showWatermark: boolean;
  onToggleWatermark: () => void;
  channelName: string;
  workoutTitle: string;
  showSafeZones: boolean;
  onToggleSafeZones: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onExitVideoMode: () => void;
}

export const VideoRecordingBar: React.FC<VideoRecordingBarProps> = ({
  isPlaying,
  onPlay,
  onPause,
  onReset,
  isMuted,
  onToggleMute,
  showWatermark,
  onToggleWatermark,
  channelName,
  workoutTitle,
  showSafeZones,
  onToggleSafeZones,
  isFullscreen,
  onToggleFullscreen,
  onExitVideoMode,
}) => {
  return (
    <div
      id="video-recording-bar"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-[#0c0618]/90 backdrop-blur-2xl border border-white/20 px-5 py-2.5 rounded-2xl shadow-2xl flex items-center gap-4 z-50 select-none text-white"
    >
      {/* Playback Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={onReset}
          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition"
          title="Restart from 0.0s"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={isPlaying ? onPause : onPlay}
          className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#00f2ff] to-[#ff00ff] hover:opacity-90 text-black font-black text-xs flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,242,255,0.4)] transition"
        >
          {isPlaying ? <Pause className="w-4 h-4 fill-black" /> : <Play className="w-4 h-4 fill-black" />}
          {isPlaying ? 'PAUSE' : 'START AUTOPLAY'}
        </button>
      </div>

      {/* Audio Mute */}
      <button
        onClick={onToggleMute}
        className={`p-2 rounded-xl border transition ${
          isMuted
            ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
            : 'bg-white/10 text-white hover:bg-white/20 border-white/15'
        }`}
        title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
      >
        {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      </button>

      {/* Safe Zones / YouTube 16:9 Grid Guide */}
      <button
        onClick={onToggleSafeZones}
        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
          showSafeZones
            ? 'bg-[#00f2ff]/20 text-[#00f2ff] border-[#00f2ff]/40'
            : 'bg-white/5 text-white/60 hover:bg-white/10 border-white/10'
        }`}
        title="Toggle YouTube 16:9 Safe Zone Grid"
      >
        <Tv className="w-3.5 h-3.5" />
        <span>16:9 Guides</span>
      </button>

      {/* Fullscreen */}
      <button
        onClick={onToggleFullscreen}
        className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition"
        title="Toggle Fullscreen"
      >
        {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
      </button>

      {/* Return to Editor Mode */}
      <button
        onClick={onExitVideoMode}
        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-xs font-bold border border-white/15 transition"
      >
        Exit Video Mode
      </button>
    </div>
  );
};
