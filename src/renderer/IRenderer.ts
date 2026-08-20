import { BeatmapEvent, HitFeedbackType } from '../beatmap/types';
import { ThemeDefinition } from '../themes/types';

export interface RenderFrameContext {
  currentTime: number;
  bpm: number;
  beatProgress: number; // 0.0 - 1.0 within current beat
  activeEvents: BeatmapEvent[];
  combo: number;
  score: number;
  width: number;
  height: number;
  dt: number;
}

export interface IRenderer {
  /**
   * Initializes the renderer onto a host DOM element (e.g. HTML5 Canvas or WebGL container)
   */
  init(container: HTMLElement | HTMLCanvasElement): void;

  /**
   * Updates rendering resolution and aspect-ratio bounds
   */
  resize(width: number, height: number): void;

  /**
   * Main render call executed every requestAnimationFrame
   */
  render(context: RenderFrameContext): void;

  /**
   * Triggers a hit burst or feedback visual effect at a target lane position
   */
  triggerHit(event: BeatmapEvent, rating: HitFeedbackType): void;

  /**
   * Applies a new visual theme dynamically
   */
  setTheme(theme: ThemeDefinition): void;

  /**
   * Cleans up GPU buffers, canvas contexts, and event listeners
   */
  destroy(): void;
}
