import { ThemeDefinition } from './types';

export const THEME_NEON: ThemeDefinition = {
  id: 'neon',
  name: 'Neon Cyberpunk',
  description: 'Signature electric cyan, hyper magenta, and violet depth glow',
  colors: {
    primary: '#00f2ff',
    secondary: '#ff00ff',
    accent: '#ffee00',
    bgDark: '#020205',
    bgGlass: 'rgba(10, 6, 20, 0.75)',
    gridColor: 'rgba(0, 242, 255, 0.25)',
    horizonGlow: '#7000ff',
    sunCore: '#7000ff',
    ringFrame: '#301060',
    laneLines: 'rgba(255, 255, 255, 0.12)',
    hitZoneGlow: 'rgba(0, 242, 255, 0.4)',
    perfectColor: '#ffee00',
    superbColor: '#00f2ff',
    goodColor: '#10b981',
    missColor: '#ef4444',
  },
  particleGlowMultiplier: 1.2,
  bloomIntensity: 1.0,
  sunSegments: 8,
  fontFamily: 'system-ui, -apple-system, sans-serif',
};

export const THEME_CYBER: ThemeDefinition = {
  id: 'cyber',
  name: 'Matrix Cyber Grid',
  description: 'High-contrast emerald phosphors, terminal greens, and black carbon',
  colors: {
    primary: '#00ff66',
    secondary: '#00ccff',
    accent: '#ffff00',
    bgDark: '#010804',
    bgGlass: 'rgba(3, 20, 10, 0.8)',
    gridColor: 'rgba(0, 255, 102, 0.3)',
    horizonGlow: '#008844',
    sunCore: '#00bb55',
    ringFrame: '#043015',
    laneLines: 'rgba(0, 255, 102, 0.15)',
    hitZoneGlow: 'rgba(0, 255, 102, 0.45)',
    perfectColor: '#ffff00',
    superbColor: '#00ff66',
    goodColor: '#00ccff',
    missColor: '#ff3344',
  },
  particleGlowMultiplier: 1.0,
  bloomIntensity: 0.9,
  sunSegments: 6,
  fontFamily: 'monospace, system-ui',
};

export const THEME_SYNTHWAVE: ThemeDefinition = {
  id: 'synthwave',
  name: 'Outrun Synthwave 80s',
  description: 'Retro sunset gradients, warm amber, violet highways, and deep magenta',
  colors: {
    primary: '#ff7700',
    secondary: '#ff007f',
    accent: '#ffe600',
    bgDark: '#080112',
    bgGlass: 'rgba(25, 4, 35, 0.8)',
    gridColor: 'rgba(255, 0, 127, 0.35)',
    horizonGlow: '#ff0055',
    sunCore: '#ff8800',
    ringFrame: '#4a083b',
    laneLines: 'rgba(255, 119, 0, 0.2)',
    hitZoneGlow: 'rgba(255, 119, 0, 0.45)',
    perfectColor: '#ffe600',
    superbColor: '#ff007f',
    goodColor: '#00e5ff',
    missColor: '#ff2222',
  },
  particleGlowMultiplier: 1.3,
  bloomIntensity: 1.2,
  sunSegments: 10,
  fontFamily: 'system-ui, sans-serif',
};

export const THEME_FUTURISTIC: ThemeDefinition = {
  id: 'futuristic',
  name: 'Futuristic Minimalist Dark',
  description: 'Cold ice blue, arctic silver, and deep obsidian glass',
  colors: {
    primary: '#38bdf8',
    secondary: '#818cf8',
    accent: '#facc15',
    bgDark: '#030712',
    bgGlass: 'rgba(15, 23, 42, 0.8)',
    gridColor: 'rgba(56, 189, 248, 0.2)',
    horizonGlow: '#1e3a8a',
    sunCore: '#3b82f6',
    ringFrame: '#1e293b',
    laneLines: 'rgba(255, 255, 255, 0.08)',
    hitZoneGlow: 'rgba(56, 189, 248, 0.35)',
    perfectColor: '#facc15',
    superbColor: '#38bdf8',
    goodColor: '#4ade80',
    missColor: '#f87171',
  },
  particleGlowMultiplier: 0.9,
  bloomIntensity: 0.8,
  sunSegments: 5,
  fontFamily: 'system-ui, -apple-system, sans-serif',
};

export const THEMES: Record<string, ThemeDefinition> = {
  neon: THEME_NEON,
  cyber: THEME_CYBER,
  synthwave: THEME_SYNTHWAVE,
  futuristic: THEME_FUTURISTIC,
};

export function getTheme(id: string): ThemeDefinition {
  return THEMES[id] || THEMES.neon;
}
