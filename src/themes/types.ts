/**
 * Visual Theme Definition Interface
 */

export interface ThemeColors {
  primary: string;       // Primary accent (e.g. Electric Cyan)
  secondary: string;     // Secondary accent (e.g. Hyper Magenta)
  accent: string;        // Highlight / Warning / Double-strike (e.g. Neon Yellow)
  bgDark: string;        // Deepest canvas background
  bgGlass: string;       // Glassmorphism card fill
  gridColor: string;     // Perspective floor grid lines
  horizonGlow: string;   // Horizon sun / radial aura
  sunCore: string;       // Horizon sun solid fill
  ringFrame: string;     // Approaching geometric tunnel rings
  laneLines: string;     // Lane division lines
  hitZoneGlow: string;   // Target hit ring aura
  perfectColor: string;  // PERFECT rating font color
  superbColor: string;   // SUPERB rating font color
  goodColor: string;     // GOOD rating font color
  missColor: string;     // MISS rating font color
}

export interface ThemeDefinition {
  id: string;
  name: string;
  description: string;
  colors: ThemeColors;
  particleGlowMultiplier: number;
  bloomIntensity: number;
  sunSegments: number;
  fontFamily: string;
}
