/**
 * WaveformAnalyzer
 * Extracts normalized peak data from an AudioBuffer for fast canvas waveform rendering.
 */

export interface WaveformData {
  peaks: Float32Array; // Array of [min, max] or normalized amplitude values
  duration: number;
  sampleRate: number;
  channels: number;
}

export class WaveformAnalyzer {
  /**
   * Computes normalized waveform peak bins from an AudioBuffer.
   * @param buffer Decoded Web Audio AudioBuffer
   * @param numBins Total number of visual slices (e.g. 2000 points)
   */
  public static extractPeaks(buffer: AudioBuffer, numBins: number = 2000): Float32Array {
    const rawData = buffer.getChannelData(0); // Primary mono/left channel
    const totalSamples = rawData.length;
    const step = Math.max(1, Math.floor(totalSamples / numBins));
    const peaks = new Float32Array(numBins);

    for (let i = 0; i < numBins; i++) {
      const start = i * step;
      const end = Math.min(start + step, totalSamples);
      let maxVal = 0;

      for (let j = start; j < end; j++) {
        const val = Math.abs(rawData[j]);
        if (val > maxVal) {
          maxVal = val;
        }
      }
      peaks[i] = maxVal;
    }

    return peaks;
  }

  /**
   * Generates a procedural synthetic waveform placeholder when running synthesized synth music
   */
  public static generateSyntheticWaveform(duration: number, bpm: number, numBins: number = 1000): Float32Array {
    const peaks = new Float32Array(numBins);
    const beatsTotal = (duration * bpm) / 60;
    
    for (let i = 0; i < numBins; i++) {
      const progress = i / numBins;
      const currentBeat = progress * beatsTotal;
      const beatFraction = currentBeat % 1;
      
      // Kick transient spike on downbeat
      const beatSpike = Math.max(0, 1 - beatFraction * 3.5);
      // Secondary rhythmic hi-hat & synth melody texture
      const texture = 0.2 + 0.3 * Math.sin(progress * Math.PI * 40) * Math.cos(progress * Math.PI * 8);
      
      peaks[i] = Math.min(1.0, Math.max(0.05, beatSpike * 0.7 + texture * 0.3));
    }
    return peaks;
  }
}
