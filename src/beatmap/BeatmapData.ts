import { BeatmapEvent, BeatmapProject, ChoreographyPattern } from './types';
import { ActionType, LaneType } from '../actions/types';
import { RhythmObjectType } from '../obstacles/types';

export class BeatmapData {
  private events: BeatmapEvent[] = [];

  constructor(initialEvents: BeatmapEvent[] = []) {
    this.setEvents(initialEvents);
  }

  public getEvents(): BeatmapEvent[] {
    return this.events;
  }

  public setEvents(events: BeatmapEvent[]): void {
    // Ensure all events are sorted chronologically
    this.events = [...events].sort((a, b) => a.time - b.time);
  }

  public addEvent(event: Omit<BeatmapEvent, 'id'> & { id?: string }): BeatmapEvent {
    const newEvent: BeatmapEvent = {
      ...event,
      id: event.id || `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      feedback: event.feedback || 'PERFECT',
      travelTime: event.travelTime || 1.5,
    };
    this.events.push(newEvent);
    this.sortEvents();
    return newEvent;
  }

  public removeEvent(id: string): boolean {
    const initialLen = this.events.length;
    this.events = this.events.filter((e) => e.id !== id);
    return this.events.length < initialLen;
  }

  public removeEvents(ids: string[]): void {
    const set = new Set(ids);
    this.events = this.events.filter((e) => !set.has(e.id));
  }

  public updateEvent(id: string, updates: Partial<BeatmapEvent>): BeatmapEvent | undefined {
    const index = this.events.findIndex((e) => e.id === id);
    if (index === -1) return undefined;

    this.events[index] = {
      ...this.events[index],
      ...updates,
    };
    this.sortEvents();
    return this.events[index];
  }

  public getEventById(id: string): BeatmapEvent | undefined {
    return this.events.find((e) => e.id === id);
  }

  /**
   * Fast binary search / range query for events active in the rendering window:
   * [currentTime - hitGracePeriod, currentTime + maxApproachTime]
   */
  public getVisibleEvents(currentTime: number, maxApproachTime: number = 3.0, hitGracePeriod: number = 0.3): BeatmapEvent[] {
    const minTime = currentTime - hitGracePeriod;
    const maxTime = currentTime + maxApproachTime;

    // Linear slice for small-to-medium tracks (<2000 events) or binary search
    const visible: BeatmapEvent[] = [];
    for (let i = 0; i < this.events.length; i++) {
      const e = this.events[i];
      if (e.time >= minTime && e.time - e.travelTime <= maxTime) {
        visible.push(e);
      } else if (e.time > maxTime + 5.0) {
        break; // Events are sorted by time
      }
    }
    return visible;
  }

  /**
   * Inserts a choreography pattern at a specified base timestamp
   */
  public insertPattern(
    pattern: ChoreographyPattern,
    startSec: number,
    secondsPerBeat: number,
    approachTime: number = 1.5
  ): BeatmapEvent[] {
    const created: BeatmapEvent[] = [];

    for (const item of pattern.items) {
      const targetTime = startSec + item.beatOffset * secondsPerBeat;
      const newEvt = this.addEvent({
        time: targetTime,
        action: item.action,
        objectType: item.objectType,
        lane: item.lane,
        travelTime: approachTime,
        feedback: 'PERFECT',
        cameraEffect: item.cameraEffect || 'none',
      });
      created.push(newEvt);
    }

    return created;
  }

  public clear(): void {
    this.events = [];
  }

  private sortEvents(): void {
    this.events.sort((a, b) => a.time - b.time);
  }
}
