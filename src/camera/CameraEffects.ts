import { Camera3D } from './Camera3D';
import { CameraEffectType } from '../beatmap/types';

export class CameraEffectsManager {
  private camera: Camera3D;
  private shakeTime: number = 0;
  private shakeDuration: number = 0;
  private shakeIntensity: number = 0;

  private tiltTime: number = 0;
  private tiltDuration: number = 0;
  private targetTilt: number = 0;

  private fovTime: number = 0;
  private fovDuration: number = 0;

  constructor(camera: Camera3D) {
    this.camera = camera;
  }

  public triggerEffect(effect: CameraEffectType, customIntensity: number = 1.0): void {
    switch (effect) {
      case 'smallImpact':
        this.shake(0.15, 6 * customIntensity);
        break;
      case 'heavyImpact':
        this.shake(0.28, 16 * customIntensity);
        this.kickFov(0.22, 1.08);
        break;
      case 'fovKick':
        this.kickFov(0.25, 1.06 * customIntensity);
        break;
      case 'tiltLeft':
        this.tilt(-0.04 * customIntensity, 0.3);
        break;
      case 'tiltRight':
        this.tilt(0.04 * customIntensity, 0.3);
        break;
      case 'dropShake':
        this.shake(0.35, 14 * customIntensity);
        this.kickFov(0.3, 1.1);
        break;
      case 'none':
      default:
        break;
    }
  }

  public shake(duration: number, intensity: number): void {
    this.shakeDuration = duration;
    this.shakeTime = duration;
    this.shakeIntensity = intensity;
  }

  public tilt(angleRad: number, duration: number): void {
    this.targetTilt = angleRad;
    this.tiltDuration = duration;
    this.tiltTime = duration;
  }

  public kickFov(duration: number, targetMultiplier: number): void {
    this.fovDuration = duration;
    this.fovTime = duration;
    this.camera.fovMultiplier = targetMultiplier;
  }

  public update(dt: number): void {
    // Update Screen Shake
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      const progress = this.shakeTime / this.shakeDuration;
      const amp = this.shakeIntensity * progress;
      this.camera.shakeOffsetX = (Math.random() * 2 - 1) * amp;
      this.camera.shakeOffsetY = (Math.random() * 2 - 1) * amp;
    } else {
      this.camera.shakeOffsetX = 0;
      this.camera.shakeOffsetY = 0;
    }

    // Update Tilt
    if (this.tiltTime > 0) {
      this.tiltTime -= dt;
      const progress = this.tiltTime / this.tiltDuration;
      this.camera.tiltAngle = this.targetTilt * Math.sin(progress * Math.PI);
    } else {
      this.camera.tiltAngle = 0;
    }

    // Update FOV Kick decay
    if (this.fovTime > 0) {
      this.fovTime -= dt;
      const progress = this.fovTime / this.fovDuration;
      this.camera.fovMultiplier = 1.0 + (this.camera.fovMultiplier - 1.0) * progress;
    } else {
      this.camera.fovMultiplier = 1.0;
    }
  }
}
