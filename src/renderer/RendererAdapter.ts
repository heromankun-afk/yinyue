import { IRenderer } from './IRenderer';
import { CanvasTunnelRenderer } from './CanvasTunnelRenderer';

export type RendererBackendType = 'canvas2d' | 'webgl' | 'threejs' | 'phaser';

/**
 * RendererFactory
 * Allows swapping between Canvas2D, Three.js, and Phaser renderers
 * without modifying gameplay logic, audio clock, or beatmap data.
 */
export class RendererFactory {
  public static createRenderer(type: RendererBackendType = 'canvas2d'): IRenderer {
    switch (type) {
      case 'canvas2d':
        return new CanvasTunnelRenderer();
      case 'threejs':
      case 'webgl':
      case 'phaser':
        // Extensible stub for future Three.js / Phaser WebGL migration
        console.info(`[RendererFactory] Initializing Canvas2D fallback for backend "${type}"`);
        return new CanvasTunnelRenderer();
      default:
        return new CanvasTunnelRenderer();
    }
  }
}
