import React, { useRef } from 'react';
import { BeatGrid } from '../rhythm/BeatGrid';
import { ThemeDefinition } from '../themes/types';
import { THEMES } from '../themes/ThemeRegistry';
import {
  Upload,
  Download,
  Music,
  Video,
  Edit3,
  Palette,
  Sliders,
  Sparkles,
  Layers,
  FolderOpen,
} from 'lucide-react';

interface EditorToolbarProps {
  mode: 'editor' | 'video';
  onSetMode: (mode: 'editor' | 'video') => void;
  beatGrid: BeatGrid;
  onUpdateGrid: (bpm: number, offset: number, division: number) => void;
  currentTheme: ThemeDefinition;
  onSelectTheme: (themeId: string) => void;
  onImportMusic: (file: File) => void;
  onExportProject: () => void;
  onImportProject: (file: File) => void;
  musicFileName: string;
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  mode,
  onSetMode,
  beatGrid,
  onUpdateGrid,
  currentTheme,
  onSelectTheme,
  onImportMusic,
  onExportProject,
  onImportProject,
  musicFileName,
}) => {
  const musicInputRef = useRef<HTMLInputElement | null>(null);
  const projectInputRef = useRef<HTMLInputElement | null>(null);

  const gridConfig = beatGrid.getConfig();

  const handleMusicFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportMusic(file);
    }
  };

  const handleProjectFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportProject(file);
    }
  };

  return (
    <header
      id="editor-top-toolbar"
      className="w-full bg-[#0a0614]/95 backdrop-blur-xl border-b border-white/10 px-4 py-2 flex items-center justify-between z-30 select-none"
    >
      {/* Brand & Project Info */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#00f2ff] to-[#7000ff] flex items-center justify-center font-black text-white text-xs shadow-[0_0_15px_rgba(0,242,255,0.4)]">
          NR
        </div>
        <div>
          <h1 className="text-sm font-black tracking-wider text-white flex items-center gap-2">
            RHYTHM FITNESS ENGINE
            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-[#00f2ff]/20 text-[#00f2ff] border border-[#00f2ff]/30">
              16:9 Studio
            </span>
          </h1>
          <div className="flex items-center gap-2 text-[11px] text-white/50">
            <span className="truncate max-w-[160px] text-white/70 font-mono">
              🎵 {musicFileName}
            </span>
          </div>
        </div>
      </div>

      {/* Center Settings: BPM, Beat Offset, Division */}
      {mode === 'editor' && (
        <div className="hidden md:flex items-center gap-3 bg-black/40 px-3 py-1.5 rounded-xl border border-white/10 text-xs">
          {/* BPM */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold text-white/50">BPM:</span>
            <input
              type="number"
              min="40"
              max="240"
              value={gridConfig.bpm}
              onChange={(e) => onUpdateGrid(parseInt(e.target.value) || 120, gridConfig.beatOffset, gridConfig.beatDivision)}
              className="w-14 bg-black/60 border border-white/20 rounded p-1 text-white font-mono text-center text-xs focus:outline-none focus:border-[#00f2ff]"
            />
          </div>

          {/* Beat Offset (seconds) */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold text-white/50">OFFSET (s):</span>
            <input
              type="number"
              step="0.01"
              value={gridConfig.beatOffset}
              onChange={(e) => onUpdateGrid(gridConfig.bpm, parseFloat(e.target.value) || 0, gridConfig.beatDivision)}
              className="w-16 bg-black/60 border border-white/20 rounded p-1 text-white font-mono text-center text-xs focus:outline-none focus:border-[#00f2ff]"
            />
          </div>

          {/* Beat Division */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold text-white/50">GRID:</span>
            <select
              value={gridConfig.beatDivision}
              onChange={(e) => onUpdateGrid(gridConfig.bpm, gridConfig.beatOffset, parseInt(e.target.value))}
              className="bg-black/60 border border-white/20 rounded p-1 text-white text-xs focus:outline-none focus:border-[#00f2ff]"
            >
              <option value="1">1/1 (Measure)</option>
              <option value="2">1/2 (Half)</option>
              <option value="4">1/4 (Quarter)</option>
              <option value="8">1/8 (Eighth)</option>
              <option value="16">1/16 (Sixteenth)</option>
            </select>
          </div>

          {/* Theme Selector */}
          <div className="flex items-center gap-1.5 pl-2 border-l border-white/10">
            <Palette className="w-3.5 h-3.5 text-[#ff00ff]" />
            <select
              value={currentTheme.id}
              onChange={(e) => onSelectTheme(e.target.value)}
              className="bg-black/60 border border-white/20 rounded p-1 text-white text-xs focus:outline-none focus:border-[#ff00ff]"
            >
              {Object.values(THEMES).map((thm) => (
                <option key={thm.id} value={thm.id} className="bg-neutral-900 text-white">
                  {thm.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Right Controls: Import/Export & Mode Switcher */}
      <div className="flex items-center gap-2">
        {/* Hidden File Inputs */}
        <input
          type="file"
          ref={musicInputRef}
          accept="audio/mp3,audio/wav,audio/m4a,audio/*"
          onChange={handleMusicFileChange}
          className="hidden"
        />
        <input
          type="file"
          ref={projectInputRef}
          accept=".json,application/json"
          onChange={handleProjectFileChange}
          className="hidden"
        />

        {mode === 'editor' && (
          <>
            {/* Import Music Button */}
            <button
              onClick={() => musicInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 border border-white/15 transition"
              title="Import local MP3 / WAV / M4A track"
            >
              <Music className="w-3.5 h-3.5 text-[#00f2ff]" />
              <span className="hidden sm:inline">Import Audio</span>
            </button>

            {/* Project Open / Export Dropdown buttons */}
            <button
              onClick={() => projectInputRef.current?.click()}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-white/70 hover:text-white border border-white/10 transition"
              title="Open Project JSON"
            >
              <FolderOpen className="w-4 h-4" />
            </button>

            <button
              onClick={onExportProject}
              className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-white/70 hover:text-white border border-white/10 transition"
              title="Save / Export .rhythmproject.json"
            >
              <Download className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Mode Switcher Toggle (EDITOR MODE vs VIDEO MODE) */}
        <div className="flex items-center bg-black/60 p-1 rounded-xl border border-white/15">
          <button
            onClick={() => onSetMode('editor')}
            className={`px-3 py-1 rounded-lg text-xs font-black flex items-center gap-1.5 transition ${
              mode === 'editor'
                ? 'bg-[#00f2ff] text-black shadow-[0_0_10px_rgba(0,242,255,0.4)]'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Edit3 className="w-3 h-3" />
            EDITOR
          </button>
          <button
            onClick={() => onSetMode('video')}
            className={`px-3 py-1 rounded-lg text-xs font-black flex items-center gap-1.5 transition ${
              mode === 'video'
                ? 'bg-gradient-to-r from-[#ff00ff] to-[#7000ff] text-white shadow-[0_0_12px_rgba(255,0,255,0.4)]'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Video className="w-3 h-3" />
            VIDEO MODE
          </button>
        </div>
      </div>
    </header>
  );
};
