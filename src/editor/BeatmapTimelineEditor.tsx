import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { BeatmapData } from '../beatmap/BeatmapData';
import { BeatmapEvent, ChoreographyPattern } from '../beatmap/types';
import { BeatGrid } from '../rhythm/BeatGrid';
import { WaveformView } from './WaveformView';
import { EventInspector } from './EventInspector';
import { PatternLibraryModal } from './PatternLibraryModal';
import { getActionDef } from '../actions/FitnessActionRegistry';
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Layers,
  ZoomIn,
  ZoomOut,
  Magnet,
  Trash2,
  Copy,
  ChevronRight,
  Clock,
  Sparkles,
} from 'lucide-react';

interface BeatmapTimelineEditorProps {
  beatmapData: BeatmapData;
  beatGrid: BeatGrid;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  peaks: Float32Array | null;
  onPlay: () => void;
  onPause: () => void;
  onSeek: (timeSec: number) => void;
  onBeatmapChanged: () => void;
}

export const BeatmapTimelineEditor: React.FC<BeatmapTimelineEditorProps> = ({
  beatmapData,
  beatGrid,
  currentTime,
  duration,
  isPlaying,
  peaks,
  onPlay,
  onPause,
  onSeek,
  onBeatmapChanged,
}) => {
  const [zoom, setZoom] = useState<number>(80); // Pixels per second
  const [snapEnabled, setSnapEnabled] = useState<boolean>(true);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [showPatternModal, setShowPatternModal] = useState<boolean>(false);
  const [scrollLeft, setScrollLeft] = useState<number>(0);
  const [draggingEventId, setDraggingEventId] = useState<string | null>(null);
  const [dragStartX, setDragStartX] = useState<number>(0);
  const [dragInitialTime, setDragInitialTime] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const timelineContentRef = useRef<HTMLDivElement | null>(null);

  const totalWidth = Math.max(1200, duration * zoom);
  const visibleWidth = containerRef.current?.clientWidth || 1000;

  // Keep timeline centered on playhead during active playback
  useEffect(() => {
    if (isPlaying && containerRef.current) {
      const playheadX = currentTime * zoom;
      const containerW = containerRef.current.clientWidth;
      const targetScroll = playheadX - containerW * 0.35;
      if (targetScroll > 0 && Math.abs(containerRef.current.scrollLeft - targetScroll) > 15) {
        containerRef.current.scrollLeft = targetScroll;
      }
    }
  }, [currentTime, isPlaying, zoom]);

  const handleScroll = () => {
    if (containerRef.current) {
      setScrollLeft(containerRef.current.scrollLeft);
    }
  };

  const selectedEvent = useMemo(() => {
    return selectedEventId ? beatmapData.getEventById(selectedEventId) || null : null;
  }, [selectedEventId, beatmapData]);

  // Insert single note at playhead
  const handleAddNoteAtPlayhead = () => {
    const rawTime = currentTime;
    const targetTime = snapEnabled ? beatGrid.snapTimeToGrid(rawTime) : rawTime;

    const newEvt = beatmapData.addEvent({
      time: targetTime,
      action: 'PUNCH_LEFT',
      objectType: 'Orb',
      lane: 'left',
      travelTime: 1.5,
      feedback: 'PERFECT',
      cameraEffect: 'smallImpact',
    });
    setSelectedEventId(newEvt.id);
    onBeatmapChanged();
  };

  // Insert choreography pattern at playhead
  const handleInsertPattern = (pattern: ChoreographyPattern) => {
    const rawTime = currentTime;
    const baseTime = snapEnabled ? beatGrid.snapTimeToGrid(rawTime) : rawTime;
    const secPerBeat = beatGrid.getSecondsPerBeat();

    beatmapData.insertPattern(pattern, baseTime, secPerBeat, 1.5);
    onBeatmapChanged();
  };

  // Drag-and-drop event movement on timeline
  const handleEventMouseDown = (e: React.MouseEvent, evt: BeatmapEvent) => {
    e.stopPropagation();
    setSelectedEventId(evt.id);
    setDraggingEventId(evt.id);
    setDragStartX(e.clientX);
    setDragInitialTime(evt.time);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!draggingEventId) return;
    const deltaPx = e.clientX - dragStartX;
    const deltaTime = deltaPx / zoom;
    let newTime = Math.max(0, dragInitialTime + deltaTime);

    if (snapEnabled) {
      newTime = beatGrid.snapTimeToGrid(newTime);
    }

    beatmapData.updateEvent(draggingEventId, { time: newTime });
    onBeatmapChanged();
  }, [draggingEventId, dragStartX, dragInitialTime, zoom, snapEnabled, beatGrid, beatmapData, onBeatmapChanged]);

  const handleMouseUp = useCallback(() => {
    setDraggingEventId(null);
  }, []);

  useEffect(() => {
    if (draggingEventId) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggingEventId, handleMouseMove, handleMouseUp]);

  // Timeline track click to seek or deselect
  const handleTimelineTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineContentRef.current) return;
    const rect = timelineContentRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const timeSec = Math.max(0, Math.min(duration, clickX / zoom));
    onSeek(timeSec);
  };

  const events = beatmapData.getEvents();

  return (
    <div
      id="beatmap-timeline-editor"
      className="w-full bg-[#080413] border-t border-white/15 flex flex-col h-[340px] select-none text-white z-20 shadow-2xl relative"
    >
      {/* Editor Controls Bar */}
      <div className="h-11 bg-black/60 backdrop-blur-md border-b border-white/10 px-4 flex items-center justify-between gap-3 shrink-0">
        {/* Playback Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onSeek(0)}
            title="Return to start (0.0s)"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/70 hover:text-white transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={isPlaying ? onPause : onPlay}
            className="px-3 py-1 rounded-lg bg-[#00f2ff] hover:bg-[#00f2ff]/80 text-black font-black text-xs flex items-center gap-1.5 shadow-[0_0_12px_rgba(0,242,255,0.4)] transition"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 fill-black" /> : <Play className="w-3.5 h-3.5 fill-black" />}
            {isPlaying ? 'PAUSE' : 'PLAY'}
          </button>
          <div className="font-mono text-xs text-white/80 tabular-nums px-2 py-0.5 rounded bg-black/40 border border-white/10">
            {currentTime.toFixed(2)}s / {duration.toFixed(2)}s
          </div>
        </div>

        {/* Action Buttons: Add Note & Pattern Library */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleAddNoteAtPlayhead}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1 border border-white/15 transition"
          >
            <Plus className="w-3.5 h-3.5 text-[#00f2ff]" />
            Add Note
          </button>
          <button
            onClick={() => setShowPatternModal(true)}
            className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#7000ff]/30 to-[#ff00ff]/30 hover:from-[#7000ff]/50 hover:to-[#ff00ff]/50 text-white text-xs font-bold flex items-center gap-1 border border-[#ff00ff]/40 shadow-[0_0_10px_rgba(255,0,255,0.2)] transition"
          >
            <Layers className="w-3.5 h-3.5 text-[#ff00ff]" />
            Insert Pattern
          </button>
        </div>

        {/* Snap & Zoom Settings */}
        <div className="flex items-center gap-3">
          {/* Snap to Grid Toggle */}
          <div className="flex items-center gap-1.5 bg-black/40 px-2 py-1 rounded-lg border border-white/10">
            <button
              onClick={() => setSnapEnabled(!snapEnabled)}
              className={`p-1 rounded ${snapEnabled ? 'text-[#00f2ff] bg-[#00f2ff]/20' : 'text-white/40'}`}
              title="Toggle Snap to Beat Grid"
            >
              <Magnet className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-bold text-white/60">
              {snapEnabled ? `SNAP (1/${beatGrid.getConfig().beatDivision})` : 'FREE'}
            </span>
          </div>

          {/* Zoom Slider */}
          <div className="flex items-center gap-1.5">
            <ZoomOut
              className="w-3.5 h-3.5 text-white/40 cursor-pointer hover:text-white"
              onClick={() => setZoom((z) => Math.max(30, z - 20))}
            />
            <input
              type="range"
              min="30"
              max="240"
              value={zoom}
              onChange={(e) => setZoom(parseInt(e.target.value))}
              className="w-20 accent-[#00f2ff] h-1"
            />
            <ZoomIn
              className="w-3.5 h-3.5 text-white/40 cursor-pointer hover:text-white"
              onClick={() => setZoom((z) => Math.min(240, z + 20))}
            />
          </div>
        </div>
      </div>

      {/* Main Timeline Tracks Area + Inspector Side-by-Side */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Track Headers (Left Column) */}
        <div className="w-36 bg-[#0c0618] border-r border-white/10 flex flex-col shrink-0 text-[10px] font-bold text-white/50 select-none z-10">
          <div className="h-[64px] px-3 flex items-center border-b border-white/10 text-white/70">
            AUDIO WAVEFORM
          </div>
          <div className="h-[36px] px-3 flex items-center border-b border-white/5 text-[#00f2ff]">
            PUNCHES (L/R)
          </div>
          <div className="h-[36px] px-3 flex items-center border-b border-white/5 text-[#ffee00]">
            POWER & BODY
          </div>
          <div className="h-[36px] px-3 flex items-center border-b border-white/5 text-[#38bdf8]">
            DODGES & SLIPS
          </div>
          <div className="h-[36px] px-3 flex items-center border-b border-white/5 text-orange-400">
            SQUATS & JUMPS
          </div>
          <div className="flex-1 px-3 flex items-center text-purple-400">
            CAMERA & VFX
          </div>
        </div>

        {/* Scrollable Tracks Canvas Container */}
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-x-auto overflow-y-hidden relative bg-[#040209]"
        >
          <div
            ref={timelineContentRef}
            style={{ width: `${totalWidth}px` }}
            onClick={handleTimelineTrackClick}
            className="h-full flex flex-col relative cursor-crosshair"
          >
            {/* 1. Audio Waveform Track */}
            <WaveformView
              peaks={peaks}
              duration={duration}
              currentTime={currentTime}
              zoom={zoom}
              beatGrid={beatGrid}
              onSeek={onSeek}
              scrollLeft={scrollLeft}
              visibleWidth={visibleWidth}
            />

            {/* 2. Fitness Events Track Rows */}
            <div className="flex-1 relative flex flex-col">
              {/* Row 1: Punches (L/R) */}
              <div className="h-[36px] border-b border-white/5 relative" />
              {/* Row 2: Power & Body (Double Punch, Run) */}
              <div className="h-[36px] border-b border-white/5 relative" />
              {/* Row 3: Dodges & Slips (Left, Right, Lean) */}
              <div className="h-[36px] border-b border-white/5 relative" />
              {/* Row 4: Squats & Jumps */}
              <div className="h-[36px] border-b border-white/5 relative" />
              {/* Row 5: Camera & VFX */}
              <div className="flex-1 relative" />

              {/* Rendered Event Badges on Timeline */}
              {events.map((evt) => {
                const actionDef = getActionDef(evt.action);
                const x = evt.time * zoom;
                const isSelected = selectedEventId === evt.id;

                // Determine vertical row offset based on action category
                let topOffset = 6;
                if (actionDef.category === 'punch' && evt.action !== 'DOUBLE_PUNCH') {
                  topOffset = 4;
                } else if (evt.action === 'DOUBLE_PUNCH' || actionDef.category === 'cardio') {
                  topOffset = 40;
                } else if (actionDef.category === 'dodge') {
                  topOffset = 76;
                } else if (actionDef.category === 'body') {
                  topOffset = 112;
                } else {
                  topOffset = 148;
                }

                return (
                  <div
                    key={evt.id}
                    onMouseDown={(e) => handleEventMouseDown(e, evt)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedEventId(evt.id);
                    }}
                    style={{
                      left: `${x}px`,
                      top: `${topOffset}px`,
                      borderColor: isSelected ? '#ffffff' : actionDef.color,
                      backgroundColor: `${actionDef.color}25`,
                      boxShadow: isSelected ? `0 0 12px ${actionDef.color}` : 'none',
                    }}
                    className={`absolute h-7 px-2 rounded-md border flex items-center gap-1 cursor-grab active:cursor-grabbing transform -translate-x-1/2 transition-transform hover:scale-105 z-20 ${
                      isSelected ? 'ring-2 ring-white z-30' : ''
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: actionDef.color }}
                    />
                    <span className="text-[10px] font-black text-white whitespace-nowrap">
                      {actionDef.shortName}
                    </span>
                  </div>
                );
              })}

              {/* Playhead Global Red/White Line Indicator */}
              <div
                style={{ left: `${currentTime * zoom}px` }}
                className="absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_10px_#00f2ff] pointer-events-none z-30"
              >
                <div className="w-3 h-3 bg-[#00f2ff] -translate-x-1/2 rotate-45 border border-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Event Property Inspector Drawer */}
        {selectedEvent && (
          <EventInspector
            event={selectedEvent}
            onUpdate={(id, updates) => {
              beatmapData.updateEvent(id, updates);
              onBeatmapChanged();
            }}
            onDelete={(id) => {
              beatmapData.removeEvent(id);
              setSelectedEventId(null);
              onBeatmapChanged();
            }}
            onDuplicate={(evt) => {
              const dupTime = snapEnabled
                ? beatGrid.snapTimeToGrid(evt.time + beatGrid.getSecondsPerBeat())
                : evt.time + 0.5;
              const dup = beatmapData.addEvent({
                ...evt,
                id: undefined,
                time: dupTime,
              });
              setSelectedEventId(dup.id);
              onBeatmapChanged();
            }}
            onClose={() => setSelectedEventId(null)}
          />
        )}
      </div>

      {/* Pattern Library Selection Modal */}
      <PatternLibraryModal
        isOpen={showPatternModal}
        onClose={() => setShowPatternModal(false)}
        onSelectPattern={handleInsertPattern}
        currentTime={currentTime}
        bpm={beatGrid.getConfig().bpm}
      />
    </div>
  );
};
