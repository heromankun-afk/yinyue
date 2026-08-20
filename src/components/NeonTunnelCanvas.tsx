/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect } from 'react';
import { ActionType, TimelineNote, ThemeConfig } from '../types';

interface HitParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface NeonTunnelCanvasProps {
  currentTime: number;
  notes: TimelineNote[];
  approachTime: number; // Seconds to travel from horizon (e.g. 2.0)
  theme: ThemeConfig;
  bpm: number;
  currentAction: ActionType | 'IDLE';
  cameraShake: boolean;
  viewMode: 'first-person' | 'third-person';
  onNoteTrigger?: (note: TimelineNote) => void;
}

export const NeonTunnelCanvas: React.FC<NeonTunnelCanvasProps> = ({
  currentTime,
  notes,
  approachTime,
  theme,
  bpm,
  currentAction,
  cameraShake,
  viewMode,
  onNoteTrigger,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<HitParticle[]>([]);
  const lastTriggeredNoteIds = useRef<Set<string>>(new Set());
  const shakeOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Clear triggered notes when rewinding
  useEffect(() => {
    // If currentTime is close to 0, reset triggered history
    if (currentTime < 0.5) {
      lastTriggeredNoteIds.current.clear();
    }
  }, [currentTime]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      // 16:9 Internal Logical Resolution
      const width = 1920;
      const height = 1080;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      // Camera Shake decay
      if (cameraShake) {
        shakeOffsetRef.current.x *= 0.85;
        shakeOffsetRef.current.y *= 0.85;
      } else {
        shakeOffsetRef.current = { x: 0, y: 0 };
      }

      // Dynamic Camera POV offset depending on action (Squat ducks down, Jump leaps up, Dodge moves side)
      let povOffsetX = 0;
      let povOffsetY = 0;

      if (currentAction === 'SQUAT') {
        povOffsetY = 70; // Camera moves lower
      } else if (currentAction === 'JUMP') {
        povOffsetY = -60; // Camera leaps up
      } else if (currentAction === 'MOVE_L') {
        povOffsetX = 120; // Player moves left => visual shift
      } else if (currentAction === 'MOVE_R') {
        povOffsetX = -120;
      }

      const cx = width / 2 + shakeOffsetRef.current.x + povOffsetX;
      const cy = height / 2 + 30 + shakeOffsetRef.current.y + povOffsetY;

      // 1. Clear background
      ctx.fillStyle = theme.bgDark;
      ctx.fillRect(0, 0, width, height);

      // 2. Horizon Glow & Radiating Perspective Gradient Vector Rays (Immersive UI signature)
      const horizonY = cy - 20;

      // Radial background glow
      const sunGradient = ctx.createRadialGradient(cx, horizonY, 10, cx, horizonY, 480);
      sunGradient.addColorStop(0, '#7000ff33');
      sunGradient.addColorStop(0.3, '#00f2ff18');
      sunGradient.addColorStop(0.8, '#02020500');
      sunGradient.addColorStop(1, 'transparent');
      ctx.fillStyle = sunGradient;
      ctx.fillRect(0, 0, width, height);

      // Radiating Neon Perspective Rays to screen edges
      ctx.save();
      ctx.lineWidth = 1.5;
      const rayAngles = [
        { x: -200, y: -200 },
        { x: width / 2, y: -400 },
        { x: width + 200, y: -200 },
        { x: width + 400, y: horizonY },
        { x: width + 200, y: height + 200 },
        { x: width / 2, y: height + 400 },
        { x: -200, y: height + 200 },
        { x: -400, y: horizonY },
      ];

      rayAngles.forEach((ray) => {
        const rayGrad = ctx.createLinearGradient(cx, horizonY, ray.x, ray.y);
        rayGrad.addColorStop(0, 'rgba(0, 242, 255, 0.4)');
        rayGrad.addColorStop(0.6, 'rgba(112, 0, 255, 0.15)');
        rayGrad.addColorStop(1, 'rgba(112, 0, 255, 0)');
        ctx.strokeStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(cx, horizonY);
        ctx.lineTo(ray.x, ray.y);
        ctx.stroke();
      });
      ctx.restore();

      // Pulsing Horizon Core
      const beatProgress = ((currentTime * (bpm / 60)) % 1);
      const sunRadius = 54 + Math.sin(beatProgress * Math.PI * 2) * 5;
      ctx.beginPath();
      ctx.arc(cx, horizonY, sunRadius, Math.PI, 0, false);
      ctx.fillStyle = '#7000ff';
      ctx.shadowColor = '#00f2ff';
      ctx.shadowBlur = 35;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Sun horizon grid horizontal scanlines
      ctx.strokeStyle = '#020205';
      ctx.lineWidth = 3;
      for (let s = horizonY - sunRadius + 8; s < horizonY; s += 8) {
        ctx.beginPath();
        ctx.moveTo(cx - sunRadius, s);
        ctx.lineTo(cx + sunRadius, s);
        ctx.stroke();
      }

      // 3. Perspective Neon Grid Floor
      const gridOffset = (currentTime * 2.5) % 1;
      const floorY = horizonY;

      // Perspective Grid Lines (Depth)
      ctx.save();
      ctx.strokeStyle = theme.gridColor;
      ctx.lineWidth = 1.8;
      ctx.shadowColor = '#00f2ff';
      ctx.shadowBlur = 4;

      const numFloorLanes = 22;
      for (let i = -numFloorLanes / 2; i <= numFloorLanes / 2; i++) {
        const xBottom = cx + i * (width / 14);
        ctx.beginPath();
        ctx.moveTo(cx + i * 2, floorY);
        ctx.lineTo(xBottom, height + 50);
        ctx.stroke();
      }

      // Perspective Cross Lines (Moving forward towards camera)
      const numCrossLines = 16;
      for (let j = 0; j < numCrossLines; j++) {
        const depth = (j + gridOffset) / numCrossLines;
        const z = Math.pow(depth, 2.4);
        const y = floorY + z * (height - floorY + 60);
        const currentW = z * width * 1.6;

        ctx.beginPath();
        ctx.moveTo(cx - currentW / 2, y);
        ctx.lineTo(cx + currentW / 2, y);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Moving Geometric Depth Frames (#301060 & #00f2ff accents)
      const numRings = 7;
      const ringOffset = (currentTime * 1.8) % 1;

      for (let r = 0; r < numRings; r++) {
        const ringProgress = (r + ringOffset) / numRings;
        const scale = Math.pow(ringProgress, 2.2);
        if (scale < 0.04) continue;

        const rw = 1200 * scale;
        const rh = 800 * scale;
        const rx = cx - rw / 2;
        const ry = cy - rh / 2 - 10 * scale;

        ctx.save();
        ctx.strokeStyle = '#301060';
        ctx.lineWidth = Math.max(1.5, 3 * scale);
        ctx.globalAlpha = Math.min(0.8, scale * 1.1);
        ctx.shadowColor = '#7000ff';
        ctx.shadowBlur = 8 * scale;

        // Clean Geometric Wireframe Rect
        ctx.strokeRect(rx, ry, rw, rh);

        // Neon Accent Corner Brackets
        if (scale > 0.25) {
          ctx.strokeStyle = '#00f2ff';
          ctx.lineWidth = Math.max(2, 4 * scale);
          const cornerLen = 30 * scale;
          // Top-Left
          ctx.beginPath();
          ctx.moveTo(rx, ry + cornerLen);
          ctx.lineTo(rx, ry);
          ctx.lineTo(rx + cornerLen, ry);
          ctx.stroke();

          // Top-Right
          ctx.strokeStyle = '#ff00ff';
          ctx.beginPath();
          ctx.moveTo(rx + rw - cornerLen, ry);
          ctx.lineTo(rx + rw, ry);
          ctx.lineTo(rx + rw, ry + cornerLen);
          ctx.stroke();
        }

        ctx.restore();
      }

      // 5. Strike Zone / Player Target Area (at distance z = 1.0)
      const strikeY = height * 0.74;
      const leftPadX = cx - 260;
      const rightPadX = cx + 260;

      // Strike Zone Floor Platform Grid
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.shadowColor = theme.primary;
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.ellipse(cx, strikeY + 80, 480, 50, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Left Punch Target Pad (Cyan)
      ctx.strokeStyle = '#00f0ff';
      ctx.fillStyle = currentAction === 'PUNCH_L' ? 'rgba(0, 240, 255, 0.4)' : 'rgba(0, 240, 255, 0.08)';
      ctx.lineWidth = currentAction === 'PUNCH_L' ? 6 : 3;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = currentAction === 'PUNCH_L' ? 30 : 12;
      ctx.beginPath();
      ctx.arc(leftPadX, strikeY - 40, 55, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Left Crosshair Icon
      ctx.fillStyle = '#00f0ff';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('L', leftPadX, strikeY - 40);

      // Right Punch Target Pad (Pink)
      ctx.strokeStyle = '#ff007f';
      ctx.fillStyle = currentAction === 'PUNCH_R' ? 'rgba(255, 0, 127, 0.4)' : 'rgba(255, 0, 127, 0.08)';
      ctx.lineWidth = currentAction === 'PUNCH_R' ? 6 : 3;
      ctx.shadowColor = '#ff007f';
      ctx.shadowBlur = currentAction === 'PUNCH_R' ? 30 : 12;
      ctx.beginPath();
      ctx.arc(rightPadX, strikeY - 40, 55, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Right Crosshair Icon
      ctx.fillStyle = '#ff007f';
      ctx.fillText('R', rightPadX, strikeY - 40);

      // Squat Ceiling Laser Sensor Line (Yellow)
      ctx.strokeStyle = currentAction === 'SQUAT' ? '#ffe600' : 'rgba(234, 179, 8, 0.3)';
      ctx.lineWidth = currentAction === 'SQUAT' ? 5 : 2;
      ctx.shadowColor = '#eab308';
      ctx.shadowBlur = currentAction === 'SQUAT' ? 20 : 5;
      ctx.beginPath();
      ctx.moveTo(cx - 380, strikeY - 140);
      ctx.lineTo(cx + 380, strikeY - 140);
      ctx.stroke();

      // Jump Floor Sensor Line (Green)
      ctx.strokeStyle = currentAction === 'JUMP' ? '#22c55e' : 'rgba(34, 197, 94, 0.3)';
      ctx.lineWidth = currentAction === 'JUMP' ? 5 : 2;
      ctx.shadowColor = '#22c55e';
      ctx.shadowBlur = currentAction === 'JUMP' ? 20 : 5;
      ctx.beginPath();
      ctx.moveTo(cx - 380, strikeY + 40);
      ctx.lineTo(cx + 380, strikeY + 40);
      ctx.stroke();
      ctx.restore();

      // 6. Draw Traveling Beat Objects & Obstacles (Sorted by progress/depth)
      const visibleNotes = notes
        .map((note) => {
          const timeDiff = note.time - currentTime;
          // Progress: 0 at horizon, 1.0 at player hit line, >1 passed player
          const progress = 1 - timeDiff / approachTime;
          return { note, progress, timeDiff };
        })
        .filter((item) => item.progress >= -0.05 && item.progress <= 1.15)
        .sort((a, b) => a.progress - b.progress);

      visibleNotes.forEach(({ note, progress }) => {
        // Trigger impact check when note hits strike line in autoplay
        if (progress >= 0.96 && progress <= 1.06 && !lastTriggeredNoteIds.current.has(note.id)) {
          lastTriggeredNoteIds.current.add(note.id);
          if (onNoteTrigger) {
            onNoteTrigger(note);
          }

          // Spawn Hit Particles & screen shake
          const hitColor = 
            note.action === 'PUNCH_L' ? '#00f0ff' :
            note.action === 'PUNCH_R' ? '#ff007f' :
            note.action === 'SQUAT' ? '#ffe600' :
            note.action === 'JUMP' ? '#22c55e' : '#3b82f6';

          const hitX = note.action === 'PUNCH_L' ? leftPadX : note.action === 'PUNCH_R' ? rightPadX : cx;
          const hitY = note.action === 'SQUAT' ? strikeY - 120 : note.action === 'JUMP' ? strikeY + 30 : strikeY - 40;

          // Camera shake impulse
          shakeOffsetRef.current = {
            x: (Math.random() - 0.5) * 22,
            y: (Math.random() - 0.5) * 16,
          };

          for (let p = 0; p < 24; p++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 4 + Math.random() * 12;
            particlesRef.current.push({
              x: hitX,
              y: hitY,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              life: 1.0,
              maxLife: 1.0,
              color: hitColor,
              size: 4 + Math.random() * 6,
            });
          }
        }

        // Perspective scale growth curve
        const scale = Math.max(0.02, Math.pow(Math.max(0, progress), 2.2));
        const alpha = Math.min(1, Math.max(0.2, progress * 1.5));

        // Lateral lane positions: -1 (left), 0 (center), 1 (right)
        const laneOffset = (note.lane ?? (note.action === 'PUNCH_L' || note.action === 'MOVE_L' ? -1 : note.action === 'PUNCH_R' || note.action === 'MOVE_R' ? 1 : 0));
        const objX = cx + laneOffset * 280 * scale;
        const objY = cy + 40 * scale;

        ctx.save();
        ctx.globalAlpha = alpha;

        // Render based on Action Type:
        if (note.action === 'PUNCH_L') {
          // --- LEFT PUNCH ORB / GLOVE TARGET ---
          const r = Math.max(8, 65 * scale);
          const px = cx - 260 * scale;
          const py = cy - 20 * scale;

          // Incoming Target Ring
          ctx.strokeStyle = '#00f0ff';
          ctx.lineWidth = Math.max(2, 6 * scale);
          ctx.shadowColor = '#00f0ff';
          ctx.shadowBlur = 20 * scale;
          ctx.beginPath();
          ctx.arc(px, py, r * 1.25, 0, Math.PI * 2);
          ctx.stroke();

          // Main Orb Core
          const orbGrad = ctx.createRadialGradient(px - r * 0.3, py - r * 0.3, r * 0.1, px, py, r);
          orbGrad.addColorStop(0, '#ffffff');
          orbGrad.addColorStop(0.4, '#00f0ff');
          orbGrad.addColorStop(1, '#005577');
          ctx.fillStyle = orbGrad;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();

          // Punch Fist Icon / Direction Arrow
          ctx.fillStyle = '#ffffff';
          ctx.font = `black ${Math.max(10, 36 * scale)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🥊', px, py);

          // Left Jab Text Tag
          if (scale > 0.4) {
            ctx.font = `bold ${Math.max(10, 16 * scale)}px sans-serif`;
            ctx.fillStyle = '#00f0ff';
            ctx.fillText('LEFT JAB', px, py - r - 12 * scale);
          }

        } else if (note.action === 'PUNCH_R') {
          // --- RIGHT PUNCH ORB / GLOVE TARGET ---
          const r = Math.max(8, 65 * scale);
          const px = cx + 260 * scale;
          const py = cy - 20 * scale;

          // Incoming Target Ring
          ctx.strokeStyle = '#ff007f';
          ctx.lineWidth = Math.max(2, 6 * scale);
          ctx.shadowColor = '#ff007f';
          ctx.shadowBlur = 20 * scale;
          ctx.beginPath();
          ctx.arc(px, py, r * 1.25, 0, Math.PI * 2);
          ctx.stroke();

          // Main Orb Core
          const orbGrad = ctx.createRadialGradient(px - r * 0.3, py - r * 0.3, r * 0.1, px, py, r);
          orbGrad.addColorStop(0, '#ffffff');
          orbGrad.addColorStop(0.4, '#ff007f');
          orbGrad.addColorStop(1, '#770033');
          ctx.fillStyle = orbGrad;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();

          // Punch Fist Icon
          ctx.fillStyle = '#ffffff';
          ctx.font = `black ${Math.max(10, 36 * scale)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🥊', px, py);

          // Right Cross Text Tag
          if (scale > 0.4) {
            ctx.font = `bold ${Math.max(10, 16 * scale)}px sans-serif`;
            ctx.fillStyle = '#ff007f';
            ctx.fillText('RIGHT CROSS', px, py - r - 12 * scale);
          }

        } else if (note.action === 'MOVE_L') {
          // --- MOVE LEFT (DODGE RIGHT-SIDE WALL HAZARD) ---
          // Blockade occupies center & right lane, forcing move left
          const bw = 500 * scale;
          const bh = 550 * scale;
          const bx = cx + 80 * scale;
          const by = cy - 180 * scale;

          ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
          ctx.strokeStyle = '#3b82f6';
          ctx.lineWidth = Math.max(2, 8 * scale);
          ctx.shadowColor = '#3b82f6';
          ctx.shadowBlur = 25 * scale;

          ctx.beginPath();
          ctx.roundRect(bx, by, bw, bh, 16 * scale);
          ctx.fill();
          ctx.stroke();

          // Warning Stripes
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
          ctx.lineWidth = Math.max(1, 4 * scale);
          for (let s = 0; s < bw + bh; s += 40 * scale) {
            ctx.beginPath();
            ctx.moveTo(bx + s, by);
            ctx.lineTo(bx + s - bh, by + bh);
            ctx.stroke();
          }

          // Dodge Guidance Chevrons pointing left
          ctx.fillStyle = '#3b82f6';
          ctx.font = `black ${Math.max(12, 32 * scale)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('◀ ◀ DODGE LEFT', bx + bw / 2, by + bh / 2);

        } else if (note.action === 'MOVE_R') {
          // --- MOVE RIGHT (DODGE LEFT-SIDE WALL HAZARD) ---
          // Blockade occupies left & center lane, forcing move right
          const bw = 500 * scale;
          const bh = 550 * scale;
          const bx = cx - 80 * scale - bw;
          const by = cy - 180 * scale;

          ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
          ctx.strokeStyle = '#ec4899';
          ctx.lineWidth = Math.max(2, 8 * scale);
          ctx.shadowColor = '#ec4899';
          ctx.shadowBlur = 25 * scale;

          ctx.beginPath();
          ctx.roundRect(bx, by, bw, bh, 16 * scale);
          ctx.fill();
          ctx.stroke();

          // Warning Stripes
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
          ctx.lineWidth = Math.max(1, 4 * scale);
          for (let s = 0; s < bw + bh; s += 40 * scale) {
            ctx.beginPath();
            ctx.moveTo(bx + s, by);
            ctx.lineTo(bx + s - bh, by + bh);
            ctx.stroke();
          }

          // Dodge Guidance Chevrons pointing right
          ctx.fillStyle = '#ec4899';
          ctx.font = `black ${Math.max(12, 32 * scale)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('DODGE RIGHT ▶ ▶', bx + bw / 2, by + bh / 2);

        } else if (note.action === 'SQUAT') {
          // --- SQUAT / DUCK OVERHEAD HIGH LASER BEAM ---
          const barW = 1200 * scale;
          const barH = 70 * scale;
          const barX = cx - barW / 2;
          const barY = cy - 140 * scale;

          // Glowing Red/Yellow Overhead Laser Bar
          const beamGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
          beamGrad.addColorStop(0, '#ef4444');
          beamGrad.addColorStop(0.5, '#ffe600');
          beamGrad.addColorStop(1, '#ef4444');

          ctx.fillStyle = beamGrad;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(1, 4 * scale);
          ctx.shadowColor = '#ffe600';
          ctx.shadowBlur = 30 * scale;

          ctx.beginPath();
          ctx.roundRect(barX, barY, barW, barH, 8 * scale);
          ctx.fill();
          ctx.stroke();

          // Squat Chevrons & Text
          ctx.fillStyle = '#000000';
          ctx.font = `black ${Math.max(12, 28 * scale)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('▼ ▼ ▼ SQUAT DOWN ▼ ▼ ▼', cx, barY + barH / 2);

        } else if (note.action === 'JUMP') {
          // --- JUMP FLOOR HAZARD / ELECTRIC GROUND HURDLE ---
          const waveW = 1000 * scale;
          const waveH = 50 * scale;
          const waveX = cx - waveW / 2;
          const waveY = cy + 120 * scale;

          // Electric Green Ground Hurdle
          const waveGrad = ctx.createLinearGradient(waveX, waveY, waveX + waveW, waveY);
          waveGrad.addColorStop(0, '#10b981');
          waveGrad.addColorStop(0.5, '#22c55e');
          waveGrad.addColorStop(1, '#10b981');

          ctx.fillStyle = waveGrad;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(1, 4 * scale);
          ctx.shadowColor = '#22c55e';
          ctx.shadowBlur = 30 * scale;

          ctx.beginPath();
          ctx.roundRect(waveX, waveY, waveW, waveH, 10 * scale);
          ctx.fill();
          ctx.stroke();

          // Jump Chevrons & Text
          ctx.fillStyle = '#000000';
          ctx.font = `black ${Math.max(12, 28 * scale)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('▲ ▲ ▲ JUMP UP ▲ ▲ ▲', cx, waveY + waveH / 2);
        }

        ctx.restore();
      });

      // 7. Update and Draw Particle Explosions (Hit VFX)
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.035;

        if (p.life <= 0) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (p.life / p.maxLife), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 8. First-Person Boxing Gloves POV Overlay (when in first-person mode)
      if (viewMode === 'first-person') {
        const isPunchL = currentAction === 'PUNCH_L';
        const isPunchR = currentAction === 'PUNCH_R';

        // Left Glove Position
        const lGloveX = isPunchL ? leftPadX : cx - 220;
        const lGloveY = isPunchL ? strikeY - 50 : height - 120;
        const lScale = isPunchL ? 1.3 : 1.0;

        // Right Glove Position
        const rGloveX = isPunchR ? rightPadX : cx + 220;
        const rGloveY = isPunchR ? strikeY - 50 : height - 120;
        const rScale = isPunchR ? 1.3 : 1.0;

        ctx.save();
        // Left Glove Drawing
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = isPunchL ? 35 : 15;
        ctx.fillStyle = '#00f0ff';
        ctx.beginPath();
        ctx.ellipse(lGloveX, lGloveY, 45 * lScale, 55 * lScale, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Right Glove Drawing
        ctx.shadowColor = '#ff007f';
        ctx.shadowBlur = isPunchR ? 35 : 15;
        ctx.fillStyle = '#ff007f';
        ctx.beginPath();
        ctx.ellipse(rGloveX, rGloveY, 45 * rScale, 55 * rScale, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [currentTime, notes, approachTime, theme, bpm, currentAction, cameraShake, viewMode, onNoteTrigger]);

  return (
    <canvas 
      ref={canvasRef} 
      id="neon-tunnel-game-canvas" 
      className="w-full h-full object-contain block bg-black"
    />
  );
};
