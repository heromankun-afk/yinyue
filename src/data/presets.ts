/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ThemeConfig, ThemeType, WorkoutTrack, ActionType, TimelineNote } from '../types';

export const THEMES: Record<ThemeType, ThemeConfig> = {
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Immersive Neon',
    bgDark: '#020205',
    primary: '#00f2ff', // Cyan Left Punch & Primary Highlights
    secondary: '#ff00ff', // Magenta Right Punch
    accent: '#ffee00', // Gold / Superb / Squat
    warning: '#7000ff', // Deep neon purple
    gridColor: '#00f2ff2b',
    tunnelRingColor: '#301060',
    sunGlow: '#7000ff',
    particleColors: ['#00f2ff', '#ff00ff', '#ffee00', '#7000ff', '#ffffff'],
  },
  solar: {
    id: 'solar',
    name: 'Solar Flare',
    bgDark: '#070202',
    primary: '#ffaa00',
    secondary: '#ff3700',
    accent: '#ffee00',
    warning: '#ff1100',
    gridColor: '#ff770033',
    tunnelRingColor: '#40150a',
    sunGlow: '#ffaa00',
    particleColors: ['#ffaa00', '#ff3700', '#ffee00', '#ffffff'],
  },
  matrix: {
    id: 'matrix',
    name: 'Matrix Emerald',
    bgDark: '#020604',
    primary: '#00ff66',
    secondary: '#00f2ff',
    accent: '#ffee00',
    warning: '#00cc66',
    gridColor: '#00ff6633',
    tunnelRingColor: '#10301a',
    sunGlow: '#00ff88',
    particleColors: ['#00ff66', '#00f2ff', '#ffee00', '#ffffff'],
  },
  ultraviolet: {
    id: 'ultraviolet',
    name: 'Ultraviolet Rave',
    bgDark: '#030108',
    primary: '#00f2ff',
    secondary: '#ff00ff',
    accent: '#ffee00',
    warning: '#7000ff',
    gridColor: '#7000ff33',
    tunnelRingColor: '#301060',
    sunGlow: '#c084fc',
    particleColors: ['#00f2ff', '#ff00ff', '#7000ff', '#ffffff'],
  },
};

export const ACTION_CONFIG: Record<ActionType, {
  name: string;
  shortName: string;
  iconName: string;
  color: string;
  secondaryColor: string;
  instruction: string;
  caloriesPerHit: number;
}> = {
  PUNCH_L: {
    name: 'Left Punch',
    shortName: 'LEFT PUNCH',
    iconName: 'Zap',
    color: '#00f2ff',
    secondaryColor: '#00a3cc',
    instruction: 'Left Jab Forward',
    caloriesPerHit: 0.38,
  },
  PUNCH_R: {
    name: 'Right Punch',
    shortName: 'RIGHT PUNCH',
    iconName: 'Flame',
    color: '#ff00ff',
    secondaryColor: '#cc00cc',
    instruction: 'Right Cross Forward',
    caloriesPerHit: 0.38,
  },
  MOVE_L: {
    name: 'Move Left',
    shortName: 'DODGE LEFT',
    iconName: 'ArrowLeft',
    color: '#00f2ff',
    secondaryColor: '#0090c0',
    instruction: 'Dodge Obstacle Left',
    caloriesPerHit: 0.48,
  },
  MOVE_R: {
    name: 'Move Right',
    shortName: 'DODGE RIGHT',
    iconName: 'ArrowRight',
    color: '#ff00ff',
    secondaryColor: '#c000a0',
    instruction: 'Dodge Obstacle Right',
    caloriesPerHit: 0.48,
  },
  SQUAT: {
    name: 'Squat Duck',
    shortName: 'SQUAT NOW',
    iconName: 'ArrowDown',
    color: '#ffee00',
    secondaryColor: '#c8ba00',
    instruction: 'Duck Under Laser',
    caloriesPerHit: 0.75,
  },
  JUMP: {
    name: 'Power Jump',
    shortName: 'JUMP UP',
    iconName: 'ArrowUp',
    color: '#00f2ff',
    secondaryColor: '#00c0d0',
    instruction: 'Leap Over Hurdle',
    caloriesPerHit: 0.85,
  },
};

// Helper to generate patterned workouts easily
export function generateChoreography(
  durationSeconds: number,
  bpm: number,
  intensity: 'low' | 'med' | 'high'
): TimelineNote[] {
  const notes: TimelineNote[] = [];
  const beatDuration = 60 / bpm;
  let t = 3.0; // Start at 3 seconds for initial warm-up

  let idCounter = 1;

  while (t < durationSeconds - 2) {
    const patternType = Math.floor(Math.random() * 6);

    if (patternType === 0) {
      // 1-2 Punch combo
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'PUNCH_L', lane: -1 });
      t += beatDuration;
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'PUNCH_R', lane: 1 });
      t += beatDuration * (intensity === 'high' ? 1 : 2);
    } else if (patternType === 1) {
      // Rapid 4-Punch Blitz
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'PUNCH_L', lane: -1 });
      t += beatDuration * 0.5;
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'PUNCH_R', lane: 1 });
      t += beatDuration * 0.5;
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'PUNCH_L', lane: -1 });
      t += beatDuration * 0.5;
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'PUNCH_R', lane: 1 });
      t += beatDuration * 2;
    } else if (patternType === 2) {
      // Squat & Jump interval
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'SQUAT', lane: 0 });
      t += beatDuration * 2;
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'JUMP', lane: 0 });
      t += beatDuration * 2;
    } else if (patternType === 3) {
      // Weave Dodge left & right
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'MOVE_L', lane: -1 });
      t += beatDuration * 1.5;
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'MOVE_R', lane: 1 });
      t += beatDuration * 1.5;
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'PUNCH_R', lane: 1 });
      t += beatDuration * 1.5;
    } else if (patternType === 4) {
      // Squat then rapid double punch
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'SQUAT', lane: 0 });
      t += beatDuration * 1.5;
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'PUNCH_L', lane: -1 });
      t += beatDuration * 0.75;
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'PUNCH_R', lane: 1 });
      t += beatDuration * 2;
    } else {
      // Jump & Land Punch
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'JUMP', lane: 0 });
      t += beatDuration * 1.5;
      notes.push({ id: `gen-${idCounter++}`, time: Number(t.toFixed(3)), action: 'PUNCH_L', lane: -1 });
      t += beatDuration * 1.5;
    }
  }

  return notes.sort((a, b) => a.time - b.time);
}

export const PRESET_TRACKS: WorkoutTrack[] = [
  {
    id: 'track-cyber-rush',
    title: 'Neon Rush 128 (Full Body Cardio)',
    difficulty: 'Intermediate',
    bpm: 128,
    duration: 60,
    musicGenre: 'Cyberpunk Synthwave',
    description: 'High energy 60-second cardio routine featuring balanced boxing jabs, squat hurdles, and side weaves.',
    notes: [
      { id: 'n1', time: 3.0, action: 'PUNCH_L', lane: -1 },
      { id: 'n2', time: 3.937, action: 'PUNCH_R', lane: 1 },
      { id: 'n3', time: 4.875, action: 'PUNCH_L', lane: -1 },
      { id: 'n4', time: 5.812, action: 'PUNCH_R', lane: 1 },
      { id: 'n5', time: 7.2, action: 'MOVE_L', lane: -1 },
      { id: 'n6', time: 8.8, action: 'MOVE_R', lane: 1 },
      { id: 'n7', time: 10.5, action: 'SQUAT', lane: 0 },
      { id: 'n8', time: 12.2, action: 'JUMP', lane: 0 },
      { id: 'n9', time: 14.0, action: 'PUNCH_L', lane: -1 },
      { id: 'n10', time: 14.47, action: 'PUNCH_R', lane: 1 },
      { id: 'n11', time: 15.5, action: 'PUNCH_L', lane: -1 },
      { id: 'n12', time: 15.97, action: 'PUNCH_R', lane: 1 },
      { id: 'n13', time: 17.5, action: 'SQUAT', lane: 0 },
      { id: 'n14', time: 19.0, action: 'MOVE_L', lane: -1 },
      { id: 'n15', time: 20.2, action: 'PUNCH_R', lane: 1 },
      { id: 'n16', time: 21.5, action: 'MOVE_R', lane: 1 },
      { id: 'n17', time: 22.7, action: 'PUNCH_L', lane: -1 },
      { id: 'n18', time: 24.2, action: 'JUMP', lane: 0 },
      { id: 'n19', time: 25.8, action: 'SQUAT', lane: 0 },
      { id: 'n20', time: 27.5, action: 'PUNCH_L', lane: -1 },
      { id: 'n21', time: 27.97, action: 'PUNCH_R', lane: 1 },
      { id: 'n22', time: 28.44, action: 'PUNCH_L', lane: -1 },
      { id: 'n23', time: 28.91, action: 'PUNCH_R', lane: 1 },
      { id: 'n24', time: 30.5, action: 'MOVE_L', lane: -1 },
      { id: 'n25', time: 32.0, action: 'MOVE_R', lane: 1 },
      { id: 'n26', time: 33.5, action: 'SQUAT', lane: 0 },
      { id: 'n27', time: 35.0, action: 'JUMP', lane: 0 },
      { id: 'n28', time: 37.0, action: 'PUNCH_L', lane: -1 },
      { id: 'n29', time: 37.7, action: 'PUNCH_R', lane: 1 },
      { id: 'n30', time: 39.0, action: 'MOVE_L', lane: -1 },
      { id: 'n31', time: 40.5, action: 'SQUAT', lane: 0 },
      { id: 'n32', time: 42.0, action: 'JUMP', lane: 0 },
      { id: 'n33', time: 44.0, action: 'PUNCH_R', lane: 1 },
      { id: 'n34', time: 44.47, action: 'PUNCH_L', lane: -1 },
      { id: 'n35', time: 45.8, action: 'MOVE_R', lane: 1 },
      { id: 'n36', time: 47.2, action: 'SQUAT', lane: 0 },
      { id: 'n37', time: 49.0, action: 'JUMP', lane: 0 },
      { id: 'n38', time: 51.0, action: 'PUNCH_L', lane: -1 },
      { id: 'n39', time: 51.47, action: 'PUNCH_R', lane: 1 },
      { id: 'n40', time: 51.94, action: 'PUNCH_L', lane: -1 },
      { id: 'n41', time: 52.41, action: 'PUNCH_R', lane: 1 },
      { id: 'n42', time: 54.0, action: 'SQUAT', lane: 0 },
      { id: 'n43', time: 56.0, action: 'JUMP', lane: 0 },
      { id: 'n44', time: 57.5, action: 'PUNCH_L', lane: -1 },
      { id: 'n45', time: 58.0, action: 'PUNCH_R', lane: 1 },
    ],
  },
  {
    id: 'track-hiit-blitz',
    title: 'HIIT Blitz 140 (Squat & Jump Madness)',
    difficulty: 'Advanced',
    bpm: 140,
    duration: 60,
    musicGenre: 'Cyber Rave',
    description: 'Fast-paced HIIT workout emphasizing lower body power explosion with frequent squats and leaps.',
    notes: [
      { id: 'hb-1', time: 2.5, action: 'SQUAT', lane: 0 },
      { id: 'hb-2', time: 4.2, action: 'JUMP', lane: 0 },
      { id: 'hb-3', time: 6.0, action: 'SQUAT', lane: 0 },
      { id: 'hb-4', time: 7.8, action: 'JUMP', lane: 0 },
      { id: 'hb-5', time: 9.5, action: 'PUNCH_L', lane: -1 },
      { id: 'hb-6', time: 9.93, action: 'PUNCH_R', lane: 1 },
      { id: 'hb-7', time: 11.2, action: 'MOVE_L', lane: -1 },
      { id: 'hb-8', time: 12.6, action: 'MOVE_R', lane: 1 },
      { id: 'hb-9', time: 14.0, action: 'SQUAT', lane: 0 },
      { id: 'hb-10', time: 15.5, action: 'JUMP', lane: 0 },
      { id: 'hb-11', time: 17.0, action: 'SQUAT', lane: 0 },
      { id: 'hb-12', time: 18.5, action: 'JUMP', lane: 0 },
      { id: 'hb-13', time: 20.0, action: 'PUNCH_L', lane: -1 },
      { id: 'hb-14', time: 20.43, action: 'PUNCH_R', lane: 1 },
      { id: 'hb-15', time: 20.86, action: 'PUNCH_L', lane: -1 },
      { id: 'hb-16', time: 21.29, action: 'PUNCH_R', lane: 1 },
      { id: 'hb-17', time: 23.0, action: 'MOVE_L', lane: -1 },
      { id: 'hb-18', time: 24.5, action: 'MOVE_R', lane: 1 },
      { id: 'hb-19', time: 26.0, action: 'SQUAT', lane: 0 },
      { id: 'hb-20', time: 27.5, action: 'JUMP', lane: 0 },
      { id: 'hb-21', time: 29.0, action: 'SQUAT', lane: 0 },
      { id: 'hb-22', time: 30.5, action: 'JUMP', lane: 0 },
      { id: 'hb-23', time: 32.5, action: 'PUNCH_L', lane: -1 },
      { id: 'hb-24', time: 33.0, action: 'PUNCH_R', lane: 1 },
      { id: 'hb-25', time: 34.5, action: 'MOVE_L', lane: -1 },
      { id: 'hb-26', time: 36.0, action: 'MOVE_R', lane: 1 },
      { id: 'hb-27', time: 37.5, action: 'SQUAT', lane: 0 },
      { id: 'hb-28', time: 39.0, action: 'JUMP', lane: 0 },
      { id: 'hb-29', time: 41.0, action: 'PUNCH_L', lane: -1 },
      { id: 'hb-30', time: 41.43, action: 'PUNCH_R', lane: 1 },
      { id: 'hb-31', time: 43.0, action: 'SQUAT', lane: 0 },
      { id: 'hb-32', time: 44.5, action: 'JUMP', lane: 0 },
      { id: 'hb-33', time: 46.5, action: 'MOVE_L', lane: -1 },
      { id: 'hb-34', time: 48.0, action: 'MOVE_R', lane: 1 },
      { id: 'hb-35', time: 49.5, action: 'SQUAT', lane: 0 },
      { id: 'hb-36', time: 51.0, action: 'JUMP', lane: 0 },
      { id: 'hb-37', time: 53.0, action: 'PUNCH_L', lane: -1 },
      { id: 'hb-38', time: 53.43, action: 'PUNCH_R', lane: 1 },
      { id: 'hb-39', time: 53.86, action: 'PUNCH_L', lane: -1 },
      { id: 'hb-40', time: 54.29, action: 'PUNCH_R', lane: 1 },
      { id: 'hb-41', time: 56.0, action: 'JUMP', lane: 0 },
    ],
  },
  {
    id: 'track-boxer-rythm',
    title: 'Shadow Boxer 120 (Rhythm Boxing)',
    difficulty: 'Beginner',
    bpm: 120,
    duration: 60,
    musicGenre: 'Electro Groove',
    description: 'Smooth, continuous rhythm boxing jab-cross patterns with evasive side stepping.',
    notes: [
      { id: 'bx-1', time: 3.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bx-2', time: 4.0, action: 'PUNCH_R', lane: 1 },
      { id: 'bx-3', time: 5.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bx-4', time: 6.0, action: 'PUNCH_R', lane: 1 },
      { id: 'bx-5', time: 7.5, action: 'MOVE_L', lane: -1 },
      { id: 'bx-6', time: 9.0, action: 'PUNCH_R', lane: 1 },
      { id: 'bx-7', time: 10.5, action: 'MOVE_R', lane: 1 },
      { id: 'bx-8', time: 12.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bx-9', time: 14.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bx-10', time: 14.5, action: 'PUNCH_R', lane: 1 },
      { id: 'bx-11', time: 15.5, action: 'PUNCH_L', lane: -1 },
      { id: 'bx-12', time: 16.0, action: 'PUNCH_R', lane: 1 },
      { id: 'bx-13', time: 18.0, action: 'SQUAT', lane: 0 },
      { id: 'bx-14', time: 20.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bx-15', time: 20.5, action: 'PUNCH_R', lane: 1 },
      { id: 'bx-16', time: 22.0, action: 'MOVE_L', lane: -1 },
      { id: 'bx-17', time: 23.5, action: 'PUNCH_R', lane: 1 },
      { id: 'bx-18', time: 25.0, action: 'MOVE_R', lane: 1 },
      { id: 'bx-19', time: 26.5, action: 'PUNCH_L', lane: -1 },
      { id: 'bx-20', time: 28.0, action: 'SQUAT', lane: 0 },
      { id: 'bx-21', time: 30.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bx-22', time: 30.5, action: 'PUNCH_R', lane: 1 },
      { id: 'bx-23', time: 31.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bx-24', time: 31.5, action: 'PUNCH_R', lane: 1 },
      { id: 'bx-25', time: 33.5, action: 'MOVE_L', lane: -1 },
      { id: 'bx-26', time: 35.0, action: 'MOVE_R', lane: 1 },
      { id: 'bx-27', time: 37.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bx-28', time: 38.0, action: 'PUNCH_R', lane: 1 },
      { id: 'bx-29', time: 40.0, action: 'SQUAT', lane: 0 },
      { id: 'bx-30', time: 42.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bx-31', time: 42.5, action: 'PUNCH_R', lane: 1 },
      { id: 'bx-32', time: 44.0, action: 'MOVE_L', lane: -1 },
      { id: 'bx-33', time: 45.5, action: 'MOVE_R', lane: 1 },
      { id: 'bx-34', time: 47.0, action: 'SQUAT', lane: 0 },
      { id: 'bx-35', time: 49.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bx-36', time: 49.5, action: 'PUNCH_R', lane: 1 },
      { id: 'bx-37', time: 50.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bx-38', time: 50.5, action: 'PUNCH_R', lane: 1 },
      { id: 'bx-39', time: 52.0, action: 'MOVE_L', lane: -1 },
      { id: 'bx-40', time: 53.5, action: 'MOVE_R', lane: 1 },
      { id: 'bx-41', time: 55.0, action: 'SQUAT', lane: 0 },
      { id: 'bx-42', time: 57.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bx-43', time: 57.5, action: 'PUNCH_R', lane: 1 },
    ],
  },
  {
    id: 'track-boss-ultra',
    title: 'Boss Battle Ultra 160 (Extreme)',
    difficulty: 'Extreme',
    bpm: 160,
    duration: 60,
    musicGenre: 'Hardstyle Cyber Bass',
    description: 'Relentless 160 BPM workout testing peak reflex, rapid dodge transitions, and aerial jumps.',
    notes: [
      { id: 'bs-1', time: 2.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bs-2', time: 2.375, action: 'PUNCH_R', lane: 1 },
      { id: 'bs-3', time: 2.75, action: 'PUNCH_L', lane: -1 },
      { id: 'bs-4', time: 3.125, action: 'PUNCH_R', lane: 1 },
      { id: 'bs-5', time: 4.2, action: 'SQUAT', lane: 0 },
      { id: 'bs-6', time: 5.4, action: 'JUMP', lane: 0 },
      { id: 'bs-7', time: 6.6, action: 'MOVE_L', lane: -1 },
      { id: 'bs-8', time: 7.7, action: 'MOVE_R', lane: 1 },
      { id: 'bs-9', time: 9.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bs-10', time: 9.375, action: 'PUNCH_R', lane: 1 },
      { id: 'bs-11', time: 10.5, action: 'SQUAT', lane: 0 },
      { id: 'bs-12', time: 11.8, action: 'JUMP', lane: 0 },
      { id: 'bs-13', time: 13.0, action: 'MOVE_L', lane: -1 },
      { id: 'bs-14', time: 14.1, action: 'MOVE_R', lane: 1 },
      { id: 'bs-15', time: 15.2, action: 'PUNCH_L', lane: -1 },
      { id: 'bs-16', time: 15.575, action: 'PUNCH_R', lane: 1 },
      { id: 'bs-17', time: 15.95, action: 'PUNCH_L', lane: -1 },
      { id: 'bs-18', time: 16.325, action: 'PUNCH_R', lane: 1 },
      { id: 'bs-19', time: 17.5, action: 'SQUAT', lane: 0 },
      { id: 'bs-20', time: 18.8, action: 'JUMP', lane: 0 },
      { id: 'bs-21', time: 20.0, action: 'MOVE_L', lane: -1 },
      { id: 'bs-22', time: 21.0, action: 'MOVE_R', lane: 1 },
      { id: 'bs-23', time: 22.0, action: 'SQUAT', lane: 0 },
      { id: 'bs-24', time: 23.2, action: 'JUMP', lane: 0 },
      { id: 'bs-25', time: 24.5, action: 'PUNCH_L', lane: -1 },
      { id: 'bs-26', time: 24.875, action: 'PUNCH_R', lane: 1 },
      { id: 'bs-27', time: 26.0, action: 'MOVE_L', lane: -1 },
      { id: 'bs-28', time: 27.2, action: 'SQUAT', lane: 0 },
      { id: 'bs-29', time: 28.5, action: 'JUMP', lane: 0 },
      { id: 'bs-30', time: 29.8, action: 'MOVE_R', lane: 1 },
      { id: 'bs-31', time: 31.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bs-32', time: 31.375, action: 'PUNCH_R', lane: 1 },
      { id: 'bs-33', time: 31.75, action: 'PUNCH_L', lane: -1 },
      { id: 'bs-34', time: 32.125, action: 'PUNCH_R', lane: 1 },
      { id: 'bs-35', time: 33.5, action: 'SQUAT', lane: 0 },
      { id: 'bs-36', time: 34.8, action: 'JUMP', lane: 0 },
      { id: 'bs-37', time: 36.0, action: 'MOVE_L', lane: -1 },
      { id: 'bs-38', time: 37.1, action: 'MOVE_R', lane: 1 },
      { id: 'bs-39', time: 38.5, action: 'SQUAT', lane: 0 },
      { id: 'bs-40', time: 39.8, action: 'JUMP', lane: 0 },
      { id: 'bs-41', time: 41.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bs-42', time: 41.375, action: 'PUNCH_R', lane: 1 },
      { id: 'bs-43', time: 42.5, action: 'MOVE_L', lane: -1 },
      { id: 'bs-44', time: 43.6, action: 'MOVE_R', lane: 1 },
      { id: 'bs-45', time: 45.0, action: 'SQUAT', lane: 0 },
      { id: 'bs-46', time: 46.2, action: 'JUMP', lane: 0 },
      { id: 'bs-47', time: 47.5, action: 'PUNCH_L', lane: -1 },
      { id: 'bs-48', time: 47.875, action: 'PUNCH_R', lane: 1 },
      { id: 'bs-49', time: 48.25, action: 'PUNCH_L', lane: -1 },
      { id: 'bs-50', time: 48.625, action: 'PUNCH_R', lane: 1 },
      { id: 'bs-51', time: 50.0, action: 'SQUAT', lane: 0 },
      { id: 'bs-52', time: 51.5, action: 'JUMP', lane: 0 },
      { id: 'bs-53', time: 53.0, action: 'MOVE_L', lane: -1 },
      { id: 'bs-54', time: 54.2, action: 'MOVE_R', lane: 1 },
      { id: 'bs-55', time: 55.5, action: 'SQUAT', lane: 0 },
      { id: 'bs-56', time: 56.8, action: 'JUMP', lane: 0 },
      { id: 'bs-57', time: 58.0, action: 'PUNCH_L', lane: -1 },
      { id: 'bs-58', time: 58.375, action: 'PUNCH_R', lane: 1 },
    ],
  },
];
