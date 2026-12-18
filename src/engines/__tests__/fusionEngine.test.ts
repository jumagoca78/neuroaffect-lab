import { describe, expect, it } from 'vitest';
import {
  computeBaselineProfile,
  extractMultimodalFeatureVector,
  FEATURE_NAMES,
  fuseMultimodalBiosignals,
  InBrowserNeuralClassifier,
  LatencyMonitor,
} from '../fusionEngine';
import { BiosignalSimulator } from '../simulatorEngine';
import { EMOTION_LABELS, EmotionLabel, SimulatorPreset, TrainingSample } from '../../types/biosignals';

describe('Multimodal Fusion Engine — Unit & Metamorphic QA', () => {
  it('extracts a bounded 26-D feature vector with no NaN or Infinity', () => {
    const sim = new BiosignalSimulator();
    const presets: SimulatorPreset[] = ['calm', 'joy', 'stress', 'frustrated', 'fatigued'];

    for (const preset of presets) {
      const snap = sim.step(preset, 1000);
      const fv = extractMultimodalFeatureVector(
        snap.microExpression,
        snap.eyeGaze,
        snap.voice,
        snap.keyboard,
        snap.mouse
      );
      expect(fv).toHaveLength(FEATURE_NAMES.length);
      expect(fv).toHaveLength(26);
      for (const v of fv) {
        expect(Number.isFinite(v)).toBe(true);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
  });

  it('guarantees fused probabilities sum to 1.0 and remain in [0, 1]', () => {
    const sim = new BiosignalSimulator();
    const mlp = new InBrowserNeuralClassifier();
    const snap = sim.step('stress', 2000);
    const fused = fuseMultimodalBiosignals(
      snap.microExpression,
      snap.eyeGaze,
      snap.voice,
      snap.keyboard,
      snap.mouse,
      mlp,
      false,
      null
    );

    const probSum = EMOTION_LABELS.reduce((acc, lbl) => acc + fused.probabilities[lbl], 0);
    expect(probSum).toBeCloseTo(1.0, 3);
    expect(fused.stressIndex).toBeGreaterThanOrEqual(0);
    expect(fused.stressIndex).toBeLessThanOrEqual(100);
    expect(fused.cognitiveLoad).toBeGreaterThanOrEqual(0);
    expect(fused.cognitiveLoad).toBeLessThanOrEqual(100);
  });

  it('Metamorphic Property: escalating stress inputs strictly increases stressIndex', () => {
    const sim = new BiosignalSimulator();
    const mlp = new InBrowserNeuralClassifier();

    const calmSnap = sim.step('calm', 3000);
    const stressSnap = sim.step('stress', 3200);

    const calmFused = fuseMultimodalBiosignals(
      calmSnap.microExpression,
      calmSnap.eyeGaze,
      calmSnap.voice,
      calmSnap.keyboard,
      calmSnap.mouse,
      mlp,
      false,
      null
    );
    const stressFused = fuseMultimodalBiosignals(
      stressSnap.microExpression,
      stressSnap.eyeGaze,
      stressSnap.voice,
      stressSnap.keyboard,
      stressSnap.mouse,
      mlp,
      false,
      null
    );

    expect(stressFused.stressIndex).toBeGreaterThan(calmFused.stressIndex + 30);
    expect(stressFused.cognitiveLoad).toBeGreaterThan(calmFused.cognitiveLoad);
  });

  it('degrades gracefully when webcam & mic are offline (weights drop to 0%)', () => {
    const sim = new BiosignalSimulator();
    const mlp = new InBrowserNeuralClassifier();
    const snap = sim.step('calm', 4000);

    const offlineMicro = {
      ...snap.microExpression,
      affect: { ...snap.microExpression.affect, active: false, confidence: 0, source: 'off' as const },
    };
    const offlineVoice = {
      ...snap.voice,
      affect: { ...snap.voice.affect, active: false, confidence: 0, source: 'off' as const },
    };

    const fused = fuseMultimodalBiosignals(
      offlineMicro,
      snap.eyeGaze,
      offlineVoice,
      snap.keyboard,
      snap.mouse,
      mlp,
      false,
      null
    );

    expect(fused.modalityWeights.microExpression).toBe(0);
    expect(fused.modalityWeights.voice).toBe(0);
    const weightSum =
      fused.modalityWeights.eyeGaze +
      fused.modalityWeights.keyboard +
      fused.modalityWeights.mouse;
    expect(weightSum).toBeCloseTo(1.0, 3);
  });

  it('detects high Cross-Modal Incongruence when face smiles while keyboard/mouse scream stress', () => {
    const sim = new BiosignalSimulator();
    const mlp = new InBrowserNeuralClassifier();
    const joySnap = sim.step('joy', 5000);
    const frustSnap = sim.step('frustrated', 5000);

    const congruent = fuseMultimodalBiosignals(
      joySnap.microExpression,
      joySnap.eyeGaze,
      joySnap.voice,
      joySnap.keyboard,
      joySnap.mouse,
      mlp,
      false,
      null
    );

    const maskedStress = fuseMultimodalBiosignals(
      joySnap.microExpression,
      joySnap.eyeGaze,
      joySnap.voice,
      frustSnap.keyboard,
      frustSnap.mouse,
      mlp,
      false,
      null
    );

    expect(maskedStress.crossModalIncongruence).toBeGreaterThan(congruent.crossModalIncongruence + 20);
  });

  it('computes personal resting baseline and positive Z-score under acute stress', () => {
    const sim = new BiosignalSimulator();
    const mlp = new InBrowserNeuralClassifier();
    const features: number[][] = [];
    const stresses: number[] = [];
    const hrs: number[] = [];

    for (let i = 0; i < 12; i++) {
      const s = sim.step('calm', 1000 + i * 150);
      const fused = fuseMultimodalBiosignals(
        s.microExpression,
        s.eyeGaze,
        s.voice,
        s.keyboard,
        s.mouse,
        mlp,
        false,
        null
      );
      features.push(fused.featureVector);
      stresses.push(fused.stressIndex);
      hrs.push(s.microExpression.rppg.heartRateBpm);
    }

    const baseline = computeBaselineProfile(features, stresses, hrs);
    expect(baseline.restingHrBpm).toBeGreaterThan(55);
    expect(baseline.restingHrBpm).toBeLessThan(85);

    const acute = sim.step('stress', 9000);
    const acuteFused = fuseMultimodalBiosignals(
      acute.microExpression,
      acute.eyeGaze,
      acute.voice,
      acute.keyboard,
      acute.mouse,
      mlp,
      false,
      baseline
    );

    expect(acuteFused.baselineStressZScore).not.toBeNull();
    expect(acuteFused.baselineStressZScore!).toBeGreaterThan(2.0);
  });

  it('trains 26-D MLP with stratified 75/25 split and valid 6x6 confusion matrix', () => {
    const sim = new BiosignalSimulator();
    const mlp = new InBrowserNeuralClassifier();
    const mapping: Array<{ preset: SimulatorPreset; label: EmotionLabel }> = [
      { preset: 'calm', label: 'Calm / Flow' },
      { preset: 'joy', label: 'Joy / Engaged' },
      { preset: 'stress', label: 'Stressed / Anxious' },
      { preset: 'frustrated', label: 'Frustrated / Angry' },
      { preset: 'fatigued', label: 'Fatigued / Sad' },
    ];

    const samples: TrainingSample[] = [];
    for (const item of mapping) {
      for (let i = 0; i < 8; i++) {
        const snap = sim.step(item.preset, i * 200);
        samples.push({
          id: `${item.preset}-${i}`,
          label: item.label,
          features: extractMultimodalFeatureVector(
            snap.microExpression,
            snap.eyeGaze,
            snap.voice,
            snap.keyboard,
            snap.mouse
          ),
          timestamp: Date.now(),
        });
      }
    }

    const report = mlp.trainAndValidate(samples, 120, 0.08);
    expect(report).not.toBeNull();
    expect(report!.trainCount + report!.testCount).toBe(40);
    expect(report!.testCount).toBe(10);
    expect(report!.macroF1).toBeGreaterThanOrEqual(0.7);
    expect(report!.confusionMatrix).toHaveLength(6);

    const cmTotal = report!.confusionMatrix.flat().reduce((a, b) => a + b, 0);
    expect(cmTotal).toBe(report!.testCount);
  });

  it('tracks latency p50 and p95 accurately via LatencyMonitor', () => {
    const monitor = new LatencyMonitor();
    let stats = monitor.record(1.0, 100);
    for (let i = 1; i < 20; i++) {
      stats = monitor.record(i * 0.5, 100 + i * 150);
    }
    expect(stats.p95Ms).toBeGreaterThanOrEqual(stats.p50Ms);
    expect(stats.hz).toBeGreaterThan(0);
  });
});
