import React from 'react';
import { CHOREOGRAPHY_PATTERNS } from '../beatmap/PatternDefinition';
import { ChoreographyPattern } from '../beatmap/types';
import { getActionDef } from '../actions/FitnessActionRegistry';
import { Sparkles, X, PlusCircle, Layers, Check } from 'lucide-react';

interface PatternLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPattern: (pattern: ChoreographyPattern) => void;
  currentTime: number;
  bpm: number;
}

export const PatternLibraryModal: React.FC<PatternLibraryModalProps> = ({
  isOpen,
  onClose,
  onSelectPattern,
  currentTime,
  bpm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0b0518] border border-white/20 rounded-2xl w-full max-w-2xl p-6 flex flex-col gap-4 shadow-2xl max-h-[85vh] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-[#00f2ff]" />
            <div>
              <h3 className="text-base font-black text-white">Choreography Pattern Library</h3>
              <p className="text-xs text-white/50">
                Insert structured, choreographed fitness combinations directly at {currentTime.toFixed(2)}s ({bpm} BPM)
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/50 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pattern List Grid */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3 pr-1">
          {CHOREOGRAPHY_PATTERNS.map((pat) => (
            <div
              key={pat.id}
              onClick={() => {
                onSelectPattern(pat);
                onClose();
              }}
              className="p-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#00f2ff]/50 cursor-pointer transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black text-white group-hover:text-[#00f2ff] transition-colors">
                    {pat.name}
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-white/70">
                    {pat.durationInBeats} Beats
                  </span>
                </div>
                <p className="text-[11px] text-white/60 mb-2 leading-relaxed">
                  {pat.description}
                </p>
              </div>

              {/* Action Sequence Badges */}
              <div className="flex flex-wrap gap-1 mt-2 pt-2 border-t border-white/5">
                {pat.items.map((item, idx) => {
                  const act = getActionDef(item.action);
                  return (
                    <span
                      key={idx}
                      className="text-[9px] font-black px-1.5 py-0.5 rounded border"
                      style={{
                        backgroundColor: `${act.color}18`,
                        borderColor: `${act.color}40`,
                        color: act.color,
                      }}
                    >
                      {act.shortName}
                    </span>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-end">
                <button className="text-xs font-bold text-[#00f2ff] flex items-center gap-1 group-hover:underline">
                  <PlusCircle className="w-3.5 h-3.5" />
                  Insert Pattern
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
