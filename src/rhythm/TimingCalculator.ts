import { HitFeedbackType } from '../beatmap/types';

export interface HitScoreResult {
  rating: HitFeedbackType;
  deltaMs: number; // Difference in milliseconds (hitTime - noteTargetTime)
  baseScore: number;
  comboMultiplier: number;
  finalScore: number;
  isHit: boolean;
}

export class TimingCalculator {
  // Hit evaluation windows in milliseconds
  public static readonly WINDOW_PERFECT = 45; // ±45ms
  public static readonly WINDOW_SUPERB = 95;  // ±95ms
  public static readonly WINDOW_GOOD = 175;   // ±175ms

  /**
   * Evaluates a player action or autoplay trigger against the target note timestamp
   */
  public static evaluateHit(actualTimeSec: number, targetTimeSec: number, currentCombo: number = 0): HitScoreResult {
    const deltaMs = (actualTimeSec - targetTimeSec) * 1000;
    const absDelta = Math.abs(deltaMs);

    let rating: HitFeedbackType = 'MISS';
    let baseScore = 0;
    let isHit = false;

    if (absDelta <= TimingCalculator.WINDOW_PERFECT) {
      rating = 'PERFECT';
      baseScore = 300;
      isHit = true;
    } else if (absDelta <= TimingCalculator.WINDOW_SUPERB) {
      rating = 'SUPERB';
      baseScore = 200;
      isHit = true;
    } else if (absDelta <= TimingCalculator.WINDOW_GOOD) {
      rating = 'GOOD';
      baseScore = 100;
      isHit = true;
    } else {
      rating = 'MISS';
      baseScore = 0;
      isHit = false;
    }

    // Combo multiplier scales up every 10 combo (capped at 4x)
    const comboMultiplier = isHit ? Math.min(4.0, 1.0 + Math.floor(currentCombo / 10) * 0.5) : 1.0;
    const finalScore = Math.round(baseScore * comboMultiplier);

    return {
      rating,
      deltaMs,
      baseScore,
      comboMultiplier,
      finalScore,
      isHit,
    };
  }
}
