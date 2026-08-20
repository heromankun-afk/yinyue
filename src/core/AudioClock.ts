import { AudioEngine } from '../audio/AudioEngine';
import { eventBus } from './EventBus';

export class AudioClock {
  private audioEngine: AudioEngine;
  private lastTriggeredEvents: Set<string> = new Set();

  constructor(audioEngine: AudioEngine) {
    this.audioEngine = audioEngine;
  }

  public getCurrentTime(): number {
    return this.audioEngine.getCurrentTime();
  }

  public isPlaying(): boolean {
    return this.audioEngine.isPlaying();
  }

  public play(startTimeSec?: number): void {
    this.audioEngine.play(startTimeSec);
    eventBus.emit('audio:play', { time: this.getCurrentTime() });
  }

  public pause(): number {
    const time = this.audioEngine.pause();
    eventBus.emit('audio:pause', { time });
    return time;
  }

  public seek(timeSec: number): void {
    this.audioEngine.seek(timeSec);
    this.lastTriggeredEvents.clear();
    eventBus.emit('audio:seek', { time: timeSec });
  }

  public resetTriggeredSet(): void {
    this.lastTriggeredEvents.clear();
  }

  public hasTriggered(eventId: string): boolean {
    return this.lastTriggeredEvents.has(eventId);
  }

  public markTriggered(eventId: string): void {
    this.lastTriggeredEvents.add(eventId);
  }
}
