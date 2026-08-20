import React from 'react';
import { HitFeedbackType } from '../beatmap/types';
import { Flame, Zap, Trophy, HeartPulse } from 'lucide-react';

interface ScoreComboHUDProps {
  score: number;
  combo: number;
  maxCombo: number;
  caloriesBurned: number;
  bpm: number;
  latestRating: HitFeedbackType | null;
  ratingTriggerId: number;
  currentTime: number;
  totalDuration: number;
}

export const ScoreComboHUD: React.FC<ScoreComboHUDProps> = ({
  score,
  combo,
  maxCombo,
  caloriesBurned,
  bpm,
  latestRating,
  ratingTriggerId,
  currentTime,
  totalDuration,
}) => {
  const getRatingColor = (rating: HitFeedbackType) => {
    switch (rating) {
      case 'PERFECT':
        return '#ffee00';
      case 'SUPERB':
        return '#00f2ff';
      case 'GOOD':
        return '#10b981';
      case 'MISS':
        return '#ef4444';
      default:
        return '#ffffff';
    }
  };

  const progressPercent = totalDuration > 0 ? Math.min(100, (currentTime / totalDuration) * 100) : 0;

  return (
    <div id="score-combo-hud-container" className="flex flex-col items-end gap-2 select-none pointer-events-none">
      {/* Floating Rating Popup */}
      {latestRating && latestRating !== 'NONE' && (
        <div
          key={ratingTriggerId}
          className="animate-bounce text-xl sm:text-2xl font-black tracking-widest uppercase drop-shadow-[0_0_15px_currentColor] px-3 py-0.5 rounded-lg border border-white/20 bg-black/70 backdrop-blur-md transition-transform"
          style={{ color: getRatingColor(latestRating), borderColor: getRatingColor(latestRating) }}
        >
          {latestRating}!
        </div>
      )}

      {/* Main Score & Combo Glass Card */}
      <div
        id="hud-metrics-card"
        className="p-3 sm:p-4 rounded-2xl bg-black/60 backdrop-blur-xl border border-white/15 shadow-2xl flex flex-col items-end min-w-[170px] sm:min-w-[200px]"
        style={{ boxShadow: '0 0 25px rgba(0, 242, 255, 0.15)' }}
      >
        {/* Score Number */}
        <div className="w-full flex items-center justify-between gap-4 border-b border-white/10 pb-1.5 mb-1.5">
          <div className="flex items-center gap-1.5 text-white/50 text-[10px] font-black tracking-wider uppercase">
            <Trophy className="w-3.5 h-3.5 text-[#ffee00]" />
            SCORE
          </div>
          <div className="text-lg sm:text-xl font-black text-white tracking-wider tabular-nums">
            {score.toLocaleString()}
          </div>
        </div>

        {/* Combo Multiplier Meter */}
        <div className="w-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 text-white/50 text-[10px] font-black tracking-wider uppercase">
            <Zap className="w-3.5 h-3.5 text-[#00f2ff]" />
            COMBO
          </div>
          <div className="flex items-baseline gap-1">
            <span
              className={`text-xl sm:text-2xl font-black tabular-nums ${
                combo > 20 ? 'text-[#ffee00] drop-shadow-[0_0_10px_#ffee00]' : combo > 10 ? 'text-[#00f2ff]' : 'text-white'
              }`}
            >
              {combo}
            </span>
            <span className="text-[10px] text-white/40 font-bold">STREAK</span>
          </div>
        </div>

        {/* Fitness Telemetry (Calories & BPM) */}
        <div className="w-full grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-white/10">
          <div className="flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            <div className="flex flex-col">
              <span className="text-[9px] text-white/40 font-bold leading-none">KCAL</span>
              <span className="text-xs font-black text-white tabular-nums leading-tight">
                {caloriesBurned.toFixed(1)}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 justify-end">
            <HeartPulse className="w-3.5 h-3.5 text-pink-400" />
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-white/40 font-bold leading-none">TEMPO</span>
              <span className="text-xs font-black text-white tabular-nums leading-tight">{bpm} BPM</span>
            </div>
          </div>
        </div>

        {/* Workout Progress Bar */}
        <div className="w-full mt-2.5">
          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#00f2ff] to-[#ff00ff] rounded-full transition-all duration-150"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
