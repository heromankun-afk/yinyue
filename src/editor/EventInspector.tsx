import React from 'react';
import { BeatmapEvent, CameraEffectType, HitFeedbackType } from '../beatmap/types';
import { ActionType, LaneType } from '../actions/types';
import { RhythmObjectType } from '../obstacles/types';
import { ALL_ACTION_TYPES, getActionDef } from '../actions/FitnessActionRegistry';
import { RHYTHM_OBJECTS } from '../obstacles/RhythmObjectRegistry';
import { Trash2, Copy, Sparkles, X, Sliders, Video } from 'lucide-react';

interface EventInspectorProps {
  event: BeatmapEvent | null;
  onUpdate: (id: string, updates: Partial<BeatmapEvent>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (event: BeatmapEvent) => void;
  onClose: () => void;
}

const LANES: LaneType[] = ['left', 'center', 'right', 'overhead', 'low', 'far-left', 'far-right'];
const OBJECT_TYPES: RhythmObjectType[] = ['Orb', 'Ring', 'Block', 'Arrow', 'Wall', 'Gate', 'Tunnel', 'Wave'];
const CAMERA_EFFECTS: CameraEffectType[] = ['none', 'smallImpact', 'heavyImpact', 'fovKick', 'tiltLeft', 'tiltRight', 'dropShake'];
const FEEDBACKS: HitFeedbackType[] = ['PERFECT', 'SUPERB', 'GOOD', 'MISS'];

export const EventInspector: React.FC<EventInspectorProps> = ({
  event,
  onUpdate,
  onDelete,
  onDuplicate,
  onClose,
}) => {
  if (!event) return null;
  const actionDef = getActionDef(event.action);

  return (
    <div
      id="event-inspector-drawer"
      className="p-4 bg-[#0a0518]/95 backdrop-blur-2xl border-l border-white/15 w-80 flex flex-col justify-between text-xs text-white z-40 shadow-2xl overflow-y-auto"
    >
      <div className="flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#00f2ff]" />
            <span className="font-black uppercase tracking-wider text-white">Event Inspector</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-white/50 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Timestamp */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-white/50 uppercase tracking-wider">Hit Timestamp (s)</label>
          <input
            type="number"
            step="0.01"
            value={event.time}
            onChange={(e) => onUpdate(event.id, { time: parseFloat(e.target.value) || 0 })}
            className="bg-black/60 border border-white/20 rounded-lg p-2 text-white font-mono text-xs focus:outline-none focus:border-[#00f2ff]"
          />
        </div>

        {/* Fitness Action */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-white/50 uppercase tracking-wider">Fitness Action</label>
          <select
            value={event.action}
            onChange={(e) => onUpdate(event.id, { action: e.target.value as ActionType })}
            className="bg-black/60 border border-white/20 rounded-lg p-2 text-white text-xs focus:outline-none focus:border-[#00f2ff]"
          >
            {ALL_ACTION_TYPES.map((act) => (
              <option key={act} value={act} className="bg-neutral-900 text-white">
                {getActionDef(act).name}
              </option>
            ))}
          </select>
        </div>

        {/* 3D Geometry / Object Type */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-white/50 uppercase tracking-wider">3D Rhythm Object</label>
          <select
            value={event.objectType}
            onChange={(e) => onUpdate(event.id, { objectType: e.target.value as RhythmObjectType })}
            className="bg-black/60 border border-white/20 rounded-lg p-2 text-white text-xs focus:outline-none focus:border-[#00f2ff]"
          >
            {OBJECT_TYPES.map((obj) => (
              <option key={obj} value={obj} className="bg-neutral-900 text-white">
                {RHYTHM_OBJECTS[obj]?.name || obj}
              </option>
            ))}
          </select>
        </div>

        {/* Lane */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-white/50 uppercase tracking-wider">Approach Lane</label>
          <select
            value={event.lane}
            onChange={(e) => onUpdate(event.id, { lane: e.target.value as LaneType })}
            className="bg-black/60 border border-white/20 rounded-lg p-2 text-white text-xs focus:outline-none focus:border-[#00f2ff]"
          >
            {LANES.map((lane) => (
              <option key={lane} value={lane} className="bg-neutral-900 text-white">
                {lane.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Approach Travel Time (seconds) */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between">
            <label className="text-[10px] font-bold text-white/50 uppercase tracking-wider">Travel Time</label>
            <span className="text-[10px] text-[#00f2ff] font-mono">{event.travelTime}s</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="3.5"
            step="0.1"
            value={event.travelTime}
            onChange={(e) => onUpdate(event.id, { travelTime: parseFloat(e.target.value) })}
            className="w-full accent-[#00f2ff]"
          />
        </div>

        {/* Camera Effect */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-white/50 uppercase tracking-wider">Camera Impact Effect</label>
          <select
            value={event.cameraEffect || 'none'}
            onChange={(e) => onUpdate(event.id, { cameraEffect: e.target.value as CameraEffectType })}
            className="bg-black/60 border border-white/20 rounded-lg p-2 text-white text-xs focus:outline-none focus:border-[#00f2ff]"
          >
            {CAMERA_EFFECTS.map((cam) => (
              <option key={cam} value={cam} className="bg-neutral-900 text-white">
                {cam}
              </option>
            ))}
          </select>
        </div>

        {/* Video Mode Auto-Feedback */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-white/50 uppercase tracking-wider">Video Mode Rating</label>
          <select
            value={event.feedback || 'PERFECT'}
            onChange={(e) => onUpdate(event.id, { feedback: e.target.value as HitFeedbackType })}
            className="bg-black/60 border border-white/20 rounded-lg p-2 text-white text-xs focus:outline-none focus:border-[#00f2ff]"
          >
            {FEEDBACKS.map((fb) => (
              <option key={fb} value={fb} className="bg-neutral-900 text-white">
                {fb}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 pt-4 border-t border-white/10 mt-4">
        <button
          onClick={() => onDuplicate(event)}
          className="flex-1 py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center gap-1.5 transition"
        >
          <Copy className="w-3.5 h-3.5" />
          Duplicate
        </button>
        <button
          onClick={() => onDelete(event.id)}
          className="py-2 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 font-bold border border-rose-500/30 flex items-center justify-center gap-1.5 transition"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete
        </button>
      </div>
    </div>
  );
};
