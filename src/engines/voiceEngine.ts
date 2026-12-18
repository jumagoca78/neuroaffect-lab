import { VoiceMetrics } from '../types/biosignals';

/**
 * Client-side Speech Emotion Recognition (SER) acoustic-prosodic engine
 * using Web Audio API FFT + time-domain autocorrelation pitch (F0),
 * 13-band MFCCs (Mel filterbank + DCT-II), Jitter, Shimmer, HNR,
 * Speaking Rate (syllables/sec), and Pause Ratio (Latif et al., IEEE TAC 2023).
 */
export class VoiceEmotionEngine {
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private stream: MediaStream | null = null;
  private timeData: Float32Array<ArrayBuffer> | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private pitchHistory: number[] = [];
  private rmsHistory: number[] = [];
  private voicedHistory: number[] = [];
  private onsetTimestamps: number[] = [];
  private wasVoiced = false;
  private active = false;

  async start(): Promise<void> {
    if (this.active) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Microphone API is unavailable in this browser context.');
    }

    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: false,
      },
    });

    this.audioCtx = new AudioContext();
    const source = this.audioCtx.createMediaStreamSource(this.stream);
    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.72;
    source.connect(this.analyser);

    this.timeData = new Float32Array(new ArrayBuffer(this.analyser.fftSize * 4));
    this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
    this.pitchHistory = [];
    this.rmsHistory = [];
    this.voicedHistory = [];
    this.onsetTimestamps = [];
    this.wasVoiced = false;
    this.active = true;
  }

  stop() {
    this.active = false;
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.audioCtx) {
      void this.audioCtx.close();
      this.audioCtx = null;
    }
    this.analyser = null;
  }

  isActive() {
    return this.active;
  }

  getMetrics(): VoiceMetrics {
    if (!this.active || !this.analyser || !this.timeData || !this.freqData || !this.audioCtx) {
      return {
        rmsEnergy: 0,
        pitchHz: 0,
        pitchVariability: 0,
        jitterPct: 0,
        shimmerPct: 0,
        hnrDb: 0,
        spectralCentroidHz: 0,
        zeroCrossingRate: 0,
        voicedRatio: 0,
        speakingRateSps: 0,
        pauseRatio: 1,
        mfccs: new Array(13).fill(0),
        waveform: new Array(64).fill(0),
        spectrum: new Array(32).fill(0),
        affect: {
          valence: 0,
          arousal: 0,
          stress: 0.2,
          confidence: 0,
          active: false,
          source: 'off',
        },
      };
    }

    const now = performance.now();
    this.analyser.getFloatTimeDomainData(this.timeData);
    this.analyser.getByteFrequencyData(this.freqData);

    // 1. RMS Energy & Zero Crossing Rate
    let sumSq = 0;
    let zeroCrossings = 0;
    for (let i = 0; i < this.timeData.length; i++) {
      const s = this.timeData[i];
      sumSq += s * s;
      if (i > 0 && ((s >= 0 && this.timeData[i - 1] < 0) || (s < 0 && this.timeData[i - 1] >= 0))) {
        zeroCrossings++;
      }
    }
    const rawRms = Math.sqrt(sumSq / this.timeData.length);
    const rmsEnergy = clamp01(rawRms * 5.2);
    const zcr = clamp01((zeroCrossings / this.timeData.length) * 4);

    // 2. Pitch (F0), Jitter, Shimmer, HNR & Speaking Rate
    const isVoiced = rawRms > 0.015;
    let hnrDb = 12;

    if (isVoiced) {
      const pitchRes = estimatePitchAndHnr(this.timeData, this.audioCtx.sampleRate);
      hnrDb = pitchRes.hnrDb;
      if (pitchRes.pitchHz >= 70 && pitchRes.pitchHz <= 420) {
        this.pitchHistory.push(pitchRes.pitchHz);
        if (this.pitchHistory.length > 35) this.pitchHistory.shift();
      }
      this.rmsHistory.push(rawRms);
      if (this.rmsHistory.length > 35) this.rmsHistory.shift();
    }

    // Syllable onset proxy for speaking rate
    if (isVoiced && !this.wasVoiced) {
      this.onsetTimestamps.push(now);
    }
    this.wasVoiced = isVoiced;
    while (this.onsetTimestamps.length > 0 && this.onsetTimestamps[0] < now - 6000) {
      this.onsetTimestamps.shift();
    }
    const speakingRateSps = Number((this.onsetTimestamps.length / 6 * 2.2).toFixed(1));

    this.voicedHistory.push(isVoiced ? 1 : 0);
    if (this.voicedHistory.length > 40) this.voicedHistory.shift();

    const voicedRatio =
      this.voicedHistory.reduce((a, b) => a + b, 0) / Math.max(1, this.voicedHistory.length);
    const pauseRatio = clamp01(1 - voicedRatio);

    const meanPitch =
      this.pitchHistory.length > 0
        ? this.pitchHistory.reduce((a, b) => a + b, 0) / this.pitchHistory.length
        : 0;
    const pitchStd =
      this.pitchHistory.length > 3
        ? Math.sqrt(
            this.pitchHistory.reduce((acc, p) => acc + (p - meanPitch) ** 2, 0) /
              this.pitchHistory.length
          )
        : 0;
    const pitchVariability = clamp01(pitchStd / 55);

    // Cycle-to-cycle Jitter (%)
    let jitterPct = 0;
    if (this.pitchHistory.length > 3 && meanPitch > 0) {
      let diffSum = 0;
      for (let i = 1; i < this.pitchHistory.length; i++) {
        diffSum += Math.abs(1 / this.pitchHistory[i] - 1 / this.pitchHistory[i - 1]);
      }
      const meanPeriod = 1 / meanPitch;
      jitterPct = Math.min(8, (diffSum / (this.pitchHistory.length - 1) / meanPeriod) * 100);
    }

    // Amplitude Shimmer (%)
    let shimmerPct = 0;
    if (this.rmsHistory.length > 3) {
      const meanAmp = this.rmsHistory.reduce((a, b) => a + b, 0) / this.rmsHistory.length;
      let diffSum = 0;
      for (let i = 1; i < this.rmsHistory.length; i++) {
        diffSum += Math.abs(this.rmsHistory[i] - this.rmsHistory[i - 1]);
      }
      shimmerPct =
        meanAmp > 1e-5
          ? Math.min(18, (diffSum / (this.rmsHistory.length - 1) / meanAmp) * 100)
          : 0;
    }

    // 3. Spectral Centroid & 13-band MFCCs
    const nyquist = this.audioCtx.sampleRate / 2;
    const binHz = nyquist / this.freqData.length;
    let weightedSum = 0;
    let magSum = 0;
    for (let i = 1; i < this.freqData.length; i++) {
      const mag = this.freqData[i];
      weightedSum += i * binHz * mag;
      magSum += mag;
    }
    const spectralCentroidHz = magSum > 20 ? weightedSum / magSum : 0;
    const mfccs = computeMfccs13(this.freqData, this.audioCtx.sampleRate);

    // Downsampled waveform & spectrum
    const waveform: number[] = [];
    const waveStep = Math.floor(this.timeData.length / 64);
    for (let i = 0; i < 64; i++) {
      waveform.push(clamp(this.timeData[i * waveStep] * 2.5, -1, 1));
    }

    const spectrum: number[] = [];
    const maxBin = Math.min(this.freqData.length, 256);
    const specStep = Math.max(1, Math.floor(maxBin / 32));
    for (let i = 0; i < 32; i++) {
      let acc = 0;
      for (let j = 0; j < specStep; j++) {
        acc += this.freqData[i * specStep + j] ?? 0;
      }
      spectrum.push(clamp01(acc / (specStep * 255)));
    }

    // 4. Acoustic-Prosodic Affect Mapping (including Jitter, Shimmer, HNR, Speaking Rate)
    const pitchNorm = meanPitch > 0 ? clamp01((meanPitch - 95) / 210) : 0.35;
    const brightNorm = clamp01((spectralCentroidHz - 500) / 2600);
    const jitterNorm = clamp01(jitterPct / 3.5);
    const shimmerNorm = clamp01(shimmerPct / 9);
    const strainNorm = clamp01(1 - hnrDb / 22);

    const arousal = clamp(
      rmsEnergy * 1.0 +
        pitchNorm * 0.45 +
        brightNorm * 0.35 +
        clamp01(speakingRateSps / 6) * 0.35 -
        0.85,
      -1,
      1
    );
    const stress = clamp01(
      0.24 * pitchVariability +
        0.22 * rmsEnergy +
        0.18 * jitterNorm +
        0.14 * shimmerNorm +
        0.12 * strainNorm +
        0.1 * zcr
    );
    const valence = clamp(
      0.28 +
        pitchNorm * 0.4 -
        jitterNorm * 0.55 -
        shimmerNorm * 0.35 -
        zcr * 0.5 +
        (rmsEnergy > 0.15 ? 0.12 : -0.2),
      -1,
      1
    );

    const confidence = clamp01(voicedRatio * 0.85 + (rmsEnergy > 0.08 ? 0.15 : 0));

    return {
      rmsEnergy: Number(rmsEnergy.toFixed(2)),
      pitchHz: Math.round(meanPitch),
      pitchVariability: Number(pitchVariability.toFixed(2)),
      jitterPct: Number(jitterPct.toFixed(2)),
      shimmerPct: Number(shimmerPct.toFixed(2)),
      hnrDb: Number(hnrDb.toFixed(1)),
      spectralCentroidHz: Math.round(spectralCentroidHz),
      zeroCrossingRate: Number(zcr.toFixed(2)),
      voicedRatio: Number(voicedRatio.toFixed(2)),
      speakingRateSps,
      pauseRatio: Number(pauseRatio.toFixed(2)),
      mfccs,
      waveform,
      spectrum,
      affect: {
        valence,
        arousal,
        stress,
        confidence,
        active: true,
        source: 'live',
      },
    };
  }
}

function estimatePitchAndHnr(buf: Float32Array, sampleRate: number): { pitchHz: number; hnrDb: number } {
  const minLag = Math.floor(sampleRate / 420);
  const maxLag = Math.floor(sampleRate / 70);
  let bestLag = -1;
  let bestCorr = 0;
  const len = buf.length;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let sum = 0;
    let normA = 0;
    let normB = 0;
    const limit = len - lag;
    for (let i = 0; i < limit; i += 2) {
      const a = buf[i];
      const b = buf[i + lag];
      sum += a * b;
      normA += a * a;
      normB += b * b;
    }
    const denom = Math.sqrt(normA * normB);
    const corr = denom > 1e-6 ? sum / denom : 0;
    if (corr > bestCorr) {
      bestCorr = corr;
      bestLag = lag;
    }
  }

  const clampedCorr = clamp(bestCorr, 0.05, 0.985);
  const hnrDb = clamp(10 * Math.log10(clampedCorr / (1 - clampedCorr)), 1, 26);
  const pitchHz = bestCorr > 0.45 && bestLag > 0 ? sampleRate / bestLag : 0;
  return { pitchHz, hnrDb };
}

/**
 * Computes 13 normalized Mel-Frequency Cepstral Coefficients (MFCCs)
 * via 24 triangular Mel filterbanks + log energy + Type-II DCT.
 */
function computeMfccs13(freqBins: Uint8Array, sampleRate: number): number[] {
  const numFilters = 24;
  const numCoeffs = 13;
  const nyquist = sampleRate / 2;
  const hzToMel = (hz: number) => 2595 * Math.log10(1 + hz / 700);
  const melToHz = (mel: number) => 700 * (10 ** (mel / 2595) - 1);

  const lowMel = hzToMel(80);
  const highMel = hzToMel(Math.min(7600, nyquist));
  const melPoints: number[] = [];
  for (let i = 0; i < numFilters + 2; i++) {
    const mel = lowMel + (i / (numFilters + 1)) * (highMel - lowMel);
    const hz = melToHz(mel);
    melPoints.push(Math.floor((hz / nyquist) * (freqBins.length - 1)));
  }

  const logEnergies: number[] = [];
  for (let m = 1; m <= numFilters; m++) {
    const left = melPoints[m - 1];
    const center = melPoints[m];
    const right = melPoints[m + 1];
    let energy = 0;

    for (let k = left; k < center; k++) {
      const weight = (k - left) / Math.max(1, center - left);
      const mag = (freqBins[k] ?? 0) / 255;
      energy += mag * mag * weight;
    }
    for (let k = center; k <= right; k++) {
      const weight = (right - k) / Math.max(1, right - center);
      const mag = (freqBins[k] ?? 0) / 255;
      energy += mag * mag * weight;
    }
    logEnergies.push(Math.log(Math.max(1e-6, energy)));
  }

  const mfccs: number[] = [];
  for (let c = 0; c < numCoeffs; c++) {
    let sum = 0;
    for (let m = 0; m < numFilters; m++) {
      sum += logEnergies[m] * Math.cos((Math.PI * c * (m + 0.5)) / numFilters);
    }
    const norm = clamp(sum / (c === 0 ? 45 : 18), -1, 1);
    mfccs.push(Number(norm.toFixed(2)));
  }
  return mfccs;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function clamp01(v: number) {
  return clamp(v, 0, 1);
}
