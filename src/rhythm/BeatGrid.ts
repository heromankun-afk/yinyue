export interface BeatGridConfig {
  bpm: number;
  beatOffset: number; // Offset in seconds
  timeSignature: [number, number]; // [numerator, denominator] e.g. [4, 4]
  beatDivision: number; // 1 = whole note (1/1), 2 = half note (1/2), 4 = quarter note (1/4), 8 = eighth note (1/8), 16 = sixteenth note (1/16)
}

export interface GridLine {
  time: number;
  beatNumber: number;
  isMeasureStart: boolean;
  isFullBeat: boolean;
  divisionIndex: number;
}

export class BeatGrid {
  private config: BeatGridConfig;

  constructor(config: BeatGridConfig) {
    this.config = { ...config };
  }

  public updateConfig(updates: Partial<BeatGridConfig>): void {
    this.config = { ...this.config, ...updates };
  }

  public getConfig(): BeatGridConfig {
    return { ...this.config };
  }

  /**
   * Seconds per full quarter beat (60 / BPM)
   */
  public getSecondsPerBeat(): number {
    return 60 / Math.max(1, this.config.bpm);
  }

  /**
   * Seconds per grid division step
   */
  public getSecondsPerDivision(): number {
    const secPerBeat = this.getSecondsPerBeat();
    // division: 1 => 4 beats (measure), 4 => 1 beat (quarter), 8 => 0.5 beat (eighth), 16 => 0.25 beat (sixteenth)
    const divisionRatio = 4 / Math.max(1, this.config.beatDivision);
    return secPerBeat * divisionRatio;
  }

  /**
   * Snaps an arbitrary time to the closest active beat grid step
   */
  public snapTimeToGrid(timeSec: number): number {
    const offset = this.config.beatOffset;
    const step = this.getSecondsPerDivision();

    if (step <= 0) return timeSec;

    const relativeTime = timeSec - offset;
    const stepCount = Math.round(relativeTime / step);
    const snappedTime = offset + stepCount * step;

    return Math.max(0, parseFloat(snappedTime.toFixed(4)));
  }

  /**
   * Generates all grid lines within a specific time window [startTime, endTime]
   */
  public getGridLines(startTime: number, endTime: number): GridLine[] {
    const lines: GridLine[] = [];
    const secPerBeat = this.getSecondsPerBeat();
    const secPerDiv = this.getSecondsPerDivision();
    const offset = this.config.beatOffset;
    const beatsPerMeasure = this.config.timeSignature[0] || 4;

    if (secPerDiv <= 0 || endTime <= startTime) return lines;

    // Find starting division index
    const startDiv = Math.floor((startTime - offset) / secPerDiv);
    const endDiv = Math.ceil((endTime - offset) / secPerDiv);

    const divsPerBeat = Math.max(1, this.config.beatDivision / 4);

    for (let div = startDiv; div <= endDiv; div++) {
      const lineTime = offset + div * secPerDiv;
      if (lineTime < 0) continue;
      if (lineTime > endTime + secPerDiv) break;

      const fullBeatIndex = Math.floor(div / divsPerBeat);
      const isFullBeat = (div % divsPerBeat) === 0;
      const isMeasureStart = isFullBeat && (fullBeatIndex % beatsPerMeasure === 0);

      lines.push({
        time: lineTime,
        beatNumber: fullBeatIndex,
        isMeasureStart,
        isFullBeat,
        divisionIndex: div,
      });
    }

    return lines;
  }

  /**
   * Computes the current measure and beat number for a given audio timestamp
   */
  public getBeatPosition(timeSec: number): { measure: number; beat: number; fraction: number } {
    const offset = this.config.beatOffset;
    const secPerBeat = this.getSecondsPerBeat();
    const beatsPerMeasure = this.config.timeSignature[0] || 4;

    const totalBeats = Math.max(0, (timeSec - offset) / secPerBeat);
    const measure = Math.floor(totalBeats / beatsPerMeasure) + 1;
    const beat = Math.floor(totalBeats % beatsPerMeasure) + 1;
    const fraction = totalBeats % 1;

    return { measure, beat, fraction };
  }
}
