import React, { useRef, useEffect, useCallback } from 'react';
import { BeatGrid, GridLine } from '../rhythm/BeatGrid';

interface WaveformViewProps {
  peaks: Float32Array | null;
  duration: number;
  currentTime: number;
  zoom: number; // Pixels per second (e.g. 50px/s to 300px/s)
  beatGrid: BeatGrid;
  onSeek: (timeSec: number) => void;
  scrollLeft: number;
  visibleWidth: number;
}

export const WaveformView: React.FC<WaveformViewProps> = ({
  peaks,
  duration,
  currentTime,
  zoom,
  beatGrid,
  onSeek,
  scrollLeft,
  visibleWidth,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const totalWidth = Math.max(visibleWidth, duration * zoom);
  const height = 64;

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const timeSec = Math.max(0, Math.min(duration, clickX / zoom));
    onSeek(timeSec);
  };

  const drawWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, totalWidth, height);

    // 1. Waveform Background
    ctx.fillStyle = '#06030c';
    ctx.fillRect(0, 0, totalWidth, height);

    // 2. Center Baseline
    const midY = height / 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(totalWidth, midY);
    ctx.stroke();

    // 3. Audio Waveform Peak Bars
    if (peaks && peaks.length > 0) {
      ctx.fillStyle = '#00f2ff88';
      const numBins = peaks.length;
      const binWidthSec = duration / numBins;

      for (let i = 0; i < numBins; i++) {
        const binTime = i * binWidthSec;
        const x = binTime * zoom;
        if (x < scrollLeft - 50 || x > scrollLeft + visibleWidth + 50) continue;

        const amp = peaks[i];
        const barH = Math.max(2, amp * (height * 0.85));
        const barW = Math.max(1.5, binWidthSec * zoom * 0.85);

        ctx.fillRect(x, midY - barH / 2, barW, barH);
      }
    }

    // 4. Beat Grid Vertical Lines Overlay
    const visibleStartTime = Math.max(0, (scrollLeft - 100) / zoom);
    const visibleEndTime = (scrollLeft + visibleWidth + 100) / zoom;
    const gridLines: GridLine[] = beatGrid.getGridLines(visibleStartTime, visibleEndTime);

    gridLines.forEach((line) => {
      const lineX = line.time * zoom;

      if (line.isMeasureStart) {
        // Measure start line (strong neon yellow)
        ctx.strokeStyle = '#ffee00aa';
        ctx.lineWidth = 2;
      } else if (line.isFullBeat) {
        // Full beat line (cyan)
        ctx.strokeStyle = 'rgba(0, 242, 255, 0.4)';
        ctx.lineWidth = 1.2;
      } else {
        // Subdivisions (1/8, 1/16)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 0.8;
      }

      ctx.beginPath();
      ctx.moveTo(lineX, 0);
      ctx.lineTo(lineX, height);
      ctx.stroke();
    });

    // 5. Playhead Indicator
    const cursorX = currentTime * zoom;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#00f2ff';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(cursorX, 0);
    ctx.lineTo(cursorX, height);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }, [peaks, duration, currentTime, zoom, beatGrid, totalWidth, height, scrollLeft, visibleWidth]);

  useEffect(() => {
    drawWaveform();
  }, [drawWaveform]);

  return (
    <div className="relative w-full h-[64px] overflow-hidden select-none border-b border-white/10">
      <canvas
        ref={canvasRef}
        width={totalWidth}
        height={height}
        onClick={handleCanvasClick}
        className="cursor-pointer h-full"
      />
    </div>
  );
};
