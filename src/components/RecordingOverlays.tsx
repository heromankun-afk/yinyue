/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GameSettings, WorkoutTrack, ThemeConfig } from '../types';
import { Video, Sparkles, Music, Upload, X, Check, Keyboard } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface RecordingOverlaysProps {
  isRecordingMode: boolean;
  onExitRecordingMode: () => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  currentTrack: WorkoutTrack;
  countdown: number | null;
  theme: ThemeConfig;
}

export const RecordingOverlays: React.FC<RecordingOverlaysProps> = ({
  isRecordingMode,
  onExitRecordingMode,
  settings,
  onUpdateSettings,
  currentTrack,
  countdown,
  theme,
}) => {
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [channelInput, setChannelInput] = useState(settings.channelName || '@CyberFitStudio');
  const [titleInput, setTitleInput] = useState(settings.workoutTitle || currentTrack.title);
  const [showAudioUploadModal, setShowAudioUploadModal] = useState(false);
  const [customAudioFileName, setCustomAudioFileName] = useState<string | null>(null);

  const handleSaveWatermark = () => {
    onUpdateSettings({
      channelName: channelInput,
      workoutTitle: titleInput,
    });
    setShowSettingsModal(false);
  };

  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCustomAudioFileName(file.name);
    const fileUrl = URL.createObjectURL(file);
    soundEngine.loadCustomAudio(fileUrl);
    setShowAudioUploadModal(false);
  };

  return (
    <>
      {/* 1. Countdown Overlay (3, 2, 1, GO!) */}
      {countdown !== null && countdown > 0 && (
        <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center pointer-events-none select-none">
          <div className="flex flex-col items-center animate-bounce">
            <span 
              className="text-8xl sm:text-9xl font-black font-mono tracking-tighter"
              style={{
                color: theme.accent,
                textShadow: `0 0 50px ${theme.accent}`,
              }}
            >
              {countdown}
            </span>
            <span className="text-xl sm:text-2xl font-black uppercase tracking-widest text-white/90 mt-2">
              GET READY TO WORKOUT
            </span>
          </div>
        </div>
      )}

      {/* 2. Watermark / Channel & Track Title (Upper Center / Broadcast Style) */}
      {settings.showWatermark && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none select-none">
          <div className="px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/15 flex items-center gap-2.5 shadow-xl">
            <span 
              className="text-xs sm:text-sm font-black tracking-wider uppercase"
              style={{ color: theme.primary }}
            >
              {settings.channelName || '@CyberFitStudio'}
            </span>
            <span className="text-white/30 text-xs">|</span>
            <span className="text-xs sm:text-sm font-bold text-white/90">
              {settings.workoutTitle || currentTrack.title}
            </span>
            {isRecordingMode && (
              <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-red-500/30 text-red-400 border border-red-500/50">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                REC 16:9
              </span>
            )}
          </div>
        </div>
      )}

      {/* 3. Manual Keyboard Controls Guide (Bottom Center / Minimal) */}
      {!settings.autoplay && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 bg-black/70 backdrop-blur-md px-4 py-1.5 rounded-xl border border-white/10 flex items-center gap-3 text-[11px] text-white/80 font-mono select-none pointer-events-none">
          <Keyboard className="w-3.5 h-3.5 text-cyan-400" />
          <span>[Q/J] Left Punch</span>
          <span>[W/K] Right Punch</span>
          <span>[A/◀] Dodge L</span>
          <span>[D/▶] Dodge R</span>
          <span>[S/▼] Squat</span>
          <span>[Space/▲] Jump</span>
        </div>
      )}

      {/* 4. YouTube Recording Mode Floating Exit & Customizer Bar */}
      {isRecordingMode && (
        <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
          {/* Quick Watermark / Text Config */}
          <button
            onClick={() => setShowSettingsModal(true)}
            className="px-3 py-1.5 rounded-xl bg-black/70 hover:bg-black/90 text-white/80 hover:text-white text-xs font-semibold backdrop-blur-md border border-white/20 transition flex items-center gap-1.5 shadow-lg"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Customize Title</span>
          </button>

          {/* Upload Music Button */}
          <button
            onClick={() => setShowAudioUploadModal(true)}
            className="px-3 py-1.5 rounded-xl bg-black/70 hover:bg-black/90 text-white/80 hover:text-white text-xs font-semibold backdrop-blur-md border border-white/20 transition flex items-center gap-1.5 shadow-lg"
          >
            <Music className="w-3.5 h-3.5 text-cyan-400" />
            <span>{customAudioFileName ? 'Audio Loaded' : 'Upload Track'}</span>
          </button>

          {/* Exit Recording Mode */}
          <button
            id="exit-recording-mode-btn"
            onClick={onExitRecordingMode}
            className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition flex items-center gap-1 shadow-lg"
          >
            <X className="w-3.5 h-3.5" />
            <span>Exit Studio</span>
          </button>
        </div>
      )}

      {/* Watermark / Channel Title Customizer Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0e0720] border border-white/20 rounded-2xl w-full max-w-md p-5 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#00f2ff]" />
                Customize Video Overlay
              </h3>
              <button onClick={() => setShowSettingsModal(false)} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-xs text-white/80">
              <div className="flex flex-col gap-1">
                <label className="font-semibold">Channel / Creator Name:</label>
                <input
                  type="text"
                  value={channelInput}
                  onChange={(e) => setChannelInput(e.target.value)}
                  placeholder="@MyFitnessChannel"
                  className="bg-black border border-white/20 rounded-lg p-2.5 text-white text-xs focus:outline-none focus:border-[#00f2ff]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold">Workout / Episode Title:</label>
                <input
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="10-Min Cardio Boxing Burn"
                  className="bg-black border border-white/20 rounded-lg p-2.5 text-white text-xs focus:outline-none focus:border-[#00f2ff]"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="font-semibold">Show Watermark Overlay:</label>
                <input
                  type="checkbox"
                  checked={settings.showWatermark}
                  onChange={(e) => onUpdateSettings({ showWatermark: e.target.checked })}
                  className="w-4 h-4 accent-[#00f2ff]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white/70 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveWatermark}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#00f2ff] text-black hover:bg-[#00f2ff]/90 flex items-center gap-1 shadow-[0_0_15px_rgba(0,242,255,0.4)]"
              >
                <Check className="w-3.5 h-3.5" />
                Apply Overlays
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Audio Uploader Modal */}
      {showAudioUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0e0720] border border-white/20 rounded-2xl w-full max-w-md p-5 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Music className="w-4 h-4 text-[#00f2ff]" />
                Upload Custom Audio Track (.mp3 / .wav)
              </h3>
              <button onClick={() => setShowAudioUploadModal(false)} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-white/70 leading-relaxed">
              Upload your own copyright-free or workout music file to record YouTube videos with custom tracks. The rhythm gameplay and sound effects will synchronize automatically!
            </p>

            <label className="border-2 border-dashed border-white/20 hover:border-[#00f2ff] rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer bg-black/40 hover:bg-black/60 transition">
              <Upload className="w-8 h-8 text-[#00f2ff]" />
              <span className="text-xs font-bold text-white">Click or drag an audio file here</span>
              <span className="text-[10px] text-white/40">MP3, WAV, OGG, M4A supported</span>
              <input
                type="file"
                accept="audio/*"
                onChange={handleAudioFileUpload}
                className="hidden"
              />
            </label>

            {customAudioFileName && (
              <div className="text-xs text-emerald-400 font-mono bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20">
                ✓ Loaded: {customAudioFileName}
              </div>
            )}

            <div className="flex justify-end">
              <button
                onClick={() => setShowAudioUploadModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white/70 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
