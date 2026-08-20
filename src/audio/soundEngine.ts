/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ActionType, HitRating } from '../types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicGainNode: GainNode | null = null;
  private sfxGainNode: GainNode | null = null;
  private isMusicPlaying = false;
  private currentBpm = 128;
  private musicIntervalId: number | null = null;
  private customAudioElement: HTMLAudioElement | null = null;
  private isCustomAudioLoaded = false;
  private lastStep = 0;

  constructor() {
    // Lazy initialized on first user interaction
  }

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      
      this.musicGainNode = this.ctx.createGain();
      this.musicGainNode.gain.value = 0.35;
      this.musicGainNode.connect(this.ctx.destination);

      this.sfxGainNode = this.ctx.createGain();
      this.sfxGainNode.gain.value = 0.7;
      this.sfxGainNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolumes(musicVol: number, sfxVol: number) {
    this.initContext();
    if (this.musicGainNode) {
      this.musicGainNode.gain.value = Math.max(0, Math.min(1, musicVol));
    }
    if (this.sfxGainNode) {
      this.sfxGainNode.gain.value = Math.max(0, Math.min(1, sfxVol));
    }
  }

  // Play Sound Effects for Fitness Actions
  public playActionHit(action: ActionType, rating: HitRating = 'PERFECT') {
    this.initContext();
    if (!this.ctx || !this.sfxGainNode) return;
    const now = this.ctx.currentTime;

    const ratingPitchMultiplier = rating === 'SUPERB' ? 1.2 : rating === 'PERFECT' ? 1.0 : rating === 'GOOD' ? 0.9 : 0.6;

    switch (action) {
      case 'PUNCH_L': {
        // Deep punch impact with metallic transient and sub-bass thump
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(140 * ratingPitchMultiplier, now);
        osc.frequency.exponentialRampToValueAtTime(35, now + 0.18);
        gain.gain.setValueAtTime(0.9, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(this.sfxGainNode);
        osc.start(now);
        osc.stop(now + 0.22);

        // Click / punch snap transient
        const snap = this.ctx.createOscillator();
        const snapGain = this.ctx.createGain();
        snap.type = 'sawtooth';
        snap.frequency.setValueAtTime(480 * ratingPitchMultiplier, now);
        snap.frequency.exponentialRampToValueAtTime(80, now + 0.05);
        snapGain.gain.setValueAtTime(0.5, now);
        snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        snap.connect(snapGain);
        snapGain.connect(this.sfxGainNode);
        snap.start(now);
        snap.stop(now + 0.06);
        break;
      }

      case 'PUNCH_R': {
        // Higher punch crack impact
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(165 * ratingPitchMultiplier, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.18);
        gain.gain.setValueAtTime(0.9, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(this.sfxGainNode);
        osc.start(now);
        osc.stop(now + 0.22);

        // Bright laser crack
        const snap = this.ctx.createOscillator();
        const snapGain = this.ctx.createGain();
        snap.type = 'sawtooth';
        snap.frequency.setValueAtTime(580 * ratingPitchMultiplier, now);
        snap.frequency.exponentialRampToValueAtTime(110, now + 0.05);
        snapGain.gain.setValueAtTime(0.5, now);
        snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        snap.connect(snapGain);
        snapGain.connect(this.sfxGainNode);
        snap.start(now);
        snap.stop(now + 0.06);
        break;
      }

      case 'MOVE_L':
      case 'MOVE_R': {
        // Cyber laser dodge whoosh
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(action === 'MOVE_L' ? 320 : 380, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.15);
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(600, now);
        filter.frequency.exponentialRampToValueAtTime(1800, now + 0.18);
        filter.Q.value = 4;
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGainNode);
        osc.start(now);
        osc.stop(now + 0.22);
        break;
      }

      case 'SQUAT': {
        // Deep power whoosh duck
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.25);
        gain.gain.setValueAtTime(0.7, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(gain);
        gain.connect(this.sfxGainNode);
        osc.start(now);
        osc.stop(now + 0.28);
        break;
      }

      case 'JUMP': {
        // Upward energetic leap sound
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.2);
        gain.gain.setValueAtTime(0.65, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(this.sfxGainNode);
        osc.start(now);
        osc.stop(now + 0.25);
        break;
      }
    }

    // Rating harmonic chime
    if (rating === 'SUPERB' || rating === 'PERFECT') {
      const chime = this.ctx.createOscillator();
      const chimeGain = this.ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(rating === 'SUPERB' ? 1046.5 : 880, now); // C6 or A5
      chimeGain.gain.setValueAtTime(0.2, now);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      chime.connect(chimeGain);
      chimeGain.connect(this.sfxGainNode);
      chime.start(now);
      chime.stop(now + 0.2);
    }
  }

  // Miss sound effect
  public playMiss() {
    this.initContext();
    if (!this.ctx || !this.sfxGainNode) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.25);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(this.sfxGainNode);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  // Procedural Synthwave Music Generator synced to BPM
  public startProceduralMusic(bpm: number = 128) {
    this.initContext();
    if (!this.ctx || !this.musicGainNode) return;
    this.currentBpm = bpm;
    this.isMusicPlaying = true;
    this.lastStep = 0;

    const secondsPerBeat = 60 / bpm;
    const sixteenth = secondsPerBeat / 4;

    const scheduleStep = () => {
      if (!this.isMusicPlaying || !this.ctx || !this.musicGainNode) return;
      const now = this.ctx.currentTime;
      const step = this.lastStep % 16;
      this.lastStep++;

      // 1. Kick on 0, 4, 8, 12 (4-on-the-floor)
      if (step % 4 === 0) {
        const kickOsc = this.ctx.createOscillator();
        const kickGain = this.ctx.createGain();
        kickOsc.frequency.setValueAtTime(130, now);
        kickOsc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
        kickGain.gain.setValueAtTime(0.8, now);
        kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        kickOsc.connect(kickGain);
        kickGain.connect(this.musicGainNode);
        kickOsc.start(now);
        kickOsc.stop(now + 0.15);
      }

      // 2. Snare / Clap on 4 and 12
      if (step === 4 || step === 12) {
        const noiseOsc = this.ctx.createOscillator();
        const noiseGain = this.ctx.createGain();
        noiseOsc.type = 'sawtooth';
        noiseOsc.frequency.setValueAtTime(200, now);
        noiseOsc.frequency.exponentialRampToValueAtTime(80, now + 0.1);
        noiseGain.gain.setValueAtTime(0.35, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        noiseOsc.connect(noiseGain);
        noiseGain.connect(this.musicGainNode);
        noiseOsc.start(now);
        noiseOsc.stop(now + 0.12);
      }

      // 3. Hi-Hats on offbeats (2, 6, 10, 14) and 16ths
      if (step % 2 === 0) {
        const hat = this.ctx.createOscillator();
        const hatGain = this.ctx.createGain();
        hat.type = 'square';
        hat.frequency.setValueAtTime(step % 4 === 2 ? 6500 : 5000, now);
        hatGain.gain.setValueAtTime(step % 4 === 2 ? 0.2 : 0.08, now);
        hatGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        hat.connect(hatGain);
        hatGain.connect(this.musicGainNode);
        hat.start(now);
        hat.stop(now + 0.04);
      }

      // 4. Synthwave Bassline Arpeggio (F, G, Ab, Eb scale)
      const bassNotes = [110, 110, 130.81, 110, 98, 98, 123.47, 98, 87.31, 87.31, 110, 87.31, 130.81, 123.47, 110, 98];
      const bassFreq = bassNotes[step];
      const bassOsc = this.ctx.createOscillator();
      const bassFilter = this.ctx.createBiquadFilter();
      const bassGain = this.ctx.createGain();
      bassOsc.type = 'sawtooth';
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(650, now);
      bassFilter.frequency.exponentialRampToValueAtTime(200, now + sixteenth * 0.9);
      bassGain.gain.setValueAtTime(0.4, now);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + sixteenth * 0.95);
      bassOsc.connect(bassFilter);
      bassFilter.connect(bassGain);
      bassGain.connect(this.musicGainNode);
      bassOsc.start(now);
      bassOsc.stop(now + sixteenth * 0.95);

      // 5. High Lead Arpeggio Melody on alternate 16ths
      if (step % 2 === 1) {
        const leadScale = [440, 523.25, 587.33, 659.25, 783.99, 880, 659.25, 523.25];
        const leadFreq = leadScale[(Math.floor(this.lastStep / 2)) % leadScale.length];
        const leadOsc = this.ctx.createOscillator();
        const leadGain = this.ctx.createGain();
        leadOsc.type = 'square';
        leadOsc.frequency.setValueAtTime(leadFreq, now);
        leadGain.gain.setValueAtTime(0.12, now);
        leadGain.gain.exponentialRampToValueAtTime(0.001, now + sixteenth * 0.8);
        leadOsc.connect(leadGain);
        leadGain.connect(this.musicGainNode);
        leadOsc.start(now);
        leadOsc.stop(now + sixteenth * 0.8);
      }
    };

    if (this.musicIntervalId) {
      window.clearInterval(this.musicIntervalId);
    }
    this.musicIntervalId = window.setInterval(scheduleStep, sixteenth * 1000);
  }

  public stopProceduralMusic() {
    this.isMusicPlaying = false;
    if (this.musicIntervalId) {
      window.clearInterval(this.musicIntervalId);
      this.musicIntervalId = null;
    }
  }

  public loadCustomAudio(fileUrl: string) {
    if (this.customAudioElement) {
      this.customAudioElement.pause();
    }
    this.customAudioElement = new Audio(fileUrl);
    this.isCustomAudioLoaded = true;
  }

  public playCustomAudio(startTime: number = 0) {
    if (this.customAudioElement) {
      this.customAudioElement.currentTime = startTime;
      this.customAudioElement.play().catch(() => {});
    }
  }

  public pauseCustomAudio() {
    if (this.customAudioElement) {
      this.customAudioElement.pause();
    }
  }

  public seekCustomAudio(time: number) {
    if (this.customAudioElement) {
      this.customAudioElement.currentTime = time;
    }
  }
}

export const soundEngine = new SoundEngine();
