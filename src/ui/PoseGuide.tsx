import React from 'react';
import { ActionType } from '../actions/types';
import { getActionDef } from '../actions/FitnessActionRegistry';
import { Activity, Sparkles } from 'lucide-react';

interface PoseGuideProps {
  currentAction: ActionType;
  upcomingAction?: ActionType;
  bpm: number;
  beatProgress: number; // 0.0 - 1.0
}

export const PoseGuide: React.FC<PoseGuideProps> = ({
  currentAction,
  upcomingAction,
  bpm,
  beatProgress,
}) => {
  const actionDef = getActionDef(currentAction);
  const nextDef = upcomingAction ? getActionDef(upcomingAction) : null;

  // Stick figure keyframe coordinates based on action
  const getPoseLines = (action: ActionType) => {
    switch (action) {
      case 'PUNCH_LEFT':
        return {
          head: { x: 50, y: 22 },
          spine: [{ x: 50, y: 22 }, { x: 50, y: 55 }],
          leftArm: [{ x: 50, y: 32 }, { x: 25, y: 32 }, { x: 5, y: 32 }], // Left punch extended forward
          rightArm: [{ x: 50, y: 32 }, { x: 62, y: 40 }, { x: 58, y: 30 }], // Guard stance
          leftLeg: [{ x: 50, y: 55 }, { x: 38, y: 72 }, { x: 32, y: 92 }],
          rightLeg: [{ x: 50, y: 55 }, { x: 62, y: 72 }, { x: 68, y: 92 }],
        };
      case 'PUNCH_RIGHT':
        return {
          head: { x: 50, y: 22 },
          spine: [{ x: 50, y: 22 }, { x: 50, y: 55 }],
          leftArm: [{ x: 50, y: 32 }, { x: 38, y: 40 }, { x: 42, y: 30 }], // Guard stance
          rightArm: [{ x: 50, y: 32 }, { x: 75, y: 32 }, { x: 95, y: 32 }], // Right punch extended forward
          leftLeg: [{ x: 50, y: 55 }, { x: 38, y: 72 }, { x: 32, y: 92 }],
          rightLeg: [{ x: 50, y: 55 }, { x: 62, y: 72 }, { x: 68, y: 92 }],
        };
      case 'DOUBLE_PUNCH':
        return {
          head: { x: 50, y: 22 },
          spine: [{ x: 50, y: 22 }, { x: 50, y: 55 }],
          leftArm: [{ x: 50, y: 32 }, { x: 25, y: 32 }, { x: 8, y: 32 }],
          rightArm: [{ x: 50, y: 32 }, { x: 75, y: 32 }, { x: 92, y: 32 }],
          leftLeg: [{ x: 50, y: 55 }, { x: 35, y: 72 }, { x: 30, y: 92 }],
          rightLeg: [{ x: 50, y: 55 }, { x: 65, y: 72 }, { x: 70, y: 92 }],
        };
      case 'SQUAT':
        return {
          head: { x: 50, y: 38 },
          spine: [{ x: 50, y: 38 }, { x: 50, y: 65 }],
          leftArm: [{ x: 50, y: 45 }, { x: 32, y: 40 }, { x: 35, y: 30 }],
          rightArm: [{ x: 50, y: 45 }, { x: 68, y: 40 }, { x: 65, y: 30 }],
          leftLeg: [{ x: 50, y: 65 }, { x: 26, y: 75 }, { x: 26, y: 92 }], // Deep squat bend
          rightLeg: [{ x: 50, y: 65 }, { x: 74, y: 75 }, { x: 74, y: 92 }],
        };
      case 'JUMP':
        return {
          head: { x: 50, y: 12 },
          spine: [{ x: 50, y: 12 }, { x: 50, y: 45 }],
          leftArm: [{ x: 50, y: 22 }, { x: 28, y: 15 }, { x: 22, y: 8 }],
          rightArm: [{ x: 50, y: 22 }, { x: 72, y: 15 }, { x: 78, y: 8 }],
          leftLeg: [{ x: 50, y: 45 }, { x: 38, y: 58 }, { x: 42, y: 75 }], // Tucked knees
          rightLeg: [{ x: 50, y: 45 }, { x: 62, y: 58 }, { x: 58, y: 75 }],
        };
      case 'DODGE_LEFT':
      case 'LEAN_LEFT':
        return {
          head: { x: 34, y: 24 },
          spine: [{ x: 34, y: 24 }, { x: 50, y: 55 }],
          leftArm: [{ x: 40, y: 32 }, { x: 25, y: 35 }, { x: 20, y: 25 }],
          rightArm: [{ x: 40, y: 32 }, { x: 48, y: 38 }, { x: 45, y: 28 }],
          leftLeg: [{ x: 50, y: 55 }, { x: 34, y: 72 }, { x: 28, y: 92 }],
          rightLeg: [{ x: 50, y: 55 }, { x: 64, y: 72 }, { x: 72, y: 92 }],
        };
      case 'DODGE_RIGHT':
      case 'LEAN_RIGHT':
        return {
          head: { x: 66, y: 24 },
          spine: [{ x: 66, y: 24 }, { x: 50, y: 55 }],
          leftArm: [{ x: 60, y: 32 }, { x: 52, y: 38 }, { x: 55, y: 28 }],
          rightArm: [{ x: 60, y: 32 }, { x: 75, y: 35 }, { x: 80, y: 25 }],
          leftLeg: [{ x: 50, y: 55 }, { x: 36, y: 72 }, { x: 28, y: 92 }],
          rightLeg: [{ x: 50, y: 55 }, { x: 66, y: 72 }, { x: 72, y: 92 }],
        };
      case 'RUN_IN_PLACE':
        return {
          head: { x: 50, y: 20 },
          spine: [{ x: 50, y: 20 }, { x: 50, y: 52 }],
          leftArm: [{ x: 50, y: 30 }, { x: 30, y: 22 }, { x: 25, y: 15 }],
          rightArm: [{ x: 50, y: 30 }, { x: 70, y: 38 }, { x: 75, y: 48 }],
          leftLeg: [{ x: 50, y: 52 }, { x: 32, y: 58 }, { x: 35, y: 70 }], // High knee up
          rightLeg: [{ x: 50, y: 52 }, { x: 60, y: 72 }, { x: 62, y: 92 }],
        };
      case 'REST':
      default:
        return {
          head: { x: 50, y: 22 },
          spine: [{ x: 50, y: 22 }, { x: 50, y: 55 }],
          leftArm: [{ x: 50, y: 32 }, { x: 36, y: 42 }, { x: 40, y: 32 }], // Guard ready
          rightArm: [{ x: 50, y: 32 }, { x: 64, y: 42 }, { x: 60, y: 32 }],
          leftLeg: [{ x: 50, y: 55 }, { x: 40, y: 72 }, { x: 36, y: 92 }],
          rightLeg: [{ x: 50, y: 55 }, { x: 60, y: 72 }, { x: 64, y: 92 }],
        };
    }
  };

  const pose = getPoseLines(currentAction);

  return (
    <div
      id="pose-guide-panel"
      className="flex flex-col items-start gap-2 select-none pointer-events-none"
    >
      {/* Upper-Left Glassmorphic Pose Guide HUD */}
      <div
        className="p-3 sm:p-4 rounded-2xl bg-black/55 backdrop-blur-xl border border-white/15 shadow-2xl flex flex-col items-center min-w-[130px] sm:min-w-[150px] transition-all duration-300"
        style={{
          boxShadow: `0 0 25px ${actionDef.color}33`,
          borderColor: actionDef.color,
        }}
      >
        <div className="w-full flex items-center justify-between gap-1 mb-1 border-b border-white/10 pb-1">
          <span className="text-[10px] font-black tracking-widest uppercase text-white/50">
            POSE CUE
          </span>
          <span
            className="text-[10px] font-bold px-1.5 py-0.2 rounded"
            style={{ backgroundColor: `${actionDef.color}22`, color: actionDef.color }}
          >
            {actionDef.category.toUpperCase()}
          </span>
        </div>

        {/* Animated Vector Human Figure */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_0_8px_currentColor]" style={{ color: actionDef.color }}>
            {/* Head */}
            <circle cx={pose.head.x} cy={pose.head.y} r={7} fill={actionDef.color} />

            {/* Spine */}
            <line x1={pose.spine[0].x} y1={pose.spine[0].y} x2={pose.spine[1].x} y2={pose.spine[1].y} stroke={actionDef.color} strokeWidth={4} strokeLinecap="round" />

            {/* Left Arm */}
            <polyline points={`${pose.leftArm[0].x},${pose.leftArm[0].y} ${pose.leftArm[1].x},${pose.leftArm[1].y} ${pose.leftArm[2].x},${pose.leftArm[2].y}`} fill="none" stroke={actionDef.color} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />

            {/* Right Arm */}
            <polyline points={`${pose.rightArm[0].x},${pose.rightArm[0].y} ${pose.rightArm[1].x},${pose.rightArm[1].y} ${pose.rightArm[2].x},${pose.rightArm[2].y}`} fill="none" stroke={actionDef.color} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />

            {/* Left Leg */}
            <polyline points={`${pose.leftLeg[0].x},${pose.leftLeg[0].y} ${pose.leftLeg[1].x},${pose.leftLeg[1].y} ${pose.leftLeg[2].x},${pose.leftLeg[2].y}`} fill="none" stroke={actionDef.color} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />

            {/* Right Leg */}
            <polyline points={`${pose.rightLeg[0].x},${pose.rightLeg[0].y} ${pose.rightLeg[1].x},${pose.rightLeg[1].y} ${pose.rightLeg[2].x},${pose.rightLeg[2].y}`} fill="none" stroke={actionDef.color} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Action Title Banner */}
        <div className="text-xs sm:text-sm font-black tracking-wider uppercase text-white mt-1 text-center">
          {actionDef.name}
        </div>
      </div>

      {/* Upcoming Action Anticipation Pill */}
      {nextDef && (
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-[11px] font-bold text-white/70">
          <Sparkles className="w-3 h-3 text-[#00f2ff]" />
          <span>NEXT:</span>
          <span style={{ color: nextDef.color }}>{nextDef.shortName}</span>
        </div>
      )}
    </div>
  );
};
