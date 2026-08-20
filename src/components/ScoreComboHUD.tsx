/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { GameStats, HitRating, ThemeConfig } from '../types';
import { Flame, Activity, Zap } from 'lucide-react';

interface ScoreComboHUDProps {
  stats: GameStats;
  theme: ThemeConfig;
  bpm: number;
}

export const ScoreComboHUD: React.FC<ScoreComboHUDProps> = ({ stats, theme, bpm }) => {
  const [activeRating, setActiveRating] = useState<{
    text: HitRating;
    id: number;
    scoreVal: number;
  } | null>(null);

  useEffect(() => {
    if (stats.currentRating) {
      setActiveRating(stats.currentRating);
      const timer = window.setTimeout(() => {
        setActiveRating((prev) => (prev?.id === stats.currentRating?.id ? null : prev));
      }, 750);
      return () => window.clearTimeout(timer);
    }
  }, [stats.currentRating]);

  // Color mappings for rating popups
  const getRatingStyle = (rating: HitRating) => {
    switch (rating) {
      case 'SUPERB':
        return {
          textColor: '#ffe600',
          borderColor: '#ffe600',
          shadowColor: 'rgba(255, 230, 0, 0.6)',
          bgGradient: 'from-amber-500/30 via-yellow-400/20 to-transparent',
          label: '★ SUPERB! ★',
        };
      case 'PERFECT':
        return {
          textColor: '#00f0ff',
          borderColor: '#00f0ff',
          shadowColor: 'rgba(0, 240, 255, 0.6)',
          bgGradient: 'from-cyan-500/30 via-sky-400/20 to-transparent',
          label: 'PERFECT',
        };
      case 'GOOD':
        return {
          textColor: '#22c55e',
          borderColor: '#22c55e',
          shadowColor: 'rgba(34, 197, 94, 0.5)',
          bgGradient: 'from-green-500/30 via-emerald-400/20 to-transparent',
          label: 'GOOD',
        };
      case 'MISS':
        return {
          textColor: '#ef4444',
          borderColor: '#ef4444',
          shadowColor: 'rgba(239, 68, 68, 0.5)',
          bgGradient: 'from-red-500/30 via-rose-400/20 to-transparent',
          label: 'MISS',
        };
    }
  };

  const ratingStyle = activeRating ? getRatingStyle(activeRating.text) : null;
  const formattedScore = stats.score.toString().padStart(6, '0');

  return (
    <div 
      id="score-combo-hud-panel" 
      className="relative flex flex-col items-end gap-2 select-none"
    >
      {/* Total Score Immersive Glass Card */}
      <div 
        className="bg-black/40 backdrop-blur-md border border-white/10 p-4 sm:p-6 rounded-2xl text-right min-w-[200px] sm:min-w-[240px] shadow-2xl transition-all duration-300"
        style={{
          boxShadow: stats.combo > 15 ? '0 0 30px rgba(0,242,255,0.2)' : '0 10px 30px rgba(0,0,0,0.5)',
          borderColor: stats.combo > 20 ? 'rgba(0,242,255,0.4)' : 'rgba(255,255,255,0.1)',
        }}
      >
        <div className="text-[10px] uppercase tracking-[0.3em] text-white/50 mb-1 font-bold">
          Total Score
        </div>
        <div className="text-4xl sm:text-5xl font-black tracking-tighter text-white tabular-nums">
          {formattedScore}
        </div>
        
        {/* Sleek Neon Score Progress Line */}
        <div className="h-1 w-full bg-white/10 mt-3 sm:mt-4 overflow-hidden rounded-full">
          <div 
            className="h-full bg-gradient-to-r from-[#7000ff] to-[#00f2ff] rounded-full transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(8, stats.accuracy))}%` }}
          />
        </div>

        {/* Telemetry Micro-Pills (Calories & Pace) */}
        <div className="grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t border-white/10">
          <div className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
            <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <div className="flex flex-col text-left">
              <span className="text-[8px] font-semibold text-white/40 uppercase">BURN</span>
              <span className="text-xs font-bold font-mono text-amber-300">
                {stats.calories.toFixed(1)} <span className="text-[8px] font-normal text-white/50">kcal</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
            <Activity className="w-3.5 h-3.5 text-[#00f2ff] shrink-0 animate-pulse" />
            <div className="flex flex-col text-left">
              <span className="text-[8px] font-semibold text-white/40 uppercase">PACE</span>
              <span className="text-xs font-bold font-mono text-[#00f2ff]">
                {bpm} <span className="text-[8px] font-normal text-white/50">BPM</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Rating Feedback & Combo Streak Callout */}
      <div className="flex flex-col items-end">
        {activeRating ? (
          <div className="text-[#ffee00] text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter drop-shadow-[0_0_15px_rgba(255,238,0,0.5)] animate-in zoom-in-75 duration-150">
            {activeRating.text}
          </div>
        ) : (
          <div className="text-[#ffee00] text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter drop-shadow-[0_0_15px_rgba(255,238,0,0.4)] opacity-90">
            {stats.combo >= 20 ? 'SUPERB' : stats.combo >= 10 ? 'PERFECT' : 'READY'}
          </div>
        )}

        <div className="flex items-center gap-2 mt-1">
          <div className="text-white font-bold text-xl sm:text-2xl tabular-nums">
            x{stats.combo}
          </div>
          <div className="text-xs font-bold tracking-widest text-[#00f2ff] bg-[#00f2ff]/20 px-2 py-0.5 rounded border border-[#00f2ff]/30">
            COMBO
          </div>
        </div>
      </div>
    </div>
  );
};
