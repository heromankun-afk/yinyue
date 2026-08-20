import { IRenderer, RenderFrameContext } from './IRenderer';
import { ThemeDefinition } from '../themes/types';
import { THEME_NEON } from '../themes/ThemeRegistry';
import { Camera3D, Point3D } from '../camera/Camera3D';
import { CameraEffectsManager } from '../camera/CameraEffects';
import { ParticleSystem } from '../effects/ParticleSystem';
import { BeatmapEvent, HitFeedbackType } from '../beatmap/types';
import { getActionDef } from '../actions/FitnessActionRegistry';
import { getObjectDef } from '../obstacles/RhythmObjectRegistry';
import { LaneType } from '../actions/types';

export class CanvasTunnelRenderer implements IRenderer {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private theme: ThemeDefinition = THEME_NEON;
  private camera: Camera3D = new Camera3D();
  private cameraEffects: CameraEffectsManager = new CameraEffectsManager(this.camera);
  private particles: ParticleSystem = new ParticleSystem(350);

  private width: number = 1920;
  private height: number = 1080;

  public init(container: HTMLElement | HTMLCanvasElement): void {
    if (container instanceof HTMLCanvasElement) {
      this.canvas = container;
    } else {
      this.canvas = document.createElement('canvas');
      container.appendChild(this.canvas);
    }
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.resize(this.canvas.width || 1920, this.canvas.height || 1080);
  }

  public resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    if (this.canvas) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
  }

  public setTheme(theme: ThemeDefinition): void {
    this.theme = theme;
  }

  public triggerHit(event: BeatmapEvent, rating: HitFeedbackType): void {
    if (rating === 'NONE') return;

    // Trigger camera effect if attached
    if (event.cameraEffect && event.cameraEffect !== 'none') {
      this.cameraEffects.triggerEffect(event.cameraEffect, rating === 'PERFECT' ? 1.2 : 0.8);
    } else if (rating === 'PERFECT') {
      this.cameraEffects.shake(0.12, 6);
    }

    // Determine 3D hit position for particles
    const lanePoint = this.getLanePoint3D(event.lane, 1.0);
    const screenPos = this.camera.project(lanePoint, this.width, this.height);

    const actionDef = getActionDef(event.action);
    const burstColor = rating === 'MISS' ? this.theme.colors.missColor : actionDef.color;

    this.particles.emitHitBurst(screenPos.x, screenPos.y, burstColor, rating === 'PERFECT' ? 28 : 16);
    this.particles.emitShockwave(screenPos.x, screenPos.y, burstColor);
  }

  public render(ctxFrame: RenderFrameContext): void {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const { currentTime, bpm, beatProgress, activeEvents, dt } = ctxFrame;

    // Update camera effects & particle physics
    this.cameraEffects.update(dt);
    this.particles.update(dt);

    const w = this.width;
    const h = this.height;
    const cx = w / 2 + this.camera.shakeOffsetX;
    const cy = h * this.camera.horizonYRatio + this.camera.shakeOffsetY;

    ctx.save();

    // Apply Camera Tilt
    if (this.camera.tiltAngle !== 0) {
      ctx.translate(cx, cy);
      ctx.rotate(this.camera.tiltAngle);
      ctx.translate(-cx, -cy);
    }

    // 1. Deep Cosmic Background
    ctx.fillStyle = this.theme.colors.bgDark;
    ctx.fillRect(0, 0, w, h);

    // 2. Radiating Horizon Glow & Sun
    this.renderHorizonSun(ctx, cx, cy, w, h, beatProgress);

    // 3. Perspective Ground Grid & Speed Lines
    this.renderGroundGrid(ctx, cx, cy, w, h, currentTime, bpm);

    // 4. Approaching Geometric Tunnel Frames
    this.renderTunnelRings(ctx, cx, cy, currentTime);

    // 5. Hit Zone Targets & Lane Footprints
    this.renderHitZones(ctx, w, h, beatProgress);

    // 6. 3D Approaching Rhythm Objects & Obstacles
    this.renderRhythmObjects(ctx, activeEvents, currentTime, w, h);

    // 7. Hit Particles & Explosions
    this.particles.render(ctx);

    ctx.restore();
  }

  private renderHorizonSun(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    w: number,
    h: number,
    beatProgress: number
  ): void {
    const horizonY = cy - 20;

    // Radial Atmosphere Aura
    const sunGrad = ctx.createRadialGradient(cx, horizonY, 10, cx, horizonY, w * 0.45);
    sunGrad.addColorStop(0, this.theme.colors.horizonGlow + '44');
    sunGrad.addColorStop(0.35, this.theme.colors.primary + '18');
    sunGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h);

    // Radiating Perspective Guide Rays
    ctx.save();
    ctx.lineWidth = 1.5;
    const rayTargets = [
      { x: -100, y: -100 },
      { x: w / 2, y: -300 },
      { x: w + 100, y: -100 },
      { x: w + 250, y: horizonY },
      { x: w + 150, y: h + 150 },
      { x: w / 2, y: h + 300 },
      { x: -150, y: h + 150 },
      { x: -250, y: horizonY },
    ];

    rayTargets.forEach((t) => {
      const grad = ctx.createLinearGradient(cx, horizonY, t.x, t.y);
      grad.addColorStop(0, this.theme.colors.primary + '55');
      grad.addColorStop(0.7, this.theme.colors.secondary + '22');
      grad.addColorStop(1, 'transparent');
      ctx.strokeStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx, horizonY);
      ctx.lineTo(t.x, t.y);
      ctx.stroke();
    });
    ctx.restore();

    // Pulsing Horizon Core
    const sunRadius = 55 + Math.sin(beatProgress * Math.PI * 2) * 5;
    ctx.beginPath();
    ctx.arc(cx, horizonY, sunRadius, Math.PI, 0, false);
    ctx.fillStyle = this.theme.colors.sunCore;
    ctx.shadowColor = this.theme.colors.primary;
    ctx.shadowBlur = 30;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Horizon Sun Horizontal Slices (Synthwave aesthetic)
    ctx.strokeStyle = this.theme.colors.bgDark;
    ctx.lineWidth = 3;
    const step = Math.max(6, Math.floor(sunRadius / (this.theme.sunSegments || 8)));
    for (let s = horizonY - sunRadius + 8; s < horizonY; s += step) {
      ctx.beginPath();
      ctx.moveTo(cx - sunRadius, s);
      ctx.lineTo(cx + sunRadius, s);
      ctx.stroke();
    }
  }

  private renderGroundGrid(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    w: number,
    h: number,
    currentTime: number,
    bpm: number
  ): void {
    const floorY = cy + 25;
    const gridSpeed = (bpm / 60) * 1.5;
    const gridOffset = (currentTime * gridSpeed) % 1;

    ctx.save();
    ctx.strokeStyle = this.theme.colors.gridColor;
    ctx.lineWidth = 1.8;
    ctx.shadowColor = this.theme.colors.primary;
    ctx.shadowBlur = 4;

    // Longitudinal Perspective Rays
    const numLanes = 20;
    for (let i = -numLanes / 2; i <= numLanes / 2; i++) {
      const bottomX = cx + i * (w / 14);
      ctx.beginPath();
      ctx.moveTo(cx, floorY);
      ctx.lineTo(bottomX, h + 100);
      ctx.stroke();
    }

    // Transverse Cross Grid Lines (moving toward camera)
    const numCrossLines = 14;
    for (let j = 0; j < numCrossLines; j++) {
      const depth = (j + gridOffset) / numCrossLines;
      const z = Math.pow(depth, 2.3);
      const y = floorY + z * (h - floorY + 80);
      const currentW = z * w * 1.5;

      ctx.beginPath();
      ctx.moveTo(cx - currentW / 2, y);
      ctx.lineTo(cx + currentW / 2, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private renderTunnelRings(ctx: CanvasRenderingContext2D, cx: number, cy: number, currentTime: number): void {
    const numRings = 7;
    const ringSpeed = 1.6;
    const ringOffset = (currentTime * ringSpeed) % 1;

    for (let r = 0; r < numRings; r++) {
      const ringProgress = (r + ringOffset) / numRings;
      const scale = Math.pow(ringProgress, 2.2);
      if (scale < 0.04) continue;

      const rw = 1250 * scale;
      const rh = 820 * scale;
      const rx = cx - rw / 2;
      const ry = cy - rh / 2 - 15 * scale;

      ctx.save();
      ctx.strokeStyle = this.theme.colors.ringFrame;
      ctx.lineWidth = Math.max(1.5, 3 * scale);
      ctx.globalAlpha = Math.min(0.85, scale * 1.1);
      ctx.shadowColor = this.theme.colors.horizonGlow;
      ctx.shadowBlur = 8 * scale;

      ctx.strokeRect(rx, ry, rw, rh);

      // Cyber Corner Brackets
      if (scale > 0.25) {
        ctx.strokeStyle = this.theme.colors.primary;
        ctx.lineWidth = Math.max(2, 3.5 * scale);
        const cornerLen = 30 * scale;

        // Top Left
        ctx.beginPath();
        ctx.moveTo(rx, ry + cornerLen);
        ctx.lineTo(rx, ry);
        ctx.lineTo(rx + cornerLen, ry);
        ctx.stroke();

        // Top Right
        ctx.strokeStyle = this.theme.colors.secondary;
        ctx.beginPath();
        ctx.moveTo(rx + rw - cornerLen, ry);
        ctx.lineTo(rx + rw, ry);
        ctx.lineTo(rx + rw, ry + cornerLen);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private renderHitZones(ctx: CanvasRenderingContext2D, w: number, h: number, beatProgress: number): void {
    // Left & Right Strike Target Zones
    const lanes: LaneType[] = ['left', 'right', 'center'];

    lanes.forEach((lane) => {
      const p3d = this.getLanePoint3D(lane, 1.0);
      const pos = this.camera.project(p3d, w, h);
      const isLeft = lane === 'left';
      const color = isLeft ? this.theme.colors.primary : lane === 'right' ? this.theme.colors.secondary : this.theme.colors.accent;

      const pulseScale = 1.0 + Math.sin(beatProgress * Math.PI * 2) * 0.06;
      const radius = 48 * pulseScale;

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.shadowColor = color;
      ctx.shadowBlur = 20;

      // Outer targeting bracket
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Inner crosshair ticks
      ctx.lineWidth = 2;
      const tickLen = 8;
      ctx.beginPath();
      ctx.moveTo(pos.x - radius - tickLen, pos.y);
      ctx.lineTo(pos.x - radius + tickLen, pos.y);
      ctx.moveTo(pos.x + radius - tickLen, pos.y);
      ctx.lineTo(pos.x + radius + tickLen, pos.y);
      ctx.moveTo(pos.x, pos.y - radius - tickLen);
      ctx.lineTo(pos.x, pos.y - radius + tickLen);
      ctx.moveTo(pos.x, pos.y + radius - tickLen);
      ctx.lineTo(pos.x, pos.y + radius + tickLen);
      ctx.stroke();

      ctx.restore();
    });
  }

  private renderRhythmObjects(
    ctx: CanvasRenderingContext2D,
    events: BeatmapEvent[],
    currentTime: number,
    w: number,
    h: number
  ): void {
    // Sort back-to-front by depth
    const sorted = [...events].sort((a, b) => b.time - a.time);

    for (const evt of sorted) {
      const timeRemaining = evt.time - currentTime;
      const travelTime = Math.max(0.2, evt.travelTime);
      const depthProgress = 1.0 - timeRemaining / travelTime; // 0.0 at spawn, 1.0 at hit zone

      if (depthProgress < 0.01 || depthProgress > 1.35) continue;

      const p3d = this.getLanePoint3D(evt.lane, depthProgress);
      const proj = this.camera.project(p3d, w, h);
      if (!proj.visible) continue;

      const actionDef = getActionDef(evt.action);
      const objDef = getObjectDef(evt.objectType);

      this.draw3DObject(ctx, proj.x, proj.y, proj.scale, evt, actionDef.color, objDef.id);
    }
  }

  private draw3DObject(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    evt: BeatmapEvent,
    baseColor: string,
    objType: string
  ): void {
    ctx.save();
    ctx.shadowColor = baseColor;
    ctx.shadowBlur = 18 * scale;

    if (objType === 'Wall') {
      // Large vertical barrier for dodging
      const wallW = 180 * scale;
      const wallH = 260 * scale;
      ctx.fillStyle = baseColor + '44';
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = Math.max(2, 4 * scale);

      ctx.strokeRect(x - wallW / 2, y - wallH / 2, wallW, wallH);
      ctx.fillRect(x - wallW / 2, y - wallH / 2, wallW, wallH);

      // Warning chevron / stripes
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.moveTo(x - wallW * 0.3, y);
      ctx.lineTo(x, y - wallH * 0.2);
      ctx.lineTo(x + wallW * 0.3, y);
      ctx.stroke();
    } else if (objType === 'Gate') {
      // Overhead beam requiring squat
      const gateW = 420 * scale;
      const gateH = 55 * scale;
      ctx.fillStyle = baseColor + '66';
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = Math.max(2, 5 * scale);

      ctx.strokeRect(x - gateW / 2, y - gateH / 2, gateW, gateH);
      ctx.fillRect(x - gateW / 2, y - gateH / 2, gateW, gateH);

      // Downward chevron hazard indicator
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(10, 18 * scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('▼ SQUAT ▼', x, y + 6 * scale);
    } else if (objType === 'Wave') {
      // Low ground hurdle requiring jump
      const waveW = 380 * scale;
      const waveH = 45 * scale;
      ctx.fillStyle = baseColor + '55';
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = Math.max(2, 4 * scale);

      ctx.strokeRect(x - waveW / 2, y - waveH / 2, waveW, waveH);
      ctx.fillRect(x - waveW / 2, y - waveH / 2, waveW, waveH);

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(10, 16 * scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('▲ JUMP ▲', x, y + 5 * scale);
    } else if (objType === 'Block') {
      // Isometric 3D Strike Cube
      const size = 60 * scale;
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = Math.max(2, 3.5 * scale);
      ctx.fillStyle = baseColor + '44';

      ctx.strokeRect(x - size / 2, y - size / 2, size, size);
      ctx.fillRect(x - size / 2, y - size / 2, size, size);

      // Inner diamond cross
      ctx.strokeRect(x - size * 0.25, y - size * 0.25, size * 0.5, size * 0.5);
    } else {
      // Standard Glowing Orb / Ring Note
      const radius = 38 * scale;

      // Outer glow circle
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = Math.max(2, 4 * scale);
      ctx.fillStyle = baseColor + '55';
      ctx.fill();
      ctx.stroke();

      // Solid bright white core
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }

    ctx.restore();
  }

  private getLanePoint3D(lane: LaneType, depth: number): Point3D {
    // 3D coordinates: x: -1..1, y: -1..1, z: 0..1
    switch (lane) {
      case 'left':
        return { x: -0.65, y: 0.15, z: depth };
      case 'right':
        return { x: 0.65, y: 0.15, z: depth };
      case 'far-left':
        return { x: -0.95, y: 0.15, z: depth };
      case 'far-right':
        return { x: 0.95, y: 0.15, z: depth };
      case 'overhead':
        return { x: 0.0, y: -0.65, z: depth };
      case 'low':
        return { x: 0.0, y: 0.75, z: depth };
      case 'center':
      default:
        return { x: 0.0, y: 0.15, z: depth };
    }
  }

  public destroy(): void {
    this.particles.clear();
    this.ctx = null;
    this.canvas = null;
  }
}
