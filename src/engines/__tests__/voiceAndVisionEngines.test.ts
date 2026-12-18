import { afterEach, describe, expect, it, vi } from 'vitest';
import { VoiceEmotionEngine } from '../voiceEngine';
import { WebcamVisionEngine } from '../visionEngine';

describe('VoiceEmotionEngine — Web Audio DSP & MFCC-13 QA', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns inactive safe defaults when microphone is off', () => {
    const engine = new VoiceEmotionEngine();
    expect(engine.isActive()).toBe(false);
    const metrics = engine.getMetrics();
    expect(metrics.affect.active).toBe(false);
    expect(metrics.affect.source).toBe('off');
    expect(metrics.mfccs).toHaveLength(13);
    expect(metrics.waveform).toHaveLength(64);
    expect(metrics.spectrum).toHaveLength(32);
  });

  it('extracts F0 pitch (~200 Hz), RMS, ZCR, HNR, and 13 bounded MFCCs from a synthetic voiced signal', async () => {
    const sampleRate = 16000;
    const fftSize = 2048;
    const freqHz = 200;

    const fakeAnalyser = {
      fftSize,
      frequencyBinCount: fftSize / 2,
      smoothingTimeConstant: 0.72,
      getFloatTimeDomainData: (arr: Float32Array) => {
        for (let i = 0; i < arr.length; i++) {
          arr[i] = 0.25 * Math.sin((2 * Math.PI * freqHz * i) / sampleRate);
        }
      },
      getByteFrequencyData: (arr: Uint8Array) => {
        arr.fill(10);
        // Emphasize harmonic bins around 200Hz - 1000Hz
        for (let i = 15; i < 80; i++) arr[i] = 180;
      },
    };

    const stopTrack = vi.fn();
    const fakeStream = { getTracks: () => [{ stop: stopTrack }] } as unknown as MediaStream;

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn().mockResolvedValue(fakeStream) },
    });

    class FakeAudioContext {
      sampleRate = sampleRate;
      createMediaStreamSource() {
        return { connect: vi.fn() };
      }
      createAnalyser() {
        return fakeAnalyser;
      }
      close = vi.fn();
    }

    vi.stubGlobal('AudioContext', FakeAudioContext);

    const engine = new VoiceEmotionEngine();
    await engine.start();
    expect(engine.isActive()).toBe(true);

    // Run multiple frames so pitch/RMS history populates Jitter & Shimmer
    let metrics = engine.getMetrics();
    for (let i = 0; i < 6; i++) {
      metrics = engine.getMetrics();
    }

    expect(metrics.affect.active).toBe(true);
    expect(metrics.affect.source).toBe('live');
    expect(metrics.rmsEnergy).toBeGreaterThan(0.3);
    expect(metrics.pitchHz).toBeGreaterThanOrEqual(185);
    expect(metrics.pitchHz).toBeLessThanOrEqual(215);
    expect(metrics.hnrDb).toBeGreaterThan(10);
    expect(metrics.mfccs).toHaveLength(13);
    for (const c of metrics.mfccs) {
      expect(c).toBeGreaterThanOrEqual(-1);
      expect(c).toBeLessThanOrEqual(1);
    }

    engine.stop();
    expect(engine.isActive()).toBe(false);
    expect(stopTrack).toHaveBeenCalledTimes(1);
  });
});

describe('WebcamVisionEngine — Safe Lifecycle QA', () => {
  it('handles inactive frame processing and stop() cleanly without throwing', () => {
    const engine = new WebcamVisionEngine();
    expect(engine.isActive()).toBe(false);
    expect(engine.processFrame()).toBeNull();
    expect(() => engine.stop()).not.toThrow();
  });
});
