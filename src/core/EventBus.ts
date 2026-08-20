import { HitFeedbackType, CameraEffectType, BeatmapEvent } from '../beatmap/types';
import { ActionType } from '../actions/types';

export type EventMap = {
  'audio:play': { time: number };
  'audio:pause': { time: number };
  'audio:seek': { time: number };
  'audio:ended': void;
  'beat:hit': {
    event: BeatmapEvent;
    rating: HitFeedbackType;
    scoreVal: number;
    combo: number;
    deltaMs: number;
  };
  'action:trigger': {
    action: ActionType;
    time: number;
    isAutoplay: boolean;
  };
  'camera:effect': {
    effect: CameraEffectType;
    intensity: number;
  };
  'beatmap:updated': void;
  'project:loaded': void;
  'editor:selectEvent': { eventId: string | null };
};

type EventCallback<T> = (data: T) => void;

export class EventBus {
  private static instance: EventBus;
  private listeners: Map<string, Set<EventCallback<unknown>>> = new Map();

  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  public on<K extends keyof EventMap>(event: K, callback: EventCallback<EventMap[K]>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    const set = this.listeners.get(event)!;
    set.add(callback as EventCallback<unknown>);

    // Return unbind function
    return () => {
      set.delete(callback as EventCallback<unknown>);
    };
  }

  public emit<K extends keyof EventMap>(event: K, data: EventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    set.forEach((cb) => {
      try {
        cb(data);
      } catch (err) {
        console.error(`Error in event listener for "${event}":`, err);
      }
    });
  }

  public clear(): void {
    this.listeners.clear();
  }
}

export const eventBus = EventBus.getInstance();
