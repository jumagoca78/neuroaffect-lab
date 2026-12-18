import {
  BaselineProfile,
  EMOTION_LABELS,
  EmotionLabel,
  EyeGazeMetrics,
  FusedEmotionState,
  KeyboardMetrics,
  LatencyStats,
  MicroExpressionMetrics,
  MouseMetrics,
  TrainingSample,
  ValidationReport,
  VoiceMetrics,
} from '../types/biosignals';

const EMOTION_PROTOTYPES: Record<EmotionLabel, { v: number; a: number; s: number }> = {
  'Calm / Flow': { v: 0.42, a: -0.35, s: 0.16 },
  'Joy / Engaged': { v: 0.78, a: 0.52, s: 0.15 },
  'Stressed / Anxious': { v: -0.45, a: 0.74, s: 0.85 },
  'Frustrated / Angry': { v: -0.78, a: 0.62, s: 0.8 },
  'Fatigued / Sad': { v: -0.52, a: -0.68, s: 0.36 },
  'Alert / Surprised': { v: 0.15, a: 0.82, s: 0.42 },
};

export const FEATURE_NAMES: string[] = [
  'AU4 Brow Lowerer',
  'AU12 Smile Pull',
  'AU15 Lip Depressor',
  'AU23 Lip Press / Clench',
  'Facial Tension',
  'Facial Asymmetry',
  'Head Stability',
  'rPPG Heart Rate (norm)',
  'rPPG HRV RMSSD (norm)',
  'Gaze Fixation Stability',
  'Gaze Saccade Velocity',
  'PERCLOS Drowsiness (norm)',
  'Blink Duration (norm)',
  'Gaze Entropy',
  'Voice RMS Energy',
  'Voice Pitch F0 (norm)',
  'Voice Jitter (norm)',
  'Voice HNR Clarity (norm)',
  'Voice Speaking Rate (norm)',
  'Key Dwell Time (norm)',
  'Key Rhythm Irregularity',
  'Key Backspace Rate',
  'Key Rollover Fluency',
  'Mouse Jerk / Tremor',
  'Mouse Path Straightness',
  'Mouse Scroll Thrash (norm)',
];

export function extractMultimodalFeatureVector(
  micro: MicroExpressionMetrics,
  gaze: EyeGazeMetrics,
  voice: VoiceMetrics,
  keyboard: KeyboardMetrics,
  mouse: MouseMetrics
): number[] {
  return [
    micro.actionUnits.AU4_BrowLowerer,
    micro.actionUnits.AU12_LipCornerPuller,
    micro.actionUnits.AU15_LipCornerDepressor,
    micro.actionUnits.AU23_LipPressClench,
    micro.facialTension,
    micro.facialAsymmetry,
    micro.headPose.headStability,
    clamp01((micro.rppg.heartRateBpm - 50) / 85),
    clamp01(micro.rppg.hrvRmssdMs / 95),
    gaze.fixationStability,
    gaze.saccadeVelocity,
    clamp01(gaze.perclosPct / 35),
    clamp01((gaze.blinkDurationMs - 80) / 380),
    gaze.gazeEntropy,
    voice.rmsEnergy,
    clamp01((voice.pitchHz - 75) / 260),
    clamp01(voice.jitterPct / 4),
    clamp01(voice.hnrDb / 25),
    clamp01(voice.speakingRateSps / 6.5),
    clamp01(keyboard.dwellTimeMs / 240),
    keyboard.rhythmIrregularity,
    clamp01(keyboard.backspaceRate * 4),
    keyboard.rolloverRatio,
    mouse.jerkIndex,
    mouse.pathStraightness,
    clamp01(mouse.scrollThrashPerMin / 20),
  ].map((v) => Number((Number.isFinite(v) ? clamp01(v) : 0).toFixed(3)));
}

export function computeBaselineProfile(
  featureSnapshots: number[][],
  stressSnapshots: number[],
  hrSnapshots: number[]
): BaselineProfile {
  const n = Math.max(1, featureSnapshots.length);
  const dim = FEATURE_NAMES.length;
  const means = new Array<number>(dim).fill(0);
  const stds = new Array<number>(dim).fill(0.1);

  for (const fv of featureSnapshots) {
    for (let i = 0; i < dim; i++) {
      means[i] += fv[i] ?? 0;
    }
  }
  for (let i = 0; i < dim; i++) means[i] /= n;

  for (const fv of featureSnapshots) {
    for (let i = 0; i < dim; i++) {
      stds[i] += ((fv[i] ?? 0) - means[i]) ** 2;
    }
  }
  for (let i = 0; i < dim; i++) {
    stds[i] = Math.max(0.06, Math.sqrt(stds[i] / n));
  }

  const restingStressMean =
    stressSnapshots.reduce((a, b) => a + b, 0) / Math.max(1, stressSnapshots.length);
  const restingStressStd = Math.max(
    6,
    Math.sqrt(
      stressSnapshots.reduce((acc, s) => acc + (s - restingStressMean) ** 2, 0) /
        Math.max(1, stressSnapshots.length)
    )
  );
  const validHrs = hrSnapshots.filter((h) => h >= 45 && h <= 145);
  const restingHrBpm =
    validHrs.length > 0
      ? Math.round(validHrs.reduce((a, b) => a + b, 0) / validHrs.length)
      : 72;

  return {
    calibratedAt: Date.now(),
    sampleCount: featureSnapshots.length,
    means,
    stds,
    restingStressMean: Number(restingStressMean.toFixed(1)),
    restingStressStd: Number(restingStressStd.toFixed(1)),
    restingHrBpm,
  };
}

/**
 * Tracks real fusion/inference execution latency (p50, p95 ms & throughput Hz)
 * for Software Quality performance efficiency telemetry.
 */
export class LatencyMonitor {
  private durationsMs: number[] = [];
  private timestamps: number[] = [];

  record(durationMs: number, now: number): LatencyStats {
    this.durationsMs.push(durationMs);
    this.timestamps.push(now);
    if (this.durationsMs.length > 80) this.durationsMs.shift();
    if (this.timestamps.length > 80) this.timestamps.shift();

    const sorted = [...this.durationsMs].sort((a, b) => a - b);
    const p50 = sorted[Math.floor(sorted.length * 0.5)] ?? durationMs;
    const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? durationMs;

    const spanSec =
      this.timestamps.length > 1
        ? (this.timestamps[this.timestamps.length - 1] - this.timestamps[0]) / 1000
        : 1;
    const hz = this.timestamps.length / Math.max(0.2, spanSec);

    return {
      lastMs: Number(durationMs.toFixed(2)),
      p50Ms: Number(p50.toFixed(2)),
      p95Ms: Number(p95.toFixed(2)),
      hz: Number(hz.toFixed(1)),
    };
  }
}

/**
 * In-Browser 2-Layer Neural Network (26 -> 20 LeakyReLU -> 6 Softmax)
 * Includes Stratified 75/25 Train/Validation split, 6x6 Confusion Matrix,
 * Macro-F1, Precision/Recall, and Overfitting Gap diagnostics.
 */
export class InBrowserNeuralClassifier {
  private inputDim = FEATURE_NAMES.length;
  private hiddenDim = 20;
  private outputDim = EMOTION_LABELS.length;

  private w1: number[][] = [];
  private b1: number[] = [];
  private w2: number[][] = [];
  private b2: number[] = [];

  public isTrained = false;
  public lastReport: ValidationReport | null = null;

  constructor() {
    this.initWeights();
  }

  private initWeights() {
    this.w1 = Array.from({ length: this.hiddenDim }, () =>
      Array.from({ length: this.inputDim }, () => (Math.random() - 0.5) * 0.4)
    );
    this.b1 = new Array(this.hiddenDim).fill(0.01);
    this.w2 = Array.from({ length: this.outputDim }, () =>
      Array.from({ length: this.hiddenDim }, () => (Math.random() - 0.5) * 0.4)
    );
    this.b2 = new Array(this.outputDim).fill(0);
    this.isTrained = false;
    this.lastReport = null;
  }

  reset() {
    this.initWeights();
  }

  private forward(rawX: number[]) {
    // Pad or trim gracefully if older saved samples had different length
    const x = Array.from({ length: this.inputDim }, (_, i) => rawX[i] ?? 0);

    const z1 = new Array<number>(this.hiddenDim);
    const h1 = new Array<number>(this.hiddenDim);
    for (let j = 0; j < this.hiddenDim; j++) {
      let sum = this.b1[j];
      for (let i = 0; i < this.inputDim; i++) {
        sum += this.w1[j][i] * x[i];
      }
      z1[j] = sum;
      h1[j] = sum > 0 ? sum : 0.01 * sum;
    }

    const logits = new Array<number>(this.outputDim);
    let maxLogit = -Infinity;
    for (let k = 0; k < this.outputDim; k++) {
      let sum = this.b2[k];
      for (let j = 0; j < this.hiddenDim; j++) {
        sum += this.w2[k][j] * h1[j];
      }
      logits[k] = sum;
      if (sum > maxLogit) maxLogit = sum;
    }

    const exps = logits.map((l) => Math.exp(l - maxLogit));
    const expSum = exps.reduce((a, b) => a + b, 0);
    const probs = exps.map((e) => e / expSum);

    return { x, z1, h1, probs };
  }

  trainAndValidate(samples: TrainingSample[], epochs = 150, lr = 0.075): ValidationReport | null {
    if (samples.length < 6) return null;
    this.initWeights();

    // Stratified 75% Train / 25% Validation split per class
    const byClass = new Map<EmotionLabel, TrainingSample[]>();
    for (const s of samples) {
      const arr = byClass.get(s.label) ?? [];
      arr.push(s);
      byClass.set(s.label, arr);
    }

    const trainSet: TrainingSample[] = [];
    const testSet: TrainingSample[] = [];
    byClass.forEach((arr) => {
      const shuffled = [...arr].sort(() => Math.random() - 0.5);
      if (shuffled.length === 1) {
        trainSet.push(shuffled[0]);
      } else {
        const testCount = Math.max(1, Math.round(shuffled.length * 0.25));
        testSet.push(...shuffled.slice(0, testCount));
        trainSet.push(...shuffled.slice(testCount));
      }
    });

    const evalSet = testSet.length > 0 ? testSet : trainSet;
    const lossHistory: number[] = [];

    for (let epoch = 0; epoch < epochs; epoch++) {
      let epochLoss = 0;
      const order = trainSet.map((_, idx) => idx).sort(() => Math.random() - 0.5);

      for (const idx of order) {
        const sample = trainSet[idx];
        const targetIdx = EMOTION_LABELS.indexOf(sample.label);
        if (targetIdx < 0) continue;

        const { x, z1, h1, probs } = this.forward(sample.features);
        epochLoss += -Math.log(Math.max(1e-7, probs[targetIdx]));

        const dLogits = probs.map((p, k) => p - (k === targetIdx ? 1 : 0));
        const dH1 = new Array<number>(this.hiddenDim).fill(0);

        for (let j = 0; j < this.hiddenDim; j++) {
          let sum = 0;
          for (let k = 0; k < this.outputDim; k++) {
            sum += dLogits[k] * this.w2[k][j];
          }
          dH1[j] = sum * (z1[j] > 0 ? 1 : 0.01);
        }

        for (let k = 0; k < this.outputDim; k++) {
          this.b2[k] -= lr * dLogits[k];
          for (let j = 0; j < this.hiddenDim; j++) {
            this.w2[k][j] -= lr * (dLogits[k] * h1[j] + 0.0008 * this.w2[k][j]);
          }
        }

        for (let j = 0; j < this.hiddenDim; j++) {
          this.b1[j] -= lr * dH1[j];
          for (let i = 0; i < this.inputDim; i++) {
            this.w1[j][i] -= lr * (dH1[j] * x[i] + 0.0008 * this.w1[j][i]);
          }
        }
      }

      if (epoch % 5 === 0 || epoch === epochs - 1) {
        lossHistory.push(Number((epochLoss / Math.max(1, trainSet.length)).toFixed(4)));
      }
    }

    const predictIdx = (fv: number[]) => {
      const { probs } = this.forward(fv);
      let bestK = 0;
      for (let k = 1; k < probs.length; k++) {
        if (probs[k] > probs[bestK]) bestK = k;
      }
      return bestK;
    };

    let trainCorrect = 0;
    for (const s of trainSet) {
      if (EMOTION_LABELS[predictIdx(s.features)] === s.label) trainCorrect++;
    }
    const trainAccuracy = trainCorrect / Math.max(1, trainSet.length);

    // Confusion Matrix on held-out validation set
    const cm: number[][] = Array.from({ length: this.outputDim }, () =>
      new Array<number>(this.outputDim).fill(0)
    );
    let testCorrect = 0;
    for (const s of evalSet) {
      const actualIdx = EMOTION_LABELS.indexOf(s.label);
      const predIdx = predictIdx(s.features);
      if (actualIdx >= 0) {
        cm[actualIdx][predIdx]++;
        if (actualIdx === predIdx) testCorrect++;
      }
    }
    const testAccuracy = testCorrect / Math.max(1, evalSet.length);

    const precisionByClass = {} as Record<EmotionLabel, number>;
    const recallByClass = {} as Record<EmotionLabel, number>;
    let f1Sum = 0;
    let presentClasses = 0;

    EMOTION_LABELS.forEach((lbl, k) => {
      const tp = cm[k][k];
      const colSum = cm.reduce((acc, row) => acc + row[k], 0);
      const rowSum = cm[k].reduce((acc, val) => acc + val, 0);
      const prec = colSum > 0 ? tp / colSum : 0;
      const rec = rowSum > 0 ? tp / rowSum : 0;
      precisionByClass[lbl] = Number(prec.toFixed(2));
      recallByClass[lbl] = Number(rec.toFixed(2));
      if (rowSum > 0) {
        const f1 = prec + rec > 0 ? (2 * prec * rec) / (prec + rec) : 0;
        f1Sum += f1;
        presentClasses++;
      }
    });

    const macroF1 = Number((f1Sum / Math.max(1, presentClasses)).toFixed(2));

    const report: ValidationReport = {
      trainCount: trainSet.length,
      testCount: evalSet.length,
      trainAccuracy: Number(trainAccuracy.toFixed(3)),
      testAccuracy: Number(testAccuracy.toFixed(3)),
      macroF1,
      overfitGap: Number((trainAccuracy - testAccuracy).toFixed(3)),
      precisionByClass,
      recallByClass,
      confusionMatrix: cm,
      lossHistory,
    };

    this.lastReport = report;
    this.isTrained = true;
    return report;
  }

  predict(features: number[]): Record<EmotionLabel, number> {
    const { probs } = this.forward(features);
    const out = {} as Record<EmotionLabel, number>;
    EMOTION_LABELS.forEach((lbl, idx) => {
      out[lbl] = probs[idx];
    });
    return out;
  }
}

export function fuseMultimodalBiosignals(
  micro: MicroExpressionMetrics,
  gaze: EyeGazeMetrics,
  voice: VoiceMetrics,
  keyboard: KeyboardMetrics,
  mouse: MouseMetrics,
  neuralModel: InBrowserNeuralClassifier,
  usePersonalizedModel: boolean,
  baseline: BaselineProfile | null
): FusedEmotionState {
  const rawWeights = {
    microExpression: micro.affect.active ? micro.affect.confidence * 1.35 : 0,
    eyeGaze: gaze.affect.active ? gaze.affect.confidence * 0.95 : 0,
    voice: voice.affect.active ? voice.affect.confidence * 1.15 : 0,
    keyboard: keyboard.affect.active ? keyboard.affect.confidence * 0.85 : 0,
    mouse: mouse.affect.active ? mouse.affect.confidence * 0.65 : 0,
  };

  const totalW =
    rawWeights.microExpression +
    rawWeights.eyeGaze +
    rawWeights.voice +
    rawWeights.keyboard +
    rawWeights.mouse;

  const modalityWeights =
    totalW > 0.001
      ? {
          microExpression: rawWeights.microExpression / totalW,
          eyeGaze: rawWeights.eyeGaze / totalW,
          voice: rawWeights.voice / totalW,
          keyboard: rawWeights.keyboard / totalW,
          mouse: rawWeights.mouse / totalW,
        }
      : { microExpression: 0, eyeGaze: 0, voice: 0, keyboard: 0, mouse: 0 };

  let valence = 0;
  let arousal = 0;
  let stress = 0.2;

  if (totalW > 0.001) {
    valence =
      modalityWeights.microExpression * micro.affect.valence +
      modalityWeights.eyeGaze * gaze.affect.valence +
      modalityWeights.voice * voice.affect.valence +
      modalityWeights.keyboard * keyboard.affect.valence +
      modalityWeights.mouse * mouse.affect.valence;

    arousal =
      modalityWeights.microExpression * micro.affect.arousal +
      modalityWeights.eyeGaze * gaze.affect.arousal +
      modalityWeights.voice * voice.affect.arousal +
      modalityWeights.keyboard * keyboard.affect.arousal +
      modalityWeights.mouse * mouse.affect.arousal;

    stress =
      modalityWeights.microExpression * micro.affect.stress +
      modalityWeights.eyeGaze * gaze.affect.stress +
      modalityWeights.voice * voice.affect.stress +
      modalityWeights.keyboard * keyboard.affect.stress +
      modalityWeights.mouse * mouse.affect.stress;
  }

  // Cross-Modal Incongruence / Disagreement Score (0-100)
  // Measures inter-modality standard deviation across active high-confidence channels
  const activeModalities = [
    micro.affect,
    gaze.affect,
    voice.affect,
    keyboard.affect,
    mouse.affect,
  ].filter((m) => m.active && m.confidence > 0.12);

  let crossModalIncongruence = 0;
  if (activeModalities.length >= 2) {
    const vMean = activeModalities.reduce((a, m) => a + m.valence, 0) / activeModalities.length;
    const sMean = activeModalities.reduce((a, m) => a + m.stress, 0) / activeModalities.length;
    const vStd = Math.sqrt(
      activeModalities.reduce((acc, m) => acc + (m.valence - vMean) ** 2, 0) /
        activeModalities.length
    );
    const sStd = Math.sqrt(
      activeModalities.reduce((acc, m) => acc + (m.stress - sMean) ** 2, 0) /
        activeModalities.length
    );
    crossModalIncongruence = Math.round(clamp01(vStd * 0.75 + sStd * 1.45) * 100);
  }

  const featureVector = extractMultimodalFeatureVector(micro, gaze, voice, keyboard, mouse);

  let probabilities: Record<EmotionLabel, number>;
  let modelUsed: 'literature-fusion' | 'personalized-mlp' = 'literature-fusion';

  if (usePersonalizedModel && neuralModel.isTrained) {
    probabilities = neuralModel.predict(featureVector);
    modelUsed = 'personalized-mlp';
  } else {
    const scores: Record<EmotionLabel, number> = {} as Record<EmotionLabel, number>;
    let sumExp = 0;
    const temperature = 0.28;
    for (const label of EMOTION_LABELS) {
      const proto = EMOTION_PROTOTYPES[label];
      const distSq =
        (valence - proto.v) ** 2 +
        (arousal - proto.a) ** 2 +
        1.25 * (stress - proto.s) ** 2;
      const val = Math.exp(-distSq / temperature);
      scores[label] = val;
      sumExp += val;
    }
    probabilities = {} as Record<EmotionLabel, number>;
    for (const label of EMOTION_LABELS) {
      probabilities[label] = scores[label] / Math.max(1e-9, sumExp);
    }
  }

  let primaryEmotion: EmotionLabel = 'Calm / Flow';
  let bestProb = -1;
  for (const label of EMOTION_LABELS) {
    if (probabilities[label] > bestProb) {
      bestProb = probabilities[label];
      primaryEmotion = label;
    }
  }

  const stressIndex = Math.round(clamp01(stress) * 100);
  const cognitiveLoad = Math.round(
    clamp01(
      0.3 * stress +
        0.22 * gaze.gazeEntropy +
        0.18 * keyboard.rhythmIrregularity +
        0.15 * clamp01(mouse.scrollThrashPerMin / 15) +
        0.15 * Math.max(0, arousal)
    ) * 100
  );

  // Personal Resting Baseline Delta Z-Score
  const baselineStressZScore = baseline
    ? Number(((stressIndex - baseline.restingStressMean) / Math.max(5, baseline.restingStressStd)).toFixed(2))
    : null;

  const signalConfidence =
    totalW > 0.001 ? clamp01(bestProb * 0.65 + Math.min(1, totalW / 2.2) * 0.35) : 0.15;

  return {
    timestamp: Date.now(),
    primaryEmotion,
    confidence: Number(signalConfidence.toFixed(2)),
    valence: Number(clamp(valence, -1, 1).toFixed(2)),
    arousal: Number(clamp(arousal, -1, 1).toFixed(2)),
    stressIndex,
    cognitiveLoad,
    crossModalIncongruence,
    baselineStressZScore,
    probabilities,
    modelUsed,
    modalityWeights,
    featureVector,
  };
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function clamp01(v: number) {
  return clamp(v, 0, 1);
}
