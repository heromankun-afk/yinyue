import { WebAudioPlayer } from './WebAudioPlayer';
import { WaveformAnalyzer, WaveformData } from './WaveformAnalyzer';
import { HitFeedbackType } from '../beatmap/types';

export class AudioEngine {
  private player: WebAudioPlayer;
  private sfxCtx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;

  private isSynthMode: boolean = false;
  private synthBpm: number = 128;
  private synthInterval: number | null = null;
  private synthTime: number = 0;
  private lastPerfTime: number = 0;
  private isSynthPlaying: boolean = false;

  private musicEnabled: boolean = true;
  private sfxEnabled: boolean = true;
  private masterVolume: number = 0.8;

  constructor() {
    this.player = new WebAudioPlayer();
  }

  public async loadAudioFile(file: File): Promise<{ buffer: AudioBuffer; peaks: Float32Array; duration: number }> {
    this.stopSynth();
    this.isSynthMode = false;
    const buffer = await this.player.decodeAudioFile(file);
    const peaks = WaveformAnalyzer.extractPeaks(buffer, 1500);
    return {
      buffer,
      peaks,
      duration: buffer.duration,
    };
  }

  public enableSynthMode(bpm: number = 128): void {
    this.isSynthMode = true;
    this.synthBpm = bpm;
  }

  public play(startTimeSec?: number): void {
    if (this.isSynthMode || !this.player.getAudioBuffer()) {
      this.playSynth(startTimeSec);
    } else {
      this.player.play(startTimeSec);
    }
  }

  public pause(): number {
    if (this.isSynthMode || !this.player.getAudioBuffer()) {
      return this.pauseSynth();
    } else {
      return this.player.pause();
    }
  }

  public seek(timeSec: number): void {
    if (this.isSynthMode || !this.player.getAudioBuffer()) {
      this.synthTime = Math.max(0, timeSec);
    } else {
      this.player.seek(timeSec);
    }
  }

  public getCurrentTime(): number {
    if (this.isSynthMode || !this.player.getAudioBuffer()) {
      if (this.isSynthPlaying) {
        const now = performance.now() / 1000;
        const delta = now - this.lastPerfTime;
        this.synthTime += delta;
        this.lastPerfTime = now;
      }
      return this.synthTime;
    }
    return this.player.getCurrentTime();
  }

  public isPlaying(): boolean {
    if (this.isSynthMode || !this.player.getAudioBuffer()) {
      return this.isSynthPlaying;
    }
    return this.player.getIsPlaying();
  }

  public getDuration(): number {
    if (this.isSynthMode || !this.player.getAudioBuffer()) {
      return 600; // 10 minutes default for synthetic session
    }
    return this.player.getDuration();
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    this.player.setVolume(enabled ? this.masterVolume : 0);
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
  }

  public setVolume(volume: number): void {
    this.masterVolume = volume;
    if (this.musicEnabled) {
      this.player.setVolume(volume);
    }
  }

  // --- Sound Effects Synthesis Engine ---
  private initSfxContext(): AudioContext {
    if (!this.sfxCtx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.sfxCtx = new AudioCtxClass();
      this.sfxGain = this.sfxCtx.createGain();
      this.sfxGain.gain.setValueAtTime(0.7, this.sfxCtx.currentTime);
      this.sfxGain.connect(this.sfxCtx.destination);
    }
    if (this.sfxCtx.state === 'suspended') {
      this.sfxCtx.resume();
    }
    return this.sfxCtx;
  }

  public playHitSound(rating: HitFeedbackType = 'PERFECT'): void {
    if (!this.sfxEnabled || rating === 'NONE') return;
    try {
      const ctx = this.initSfxContext();
      const now = ctx.currentTime;

      if (rating === 'MISS') {
        // Low dull thud / swoosh
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

        osc.connect(gain);
        gain.connect(this.sfxGain || ctx.destination);
        osc.start(now);
        osc.stop(now + 0.16);
        return;
      }

      // Punch impact click + resonant punch tone
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const baseFreq = rating === 'PERFECT' ? 440 : rating === 'SUPERB' ? 360 : 280;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq * 2.2, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.08);

      const amp = rating === 'PERFECT' ? 0.7 : rating === 'SUPERB' ? 0.5 : 0.4;
      gain.gain.setValueAtTime(amp, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

      osc.connect(gain);
      gain.connect(this.sfxGain || ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);

      // Add high sparkle for PERFECT
      if (rating === 'PERFECT') {
        const sparkle = ctx.createOscillator();
        const sparkleGain = ctx.createGain();
        sparkle.type = 'sine';
        sparkle.frequency.setValueAtTime(880, now);
        sparkle.frequency.exponentialRampToValueAtTime(1760, now + 0.12);

        sparkleGain.gain.setValueAtTime(0.35, now);
        sparkleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        sparkle.connect(sparkleGain);
        sparkleGain.connect(this.sfxGain || ctx.destination);
        sparkle.start(now);
        sparkle.stop(now + 0.13);
      }
    } catch {
      // Audio autoplay policy guard
    }
  }

  // --- Procedural Synth Music Engine (Fallback) ---
  private playSynth(startTimeSec?: number): void {
    if (typeof startTimeSec === 'number') {
      this.synthTime = startTimeSec;
    }
    this.lastPerfTime = performance.now() / 1000;
    this.isSynthPlaying = true;
    this.startSynthMetronome();
  }

  private pauseSynth(): number {
    this.isSynthPlaying = false;
    this.stopSynth();
    return this.synthTime;
  }

  private startSynthMetronome(): void {
    this.stopSynth();
    const intervalMs = (60 / this.synthBpm) * 1000;

    this.synthInterval = window.setInterval(() => {
      if (!this.isSynthPlaying || !this.musicEnabled) return;
      this.playSynthKickBeat();
    }, intervalMs);
  }

  private playSynthKickBeat(): void {
    try {
      const ctx = this.initSfxContext();
      const now = ctx.currentTime;

      // 4-on-the-floor synth kick
      const kickOsc = ctx.createOscillator();
      const kickGain = ctx.createGain();

      kickOsc.type = 'sine';
      kickOsc.frequency.setValueAtTime(150, now);
      kickOsc.frequency.exponentialRampToValueAtTime(38, now + 0.09);

      kickGain.gain.setValueAtTime(0.4, now);
      kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      kickOsc.connect(kickGain);
      kickGain.connect(this.sfxGain || ctx.destination);
      kickOsc.start(now);
      kickOsc.stop(now + 0.13);
    } catch {
      // Audio context policy guard
    }
  }

  private stopSynth(): void {
    if (this.synthInterval !== null) {
      clearInterval(this.synthInterval);
      this.synthInterval = null;
    }
  }

  public dispose(): void {
    this.stopSynth();
    this.player.dispose();
    if (this.sfxCtx && this.sfxCtx.state !== 'closed') {
      this.sfxCtx.close();
    }
  }
}
