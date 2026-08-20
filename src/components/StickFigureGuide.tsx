/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ActionType, TimelineNote, ThemeConfig } from '../types';
import { ACTION_CONFIG } from '../data/presets';

interface StickFigureGuideProps {
  currentAction: ActionType | 'IDLE';
  nextNote: TimelineNote | null;
  currentTime: number;
  theme: ThemeConfig;
  bpm: number;
}

export const StickFigureGuide: React.FC<StickFigureGuideProps> = ({
  currentAction,
  nextNote,
  currentTime,
  theme,
  bpm,
}) => {
  // Time remaining to next action for countdown circle
  const timeToNext = nextNote ? Math.max(0, nextNote.time - currentTime) : null;
  const isImminent = timeToNext !== null && timeToNext <= 1.2;
  const countdownProgress = timeToNext !== null ? Math.max(0, Math.min(1, 1 - timeToNext / 1.5)) : 0;

  // Active or upcoming action config
  const activeConfig = currentAction !== 'IDLE' ? ACTION_CONFIG[currentAction] : null;
  const nextConfig = nextNote ? ACTION_CONFIG[nextNote.action] : null;

  // Pulse rhythm phase
  const beatPeriod = 60 / (bpm || 128);
  const beatPhase = (currentTime % beatPeriod) / beatPeriod;
  const bounceY = Math.sin(beatPhase * Math.PI * 2) * 3;

  return (
    <div 
      id="stick-figure-guide-panel"
      className="relative w-44 sm:w-48 min-h-60 sm:min-h-64 bg-black/40 backdrop-blur-md border border-[#00f2ff]/30 rounded-2xl flex flex-col items-center justify-center p-3.5 sm:p-4 shadow-[0_0_30px_rgba(0,242,255,0.2)] transition-all duration-200 select-none"
      style={{
        boxShadow: `0 0 30px ${activeConfig ? activeConfig.color + '44' : 'rgba(0,242,255,0.2)'}`,
        borderColor: activeConfig ? activeConfig.color : 'rgba(0,242,255,0.3)',
      }}
    >
      {/* Immersive UI Pose Guide Header */}
      <div className="text-[10px] uppercase tracking-[0.2em] text-[#00f2ff] mb-2 font-bold opacity-70 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-[#00f2ff] animate-pulse"></span>
        Pose Guide
      </div>

      {/* Stick Figure SVG Visual Stage */}
      <div className="relative w-28 h-32 sm:w-32 sm:h-36 flex items-center justify-center overflow-visible">
        {/* Ambient Ring & Glow Background */}
        <div 
          className="absolute inset-0 opacity-20 blur-xl transition-colors duration-300 pointer-events-none"
          style={{ backgroundColor: activeConfig ? activeConfig.color : '#00f2ff' }}
        />

        {/* SVG Stick Figure */}
        <svg 
          viewBox="0 0 160 160" 
          className="w-full h-full transform scale-100 filter drop-shadow-[0_0_10px_rgba(0,242,255,0.5)]"
        >
          <defs>
            <linearGradient id="stickGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor={activeConfig ? activeConfig.color : '#00f2ff'} />
            </linearGradient>
            <filter id="neonGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Ground Grid / Shadow */}
          {currentAction === 'JUMP' ? (
            <ellipse cx="80" cy="148" rx="22" ry="5" fill="#000000" opacity="0.4" />
          ) : (
            <ellipse cx={currentAction === 'MOVE_L' ? '56' : currentAction === 'MOVE_R' ? '104' : '80'} cy="148" rx="34" ry="7" fill={activeConfig ? activeConfig.color : '#00f2ff'} opacity="0.25" />
          )}

          {/* Stick Figure Body Parts based on Current Pose */}
          {currentAction === 'PUNCH_L' && (
            <g filter="url(#neonGlowFilter)" stroke="#00f2ff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
              {/* Head */}
              <circle cx="80" cy="40" r="13" fill="#00f2ff" fillOpacity="0.2" stroke="#00f2ff" strokeWidth="4" />
              {/* Torso tilted */}
              <line x1="80" y1="53" x2="76" y2="98" />
              {/* Left Punch Arm (Jab forward to left) */}
              <line x1="78" y1="62" x2="52" y2="58" stroke="#ff00ff" strokeWidth="5" />
              <line x1="52" y1="58" x2="18" y2="56" stroke="#ff00ff" strokeWidth="6" />
              <circle cx="15" cy="56" r="8" fill="#ff00ff" stroke="#ffffff" strokeWidth="2" />
              {/* Right Arm Guard */}
              <line x1="78" y1="62" x2="94" y2="66" stroke="#00f2ff" />
              <line x1="94" y1="66" x2="88" y2="52" stroke="#00f2ff" />
              <circle cx="88" cy="50" r="5" fill="#00f2ff" />
              {/* Legs in wide athletic stance */}
              <line x1="76" y1="98" x2="52" y2="122" />
              <line x1="52" y1="122" x2="44" y2="148" />
              <line x1="76" y1="98" x2="96" y2="120" />
              <line x1="96" y1="120" x2="108" y2="148" />
              {/* Impact shockwave */}
              <circle cx="15" cy="56" r="16" stroke="#00f2ff" strokeWidth="2" opacity="0.8" />
            </g>
          )}

          {currentAction === 'PUNCH_R' && (
            <g filter="url(#neonGlowFilter)" stroke="#00f2ff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
              {/* Head */}
              <circle cx="80" cy="40" r="13" fill="#ff00ff" fillOpacity="0.2" stroke="#ff00ff" strokeWidth="4" />
              {/* Torso tilted */}
              <line x1="80" y1="53" x2="84" y2="98" />
              {/* Left Arm Guard */}
              <line x1="82" y1="62" x2="66" y2="66" stroke="#00f2ff" />
              <line x1="66" y1="66" x2="72" y2="52" stroke="#00f2ff" />
              <circle cx="72" cy="50" r="5" fill="#00f2ff" />
              {/* Right Punch Arm (Cross forward to right) */}
              <line x1="82" y1="62" x2="108" y2="58" stroke="#ff00ff" strokeWidth="5" />
              <line x1="108" y1="58" x2="142" y2="56" stroke="#ff00ff" strokeWidth="6" />
              <circle cx="145" cy="56" r="8" fill="#ff00ff" stroke="#ffffff" strokeWidth="2" />
              {/* Legs in wide stance */}
              <line x1="84" y1="98" x2="64" y2="120" />
              <line x1="64" y1="120" x2="52" y2="148" />
              <line x1="84" y1="98" x2="108" y2="122" />
              <line x1="108" y1="122" x2="116" y2="148" />
              {/* Impact shockwave */}
              <circle cx="145" cy="56" r="16" stroke="#ff00ff" strokeWidth="2" opacity="0.8" />
            </g>
          )}

          {currentAction === 'MOVE_L' && (
            <g filter="url(#neonGlowFilter)" stroke="#00f2ff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
              {/* Ghost speed trails */}
              <path d="M90 40 Q75 90 70 148" stroke="#00f2ff" strokeWidth="2.5" opacity="0.3" strokeDasharray="4 4" />
              <path d="M105 40 Q90 90 85 148" stroke="#00f2ff" strokeWidth="1.5" opacity="0.15" strokeDasharray="4 4" />
              {/* Head shifted left */}
              <circle cx="56" cy="42" r="13" fill="#00f2ff" fillOpacity="0.2" stroke="#00f2ff" strokeWidth="4" />
              {/* Torso angled left */}
              <line x1="56" y1="55" x2="50" y2="98" />
              {/* Guard arms */}
              <line x1="55" y1="65" x2="38" y2="68" stroke="#ff00ff" />
              <line x1="38" y1="68" x2="44" y2="54" stroke="#ff00ff" />
              <circle cx="44" cy="52" r="5" fill="#ff00ff" />
              <line x1="55" y1="65" x2="72" y2="70" stroke="#00f2ff" />
              <line x1="72" y1="70" x2="66" y2="56" stroke="#00f2ff" />
              <circle cx="66" cy="54" r="5" fill="#00f2ff" />
              {/* Dynamic lunge legs to the left */}
              <line x1="50" y1="98" x2="34" y2="124" />
              <line x1="34" y1="124" x2="20" y2="148" />
              <line x1="50" y1="98" x2="80" y2="120" />
              <line x1="80" y1="120" x2="98" y2="148" />
              {/* Dodge direction indicator arrow */}
              <polygon points="18,75 32,65 32,85" fill="#00f2ff" stroke="none" />
            </g>
          )}

          {currentAction === 'MOVE_R' && (
            <g filter="url(#neonGlowFilter)" stroke="#ff00ff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
              {/* Ghost speed trails */}
              <path d="M70 40 Q85 90 90 148" stroke="#ff00ff" strokeWidth="2.5" opacity="0.3" strokeDasharray="4 4" />
              <path d="M55 40 Q70 90 75 148" stroke="#ff00ff" strokeWidth="1.5" opacity="0.15" strokeDasharray="4 4" />
              {/* Head shifted right */}
              <circle cx="104" cy="42" r="13" fill="#ff00ff" fillOpacity="0.2" stroke="#ff00ff" strokeWidth="4" />
              {/* Torso angled right */}
              <line x1="104" y1="55" x2="110" y2="98" />
              {/* Guard arms */}
              <line x1="105" y1="65" x2="88" y2="70" stroke="#00f2ff" />
              <line x1="88" y1="70" x2="94" y2="56" stroke="#00f2ff" />
              <circle cx="94" cy="54" r="5" fill="#00f2ff" />
              <line x1="105" y1="65" x2="122" y2="68" stroke="#ff00ff" />
              <line x1="122" y1="68" x2="116" y2="54" stroke="#ff00ff" />
              <circle cx="116" cy="52" r="5" fill="#ff00ff" />
              {/* Dynamic lunge legs to the right */}
              <line x1="110" y1="98" x2="80" y2="120" />
              <line x1="80" y1="120" x2="62" y2="148" />
              <line x1="110" y1="98" x2="126" y2="124" />
              <line x1="126" y1="124" x2="140" y2="148" />
              {/* Dodge direction indicator arrow */}
              <polygon points="142,75 128,65 128,85" fill="#ff00ff" stroke="none" />
            </g>
          )}

          {currentAction === 'SQUAT' && (
            <g filter="url(#neonGlowFilter)" stroke="#ffee00" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
              {/* Overhead Laser Danger Bar Guide */}
              <line x1="20" y1="35" x2="140" y2="35" stroke="#ffee00" strokeWidth="4" strokeDasharray="6 4" opacity="0.9" />
              {/* Head low in squat */}
              <circle cx="80" cy="72" r="13" fill="#ffee00" fillOpacity="0.2" stroke="#ffee00" strokeWidth="4" />
              {/* Short low torso */}
              <line x1="80" y1="85" x2="80" y2="110" />
              {/* Arms tucked in boxing guard */}
              <line x1="80" y1="90" x2="66" y2="92" stroke="#ff00ff" />
              <line x1="66" y1="92" x2="70" y2="80" stroke="#ff00ff" />
              <circle cx="70" cy="78" r="5" fill="#ff00ff" />
              <line x1="80" y1="90" x2="94" y2="92" stroke="#00f2ff" />
              <line x1="94" y1="92" x2="90" y2="80" stroke="#00f2ff" />
              <circle cx="90" cy="78" r="5" fill="#00f2ff" />
              {/* Deep 90-degree bent squat legs */}
              <line x1="80" y1="110" x2="48" y2="124" />
              <line x1="48" y1="124" x2="42" y2="148" />
              <line x1="80" y1="110" x2="112" y2="124" />
              <line x1="112" y1="124" x2="118" y2="148" />
              {/* Downward chevrons */}
              <polyline points="74,52 80,58 86,52" stroke="#ffee00" strokeWidth="3" />
            </g>
          )}

          {currentAction === 'JUMP' && (
            <g filter="url(#neonGlowFilter)" stroke="#00f2ff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
              {/* Upward Leap Speed Lines */}
              <line x1="50" y1="130" x2="50" y2="150" stroke="#00f2ff" strokeWidth="2.5" opacity="0.6" />
              <line x1="80" y1="135" x2="80" y2="155" stroke="#00f2ff" strokeWidth="3" opacity="0.8" />
              <line x1="110" y1="130" x2="110" y2="150" stroke="#00f2ff" strokeWidth="2.5" opacity="0.6" />
              {/* High airborne head */}
              <circle cx="80" cy="24" r="13" fill="#00f2ff" fillOpacity="0.2" stroke="#00f2ff" strokeWidth="4" />
              {/* Torso elevated */}
              <line x1="80" y1="37" x2="80" y2="72" />
              {/* Arms outstretched */}
              <line x1="80" y1="44" x2="50" y2="30" stroke="#ff00ff" />
              <circle cx="48" cy="28" r="5" fill="#ff00ff" />
              <line x1="80" y1="44" x2="110" y2="30" stroke="#ff00ff" />
              <circle cx="112" cy="28" r="5" fill="#ff00ff" />
              {/* Tucked jumping legs in mid-air */}
              <line x1="80" y1="72" x2="58" y2="92" />
              <line x1="58" y1="92" x2="66" y2="114" />
              <line x1="80" y1="72" x2="102" y2="92" />
              <line x1="102" y1="92" x2="94" y2="114" />
            </g>
          )}

          {currentAction === 'IDLE' && (
            <g 
              filter="url(#neonGlowFilter)" 
              stroke="#00f2ff" 
              strokeWidth="4.5" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              fill="none"
              transform={`translate(0, ${bounceY})`}
            >
              {/* Head with athletic visor line */}
              <circle cx="80" cy="38" r="13" fill="#00f2ff" fillOpacity="0.15" stroke="#00f2ff" strokeWidth="4" />
              {/* Upright athletic torso */}
              <line x1="80" y1="51" x2="80" y2="96" />
              {/* Boxer Ready Guard Arms */}
              <line x1="80" y1="60" x2="62" y2="66" stroke="#00f2ff" />
              <line x1="62" y1="66" x2="68" y2="52" stroke="#00f2ff" />
              <circle cx="68" cy="50" r="5" fill="#00f2ff" />
              <line x1="80" y1="60" x2="98" y2="66" stroke="#ff00ff" />
              <line x1="98" y1="66" x2="92" y2="52" stroke="#ff00ff" />
              <circle cx="92" cy="50" r="5" fill="#ff00ff" />
              {/* Ready bouncing legs */}
              <line x1="80" y1="96" x2="60" y2="120" />
              <line x1="60" y1="120" x2="56" y2="148" />
              <line x1="80" y1="96" x2="100" y2="120" />
              <line x1="100" y1="120" x2="104" y2="148" />
            </g>
          )}
        </svg>
      </div>

      {/* Live Action Label underneath Pose */}
      <div 
        className="mt-3 text-xs sm:text-sm font-bold text-center tracking-wider animate-pulse transition-all"
        style={{ color: activeConfig ? activeConfig.color : '#ff00ff' }}
      >
        {activeConfig ? activeConfig.shortName : 'RHYTHM GUARD'}
      </div>

      {/* Upcoming Action Tag */}
      {nextConfig && nextNote && isImminent && (
        <div className="mt-2 flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/10 border border-white/20 text-[9px] font-mono text-white/80">
          <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: nextConfig.color }} />
          NEXT: <span style={{ color: nextConfig.color }}>{nextConfig.shortName}</span> in {timeToNext?.toFixed(1)}s
        </div>
      )}
    </div>
  );
};
