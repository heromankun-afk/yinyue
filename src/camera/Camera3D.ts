/**
 * Camera3D & Perspective Projection
 * Handles transformation from 3D world space (x, y, z depth 0.0 - 1.0)
 * to 2D canvas screen space with field of view and focal perspective scaling.
 */

export interface Point3D {
  x: number; // World horizontal (-1.0 to 1.0)
  y: number; // World vertical (-1.0 to 1.0)
  z: number; // Depth (0.0 = horizon spawn, 1.0 = player hit zone)
}

export interface ScreenPoint {
  x: number;
  y: number;
  scale: number;
  visible: boolean;
}

export class Camera3D {
  public fov: number = 75;
  public horizonYRatio: number = 0.44; // Vanishing point vertical position ratio

  public shakeOffsetX: number = 0;
  public shakeOffsetY: number = 0;
  public tiltAngle: number = 0; // In radians
  public fovMultiplier: number = 1.0;

  /**
   * Projects a 3D normalized point (x: -1..1, y: -1..1, z: 0..1) to screen coordinates
   */
  public project(p: Point3D, screenWidth: number, screenHeight: number): ScreenPoint {
    const cx = screenWidth / 2 + this.shakeOffsetX;
    const cy = screenHeight * this.horizonYRatio + this.shakeOffsetY;

    // Non-linear depth expansion (exponential acceleration toward camera)
    const normalizedZ = Math.max(0.001, Math.min(1.0, p.z));
    const scale = Math.pow(normalizedZ, 2.3) * this.fovMultiplier;

    // World bounds mapping
    const spreadX = screenWidth * 0.48;
    const spreadY = screenHeight * 0.42;

    const screenX = cx + p.x * spreadX * scale;
    const screenY = cy + p.y * spreadY * scale;

    return {
      x: screenX,
      y: screenY,
      scale,
      visible: normalizedZ >= 0.01,
    };
  }

  public resetEffects(): void {
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
    this.tiltAngle = 0;
    this.fovMultiplier = 1.0;
  }
}
