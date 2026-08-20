import { ObjectPool } from './ObjectPool';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;     // Remaining life in seconds
  maxLife: number;  // Initial duration in seconds
  shape: 'circle' | 'spark' | 'ring';
  active: boolean;
}

export class ParticleSystem {
  private particles: Particle[] = [];
  private pool: ObjectPool<Particle>;

  constructor(maxParticles: number = 300) {
    this.pool = new ObjectPool<Particle>(
      () => ({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 4,
        color: '#00f2ff',
        alpha: 1,
        life: 0,
        maxLife: 0.5,
        shape: 'circle',
        active: false,
      }),
      (p) => {
        p.active = false;
        p.alpha = 0;
      },
      maxParticles
    );
  }

  public emitHitBurst(x: number, y: number, color: string, count: number = 24): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 260;
      const p = this.pool.acquire();
      
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.size = 3 + Math.random() * 6;
      p.color = color;
      p.alpha = 1.0;
      p.maxLife = 0.35 + Math.random() * 0.35;
      p.life = p.maxLife;
      p.shape = Math.random() > 0.4 ? 'spark' : 'circle';
      p.active = true;

      this.particles.push(p);
    }
  }

  public emitShockwave(x: number, y: number, color: string): void {
    const p = this.pool.acquire();
    p.x = x;
    p.y = y;
    p.vx = 0;
    p.vy = 0;
    p.size = 10;
    p.color = color;
    p.alpha = 1.0;
    p.maxLife = 0.4;
    p.life = 0.4;
    p.shape = 'ring';
    p.active = true;
    this.particles.push(p);
  }

  public update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (!p.active) {
        this.particles.splice(i, 1);
        continue;
      }

      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        this.particles.splice(i, 1);
        this.pool.release(p);
        continue;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha = Math.max(0, p.life / p.maxLife);

      if (p.shape === 'ring') {
        p.size += 220 * dt;
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const p of this.particles) {
      if (!p.active || p.alpha <= 0) continue;

      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'spark') {
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      } else if (p.shape === 'ring') {
        ctx.lineWidth = Math.max(1, 4 * p.alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  public clear(): void {
    for (const p of this.particles) {
      p.active = false;
      this.pool.release(p);
    }
    this.particles = [];
  }
}
