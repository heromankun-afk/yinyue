/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { ActionType, TimelineNote, WorkoutTrack, ThemeConfig } from '../types';
import { ACTION_CONFIG, generateChoreography } from '../data/presets';
import { 
  Plus, 
  Trash2, 
  Download, 
  Upload, 
  Wand2, 
  X, 
  Clock, 
  Edit3, 
  ZoomIn, 
  ZoomOut,
  ChevronUp,
  ChevronDown
} from 'lucide-react';

interface TimelineEditorProps {
  currentTrack: WorkoutTrack;
  currentTime: number;
  onSeek: (time: number) => void;
  onUpdateNotes: (notes: TimelineNote[]) => void;
  theme: ThemeConfig;
  isOpen: boolean;
  onToggleOpen: () => void;
}

const ACTION_LIST: ActionType[] = ['PUNCH_L', 'PUNCH_R', 'MOVE_L', 'MOVE_R', 'SQUAT', 'JUMP'];

export const TimelineEditor: React.FC<TimelineEditorProps> = ({
  currentTrack,
  currentTime,
  onSeek,
  onUpdateNotes,
  theme,
  isOpen,
  onToggleOpen,
}) => {
  const [zoom, setZoom] = useState<number>(30); // pixels per second
  const [selectedNote, setSelectedNote] = useState<TimelineNote | null>(null);
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [editTime, setEditTime] = useState('');
  const [editAction, setEditAction] = useState<ActionType>('PUNCH_L');
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [jsonText, setJsonText] = useState('');
  const [showGenModal, setShowGenModal] = useState(false);
  const [genDuration, setGenDuration] = useState(60);
  const [genIntensity, setGenIntensity] = useState<'low' | 'med' | 'high'>('med');

  const timelineContainerRef = useRef<HTMLDivElement | null>(null);

  // Total timeline width based on track duration and zoom
  const totalWidth = Math.max(800, currentTrack.duration * zoom);

  // Click on track row to add note
  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>, action: ActionType) => {
    if ((e.target as HTMLElement).closest('.timeline-note-node')) {
      return; // Handled by note click
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left + (timelineContainerRef.current?.scrollLeft || 0);
    const rawTime = clickX / zoom;
    const time = Number(Math.max(0, Math.min(currentTrack.duration, rawTime)).toFixed(3));

    const newNote: TimelineNote = {
      id: `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      time,
      action,
      lane: action === 'PUNCH_L' || action === 'MOVE_L' ? -1 : action === 'PUNCH_R' || action === 'MOVE_R' ? 1 : 0,
    };

    const updated = [...currentTrack.notes, newNote].sort((a, b) => a.time - b.time);
    onUpdateNotes(updated);
    setSelectedNote(newNote);
  };

  const handleSelectNote = (note: TimelineNote, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedNote(note);
    setEditTime(note.time.toString());
    setEditAction(note.action);
    setIsEditingNote(true);
  };

  const handleDeleteSelected = () => {
    if (!selectedNote) return;
    const updated = currentTrack.notes.filter((n) => n.id !== selectedNote.id);
    onUpdateNotes(updated);
    setSelectedNote(null);
    setIsEditingNote(false);
  };

  const handleSaveEdit = () => {
    if (!selectedNote) return;
    const newTime = parseFloat(editTime);
    if (isNaN(newTime) || newTime < 0) return;

    const updated = currentTrack.notes.map((n) => {
      if (n.id === selectedNote.id) {
        return {
          ...n,
          time: Number(newTime.toFixed(3)),
          action: editAction,
          lane: editAction === 'PUNCH_L' || editAction === 'MOVE_L' ? -1 : editAction === 'PUNCH_R' || editAction === 'MOVE_R' ? 1 : 0,
        };
      }
      return n;
    }).sort((a, b) => a.time - b.time);

    onUpdateNotes(updated);
    setIsEditingNote(false);
    setSelectedNote(null);
  };

  const handleExportJson = () => {
    setJsonText(JSON.stringify(currentTrack.notes, null, 2));
    setShowJsonModal(true);
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(jsonText);
      if (Array.isArray(parsed)) {
        onUpdateNotes(parsed);
        setShowJsonModal(false);
      }
    } catch {
      alert('Invalid JSON format. Please ensure valid notes array.');
    }
  };

  const handleGenerateChoreography = () => {
    const generated = generateChoreography(genDuration, currentTrack.bpm, genIntensity);
    onUpdateNotes(generated);
    setShowGenModal(false);
  };

  return (
    <div 
      id="timeline-editor-wrapper" 
      className="w-full bg-[#0a0614]/95 backdrop-blur-xl border-t border-white/10 flex flex-col transition-all duration-300"
    >
      {/* Header bar / Drawer toggle */}
      <div className="flex items-center justify-between px-4 py-2 bg-black/50 border-b border-white/10">
        <div className="flex items-center gap-3">
          <button
            id="timeline-toggle-button"
            onClick={onToggleOpen}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white/90 hover:text-white transition-colors"
          >
            {isOpen ? <ChevronDown className="w-4 h-4 text-[#00f2ff]" /> : <ChevronUp className="w-4 h-4 text-[#00f2ff]" />}
            <span>Timeline Sequencer ({currentTrack.notes.length} Obstacles)</span>
          </button>
          <span className="hidden sm:inline-block text-xs font-mono text-white/40">
            Time: {currentTime.toFixed(2)}s / {currentTrack.duration}s
          </span>
        </div>

        {isOpen && (
          <div className="flex items-center gap-2">
            {/* Zoom Controls */}
            <div className="flex items-center gap-1 bg-white/5 rounded-lg px-2 py-1 border border-white/10">
              <button
                onClick={() => setZoom((z) => Math.max(15, z - 10))}
                className="p-1 text-white/60 hover:text-white rounded"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono text-white/80 w-10 text-center">{zoom}px/s</span>
              <button
                onClick={() => setZoom((z) => Math.min(100, z + 10))}
                className="p-1 text-white/60 hover:text-white rounded"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Auto Generator Button */}
            <button
              id="timeline-auto-gen-btn"
              onClick={() => setShowGenModal(true)}
              className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#00f2ff]/20 text-[#00f2ff] border border-[#00f2ff]/40 hover:bg-[#00f2ff]/30 transition shadow-[0_0_10px_rgba(0,242,255,0.2)]"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Auto Build</span>
            </button>

            {/* Export / Import Button */}
            <button
              onClick={handleExportJson}
              className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/5 text-white/80 border border-white/10 hover:bg-white/10 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">JSON</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Collapsible Timeline Visual Body */}
      {isOpen && (
        <div className="flex flex-col p-4 gap-3 max-h-[360px] overflow-y-auto">
          {/* Instructions banner */}
          <div className="text-[11px] text-white/60 flex items-center justify-between">
            <span>💡 <strong>Click anywhere</strong> on an action track to add an obstacle at that exact timestamp. Click an obstacle node to edit or delete.</span>
            <span className="text-white/40">Total Notes: {currentTrack.notes.length}</span>
          </div>

          {/* Timeline Multi-Track Sequencer Container */}
          <div 
            ref={timelineContainerRef}
            className="relative w-full overflow-x-auto overflow-y-hidden bg-black/80 rounded-xl border border-white/15 p-2"
          >
            <div style={{ width: `${totalWidth}px`, minWidth: '100%' }} className="relative flex flex-col gap-1.5 py-2">
              
              {/* Seconds Ruler Scale Bar */}
              <div className="h-6 w-full relative border-b border-white/20 mb-1 flex items-end">
                {Array.from({ length: Math.ceil(currentTrack.duration) + 1 }).map((_, sec) => (
                  <div 
                    key={sec} 
                    className="absolute bottom-0 flex flex-col items-center"
                    style={{ left: `${sec * zoom}px` }}
                  >
                    <div className="w-[1px] h-3 bg-white/40" />
                    <span className="text-[9px] font-mono text-white/50 -translate-x-1/2">
                      {sec}s
                    </span>
                  </div>
                ))}
              </div>

              {/* Playhead Indicator Line */}
              <div 
                className="absolute top-0 bottom-0 w-[2px] bg-[#ff00ff] z-30 pointer-events-none shadow-[0_0_10px_#ff00ff]"
                style={{ left: `${currentTime * zoom}px` }}
              >
                <div className="w-3 h-3 -ml-[5px] bg-[#ff00ff] rounded-full shadow-[0_0_8px_#ff00ff]" />
              </div>

              {/* 6 Action Tracks */}
              {ACTION_LIST.map((action) => {
                const conf = ACTION_CONFIG[action];
                const trackNotes = currentTrack.notes.filter((n) => n.action === action);

                return (
                  <div
                    key={action}
                    onClick={(e) => handleTrackClick(e, action)}
                    className="relative h-10 w-full rounded-lg bg-white/[0.03] border border-white/5 hover:bg-white/[0.07] transition cursor-crosshair flex items-center group"
                  >
                    {/* Track Label Tag */}
                    <div 
                      className="sticky left-0 z-20 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-md shrink-0 ml-2"
                      style={{
                        backgroundColor: `${conf.color}33`,
                        color: conf.color,
                        border: `1px solid ${conf.color}66`,
                      }}
                    >
                      <span>{conf.shortName}</span>
                      <span className="text-[9px] opacity-70 font-mono">({trackNotes.length})</span>
                    </div>

                    {/* Track Notes positioned horizontally by time */}
                    {trackNotes.map((note) => {
                      const isSelected = selectedNote?.id === note.id;
                      const isTriggered = Math.abs(note.time - currentTime) < 0.2;

                      return (
                        <div
                          key={note.id}
                          onClick={(e) => handleSelectNote(note, e)}
                          className={`timeline-note-node absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex items-center justify-center rounded-lg transition-transform cursor-pointer z-10 ${
                            isSelected ? 'ring-2 ring-white scale-125 z-20' : 'hover:scale-110'
                          } ${isTriggered ? 'animate-ping' : ''}`}
                          style={{
                            left: `${note.time * zoom}px`,
                            width: '26px',
                            height: '26px',
                            backgroundColor: conf.color,
                            boxShadow: `0 0 10px ${conf.color}`,
                          }}
                          title={`${conf.name} at ${note.time}s`}
                        >
                          <span className="text-[9px] font-black text-black select-none">
                            {action === 'PUNCH_L' ? 'L' : action === 'PUNCH_R' ? 'R' : action === 'MOVE_L' ? '◀' : action === 'MOVE_R' ? '▶' : action === 'SQUAT' ? '▼' : '▲'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Note Inspector & Editor Modal / Subpanel */}
          {isEditingNote && selectedNote && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-white/5 border border-[#00f2ff]/40">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#00f2ff]" />
                <span className="text-xs font-bold uppercase text-white">Edit Obstacle Node:</span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Action Selector */}
                <div className="flex items-center gap-1.5">
                  <label className="text-xs text-white/60">Action:</label>
                  <select
                    value={editAction}
                    onChange={(e) => setEditAction(e.target.value as ActionType)}
                    className="bg-[#0e0720] border border-white/20 rounded px-2 py-1 text-xs text-white"
                  >
                    {ACTION_LIST.map((act) => (
                      <option key={act} value={act}>
                        {ACTION_CONFIG[act].name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Exact Timestamp Input */}
                <div className="flex items-center gap-1.5">
                  <label className="text-xs text-white/60">Timestamp (s):</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="w-20 bg-[#0e0720] border border-white/20 rounded px-2 py-1 text-xs font-mono text-white text-right"
                  />
                </div>

                {/* Jump to Time */}
                <button
                  onClick={() => onSeek(parseFloat(editTime) || 0)}
                  className="px-2 py-1 text-xs bg-white/10 hover:bg-white/20 text-white rounded"
                >
                  Seek Here
                </button>

                {/* Save Button */}
                <button
                  onClick={handleSaveEdit}
                  className="px-3 py-1 text-xs font-bold bg-[#00f2ff] text-black hover:bg-[#00f2ff]/90 rounded shadow-[0_0_10px_rgba(0,242,255,0.4)]"
                >
                  Apply
                </button>

                {/* Delete Button */}
                <button
                  onClick={handleDeleteSelected}
                  className="px-2 py-1 text-xs font-bold bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30 rounded flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete
                </button>

                {/* Close Button */}
                <button
                  onClick={() => setIsEditingNote(false)}
                  className="p-1 text-white/50 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* JSON Import/Export Modal */}
      {showJsonModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0e0720] border border-white/20 rounded-2xl w-full max-w-xl p-5 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Download className="w-4 h-4 text-[#00f2ff]" />
                Timeline JSON Choreography Data
              </h3>
              <button onClick={() => setShowJsonModal(false)} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <textarea
              rows={12}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              className="w-full bg-black/90 border border-white/15 rounded-xl p-3 text-xs font-mono text-[#00f2ff] focus:outline-none focus:border-[#00f2ff]"
            />
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowJsonModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white/70 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleImportJson}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#00f2ff] text-black hover:bg-[#00f2ff]/90 flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,242,255,0.4)]"
              >
                <Upload className="w-3.5 h-3.5" />
                Load & Save Notes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Auto Pattern Generator Modal */}
      {showGenModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0e0720] border border-white/20 rounded-2xl w-full max-w-md p-5 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-[#00f2ff]" />
                Generate Fitness Choreography
              </h3>
              <button onClick={() => setShowGenModal(false)} className="text-white/50 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-xs text-white/80">
              <div className="flex flex-col gap-1">
                <label className="font-semibold">Workout Duration:</label>
                <select
                  value={genDuration}
                  onChange={(e) => setGenDuration(parseInt(e.target.value))}
                  className="bg-black border border-white/20 rounded-lg p-2 text-white"
                >
                  <option value={30}>30 Seconds (Sprint)</option>
                  <option value={60}>60 Seconds (Standard YouTube Video)</option>
                  <option value={120}>2 Minutes (Cardio Blast)</option>
                  <option value={180}>3 Minutes (HIIT Marathon)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold">Intensity Level:</label>
                <select
                  value={genIntensity}
                  onChange={(e) => setGenIntensity(e.target.value as 'low' | 'med' | 'high')}
                  className="bg-black border border-white/20 rounded-lg p-2 text-white"
                >
                  <option value="low">Low (Beginner Boxing & Weaves)</option>
                  <option value="med">Medium (Cardio & Squats)</option>
                  <option value="high">High (HIIT Jump Squats & Rapid Combos)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowGenModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white/70 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerateChoreography}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#00f2ff] text-black hover:bg-[#00f2ff]/90 shadow-[0_0_15px_rgba(0,242,255,0.4)]"
              >
                Generate & Replace Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
