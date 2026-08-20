/**
 * WebAudioPlayer
 * Handles low-latency audio decoding, playback, and precise monotonic clock timing
 * using the HTML5 Web Audio API.
 */

export class WebAudioPlayer {
  private ctx: AudioContext | null = null;
  private audioBuffer: AudioBuffer | null = null;
  private sourceNode: AudioBufferSourceNode | null = null;
  private gainNode: GainNode | null = null;

  private isPlaying: boolean = false;
  private startTime: number = 0; // audioContext.currentTime when started
  private pauseOffset: number = 0; // Position in audio seconds when paused or seeked
  private playbackRate: number = 1.0;
  private volume: number = 0.8;

  constructor() {
    // Lazy AudioContext initialization on first user interaction
  }

  public initContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtxClass();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.setValueAtTime(this.volume, this.ctx.currentTime);
      this.gainNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public async decodeAudioFile(file: File): Promise<AudioBuffer> {
    const ctx = this.initContext();
    const arrayBuffer = await file.arrayBuffer();
    const decoded = await ctx.decodeAudioData(arrayBuffer);
    this.audioBuffer = decoded;
    this.pauseOffset = 0;
    return decoded;
  }

  public async loadAudioFromUrl(url: string): Promise<AudioBuffer> {
    const ctx = this.initContext();
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    const decoded = await ctx.decodeAudioData(arrayBuffer);
    this.audioBuffer = decoded;
    this.pauseOffset = 0;
    return decoded;
  }

  public setAudioBuffer(buffer: AudioBuffer): void {
    this.audioBuffer = buffer;
    this.pauseOffset = 0;
  }

  public getAudioBuffer(): AudioBuffer | null {
    return this.audioBuffer;
  }

  public getDuration(): number {
    return this.audioBuffer ? this.audioBuffer.duration : 0;
  }

  public play(offsetSec?: number): void {
    if (!this.audioBuffer) return;
    const ctx = this.initContext();

    if (this.isPlaying) {
      this.stopSource();
    }

    if (typeof offsetSec === 'number') {
      this.pauseOffset = Math.max(0, Math.min(offsetSec, this.audioBuffer.duration));
    }

    this.sourceNode = ctx.createBufferSource();
    this.sourceNode.buffer = this.audioBuffer;
    this.sourceNode.playbackRate.setValueAtTime(this.playbackRate, ctx.currentTime);

    if (this.gainNode) {
      this.sourceNode.connect(this.gainNode);
    } else {
      this.sourceNode.connect(ctx.destination);
    }

    this.startTime = ctx.currentTime;
    this.sourceNode.start(0, this.pauseOffset);
    this.isPlaying = true;

    this.sourceNode.onended = () => {
      if (this.isPlaying && this.getCurrentTime() >= (this.audioBuffer?.duration || 0) - 0.05) {
        this.isPlaying = false;
        this.pauseOffset = this.audioBuffer?.duration || 0;
      }
    };
  }

  public pause(): number {
    if (!this.isPlaying) return this.pauseOffset;
    const current = this.getCurrentTime();
    this.stopSource();
    this.pauseOffset = current;
    this.isPlaying = false;
    return current;
  }

  public seek(timeSec: number): void {
    const maxDur = this.audioBuffer?.duration || 9999;
    const target = Math.max(0, Math.min(timeSec, maxDur));
    const wasPlaying = this.isPlaying;

    if (this.isPlaying) {
      this.stopSource();
    }
    this.pauseOffset = target;

    if (wasPlaying) {
      this.play(target);
    }
  }

  public getCurrentTime(): number {
    if (!this.isPlaying || !this.ctx) {
      return this.pauseOffset;
    }
    const elapsed = (this.ctx.currentTime - this.startTime) * this.playbackRate;
    const current = this.pauseOffset + elapsed;
    const maxDur = this.audioBuffer ? this.audioBuffer.duration : 9999;
    return Math.min(current, maxDur);
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  public setPlaybackRate(rate: number): void {
    this.playbackRate = Math.max(0.25, Math.min(2.0, rate));
    if (this.sourceNode && this.ctx && this.isPlaying) {
      this.sourceNode.playbackRate.setValueAtTime(this.playbackRate, this.ctx.currentTime);
    }
  }

  private stopSource(): void {
    if (this.sourceNode) {
      try {
        this.sourceNode.stop();
        this.sourceNode.disconnect();
      } catch {
        // Source might already be stopped
      }
      this.sourceNode = null;
    }
  }

  public dispose(): void {
    this.stopSource();
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.close();
    }
    this.ctx = null;
    this.audioBuffer = null;
  }
}
