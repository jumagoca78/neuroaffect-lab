import {
  ActionUnits,
  EmotionLabel,
  EyeGazeMetrics,
  KeyboardMetrics,
  MicroExpressionEvent,
  MicroExpressionMetrics,
  MouseMetrics,
  SimulatorPreset,
  VoiceMetrics,
} from '../types/biosignals';

interface PresetProfile {
  valence: number;
  arousal: number;
  stress: number;
  aus: ActionUnits;
  asymmetry: number;
  pitchDeg: number;
  yawDeg: number;
  rollDeg: number;
  headStability: number;
  hrBpm: number;
  hrvMs: number;
  gazeSpread: number;
  saccadeSpeed: number;
  blinkRate: number;
  blinkDurationMs: number;
  perclosPct: number;
  pitchHz: number;
  pitchVar: number;
  jitterPct: number;
  shimmerPct: number;
  hnrDb: number;
  speakingRate: number;
  pauseRatio: number;
  rms: number;
  centroid: number;
  zcr: number;
  dwellMs: number;
  flightMs: number;
  wpm: number;
  rhythmIrr: number;
  backspaceRate: number;
  rollover: number;
  hesitations: number;
  burstLen: number;
  undoCount: number;
  mouseSpeed: number;
  jerk: number;
  straightness: number;
  flips: number;
  scrollThrash: number;
  hoverHesitationMs: number;
  overshoots: number;
  subPeaks: number;
  microLabel: { code: string; label: string; emotion: EmotionLabel };
}

const PROFILES: Record<SimulatorPreset, PresetProfile> = {
  calm: {
    valence: 0.42,
    arousal: -0.35,
    stress: 0.16,
    aus: {
      AU1_InnerBrowRaise: 0.08,
      AU2_OuterBrowRaise: 0.06,
      AU4_BrowLowerer: 0.07,
      AU5_UpperLidRaise: 0.1,
      AU6_CheekRaiser: 0.2,
      AU9_NoseWrinkler: 0.03,
      AU12_LipCornerPuller: 0.26,
      AU15_LipCornerDepressor: 0.04,
      AU23_LipPressClench: 0.06,
      AU26_JawDrop: 0.05,
    },
    asymmetry: 0.06,
    pitchDeg: -2,
    yawDeg: 1,
    rollDeg: 1,
    headStability: 0.92,
    hrBpm: 67,
    hrvMs: 64,
    gazeSpread: 0.16,
    saccadeSpeed: 0.18,
    blinkRate: 15,
    blinkDurationMs: 155,
    perclosPct: 4.2,
    pitchHz: 148,
    pitchVar: 0.18,
    jitterPct: 0.65,
    shimmerPct: 2.3,
    hnrDb: 20.4,
    speakingRate: 3.4,
    pauseRatio: 0.34,
    rms: 0.28,
    centroid: 1150,
    zcr: 0.18,
    dwellMs: 92,
    flightMs: 145,
    wpm: 62,
    rhythmIrr: 0.16,
    backspaceRate: 0.03,
    rollover: 0.44,
    hesitations: 0,
    burstLen: 24,
    undoCount: 0,
    mouseSpeed: 420,
    jerk: 0.14,
    straightness: 0.89,
    flips: 1.4,
    scrollThrash: 1,
    hoverHesitationMs: 165,
    overshoots: 0,
    subPeaks: 1.2,
    microLabel: { code: 'AU12', label: 'Subtle Calm Smile', emotion: 'Calm / Flow' },
  },
  stress: {
    valence: -0.48,
    arousal: 0.72,
    stress: 0.84,
    aus: {
      AU1_InnerBrowRaise: 0.56,
      AU2_OuterBrowRaise: 0.28,
      AU4_BrowLowerer: 0.62,
      AU5_UpperLidRaise: 0.48,
      AU6_CheekRaiser: 0.12,
      AU9_NoseWrinkler: 0.24,
      AU12_LipCornerPuller: 0.06,
      AU15_LipCornerDepressor: 0.34,
      AU23_LipPressClench: 0.68,
      AU26_JawDrop: 0.18,
    },
    asymmetry: 0.31,
    pitchDeg: 5,
    yawDeg: -8,
    rollDeg: -4,
    headStability: 0.46,
    hrBpm: 98,
    hrvMs: 22,
    gazeSpread: 0.68,
    saccadeSpeed: 0.78,
    blinkRate: 28,
    blinkDurationMs: 108,
    perclosPct: 6.5,
    pitchHz: 245,
    pitchVar: 0.74,
    jitterPct: 2.85,
    shimmerPct: 7.4,
    hnrDb: 10.6,
    speakingRate: 5.4,
    pauseRatio: 0.18,
    rms: 0.68,
    centroid: 2550,
    zcr: 0.56,
    dwellMs: 64,
    flightMs: 95,
    wpm: 84,
    rhythmIrr: 0.74,
    backspaceRate: 0.18,
    rollover: 0.14,
    hesitations: 4,
    burstLen: 7,
    undoCount: 3,
    mouseSpeed: 1240,
    jerk: 0.81,
    straightness: 0.44,
    flips: 8.6,
    scrollThrash: 14,
    hoverHesitationMs: 620,
    overshoots: 4,
    subPeaks: 3.9,
    microLabel: { code: 'AU23+4', label: 'Lip Clench Stress Flash', emotion: 'Stressed / Anxious' },
  },
  joy: {
    valence: 0.82,
    arousal: 0.58,
    stress: 0.14,
    aus: {
      AU1_InnerBrowRaise: 0.18,
      AU2_OuterBrowRaise: 0.22,
      AU4_BrowLowerer: 0.04,
      AU5_UpperLidRaise: 0.25,
      AU6_CheekRaiser: 0.74,
      AU9_NoseWrinkler: 0.05,
      AU12_LipCornerPuller: 0.84,
      AU15_LipCornerDepressor: 0.02,
      AU23_LipPressClench: 0.05,
      AU26_JawDrop: 0.24,
    },
    asymmetry: 0.08,
    pitchDeg: 4,
    yawDeg: 3,
    rollDeg: 5,
    headStability: 0.78,
    hrBpm: 76,
    hrvMs: 56,
    gazeSpread: 0.26,
    saccadeSpeed: 0.38,
    blinkRate: 17,
    blinkDurationMs: 145,
    perclosPct: 4.8,
    pitchHz: 220,
    pitchVar: 0.34,
    jitterPct: 0.92,
    shimmerPct: 3.1,
    hnrDb: 18.8,
    speakingRate: 4.3,
    pauseRatio: 0.26,
    rms: 0.62,
    centroid: 1950,
    zcr: 0.24,
    dwellMs: 86,
    flightMs: 118,
    wpm: 74,
    rhythmIrr: 0.22,
    backspaceRate: 0.04,
    rollover: 0.52,
    hesitations: 1,
    burstLen: 22,
    undoCount: 0,
    mouseSpeed: 680,
    jerk: 0.21,
    straightness: 0.84,
    flips: 2.3,
    scrollThrash: 2,
    hoverHesitationMs: 140,
    overshoots: 1,
    subPeaks: 1.4,
    microLabel: { code: 'AU6+12', label: 'Duchenne Joy Flash', emotion: 'Joy / Engaged' },
  },
  frustrated: {
    valence: -0.76,
    arousal: 0.64,
    stress: 0.79,
    aus: {
      AU1_InnerBrowRaise: 0.14,
      AU2_OuterBrowRaise: 0.08,
      AU4_BrowLowerer: 0.82,
      AU5_UpperLidRaise: 0.36,
      AU6_CheekRaiser: 0.22,
      AU9_NoseWrinkler: 0.64,
      AU12_LipCornerPuller: 0.04,
      AU15_LipCornerDepressor: 0.52,
      AU23_LipPressClench: 0.78,
      AU26_JawDrop: 0.26,
    },
    asymmetry: 0.42,
    pitchDeg: -6,
    yawDeg: 6,
    rollDeg: -5,
    headStability: 0.52,
    hrBpm: 94,
    hrvMs: 25,
    gazeSpread: 0.52,
    saccadeSpeed: 0.66,
    blinkRate: 24,
    blinkDurationMs: 115,
    perclosPct: 5.5,
    pitchHz: 195,
    pitchVar: 0.68,
    jitterPct: 2.45,
    shimmerPct: 8.1,
    hnrDb: 9.2,
    speakingRate: 4.9,
    pauseRatio: 0.21,
    rms: 0.82,
    centroid: 2780,
    zcr: 0.66,
    dwellMs: 138,
    flightMs: 112,
    wpm: 68,
    rhythmIrr: 0.68,
    backspaceRate: 0.22,
    rollover: 0.16,
    hesitations: 3,
    burstLen: 6,
    undoCount: 4,
    mouseSpeed: 1360,
    jerk: 0.88,
    straightness: 0.38,
    flips: 9.8,
    scrollThrash: 18,
    hoverHesitationMs: 480,
    overshoots: 5,
    subPeaks: 4.3,
    microLabel: { code: 'AU4+9', label: 'Glabellar Anger Flash', emotion: 'Frustrated / Angry' },
  },
  fatigued: {
    valence: -0.45,
    arousal: -0.68,
    stress: 0.38,
    aus: {
      AU1_InnerBrowRaise: 0.32,
      AU2_OuterBrowRaise: 0.06,
      AU4_BrowLowerer: 0.24,
      AU5_UpperLidRaise: 0.04,
      AU6_CheekRaiser: 0.06,
      AU9_NoseWrinkler: 0.08,
      AU12_LipCornerPuller: 0.05,
      AU15_LipCornerDepressor: 0.58,
      AU23_LipPressClench: 0.14,
      AU26_JawDrop: 0.12,
    },
    asymmetry: 0.14,
    pitchDeg: -16,
    yawDeg: -4,
    rollDeg: 8,
    headStability: 0.64,
    hrBpm: 61,
    hrvMs: 44,
    gazeSpread: 0.34,
    saccadeSpeed: 0.14,
    blinkRate: 9,
    blinkDurationMs: 365,
    perclosPct: 24.5,
    pitchHz: 112,
    pitchVar: 0.14,
    jitterPct: 1.15,
    shimmerPct: 4.6,
    hnrDb: 12.4,
    speakingRate: 2.1,
    pauseRatio: 0.58,
    rms: 0.16,
    centroid: 740,
    zcr: 0.14,
    dwellMs: 162,
    flightMs: 310,
    wpm: 28,
    rhythmIrr: 0.44,
    backspaceRate: 0.11,
    rollover: 0.09,
    hesitations: 5,
    burstLen: 10,
    undoCount: 1,
    mouseSpeed: 190,
    jerk: 0.26,
    straightness: 0.64,
    flips: 1.9,
    scrollThrash: 2,
    hoverHesitationMs: 920,
    overshoots: 2,
    subPeaks: 2.7,
    microLabel: { code: 'AU15', label: 'Lip Corner Droop', emotion: 'Fatigued / Sad' },
  },
};

export class BiosignalSimulator {
  private gazeTrail: Array<{ x: number; y: number }> = [];
  private mouseTrail: Array<{ x: number; y: number; speed: number }> = [];
  private microEvents: MicroExpressionEvent[] = [];
  private lastMicroAt = 0;
  private eventSeq = 0;
  private phase = 0;

  reset() {
    this.gazeTrail = [];
    this.mouseTrail = [];
    this.microEvents = [];
  }

  step(preset: SimulatorPreset, now: number): {
    microExpression: MicroExpressionMetrics;
    eyeGaze: EyeGazeMetrics;
    voice: VoiceMetrics;
    keyboard: KeyboardMetrics;
    mouse: MouseMetrics;
  } {
    this.phase += 0.14;
    const p = PROFILES[preset];
    const jitter = (scale: number) =>
      (Math.sin(this.phase * 1.7 + Math.random() * 0.4) * 0.5 + (Math.random() - 0.5)) * scale;

    // 1. Micro-Expressions + Head Pose + rPPG Heart Rate / HRV
    const aus: ActionUnits = {
      AU1_InnerBrowRaise: clamp01(p.aus.AU1_InnerBrowRaise + jitter(0.08)),
      AU2_OuterBrowRaise: clamp01(p.aus.AU2_OuterBrowRaise + jitter(0.06)),
      AU4_BrowLowerer: clamp01(p.aus.AU4_BrowLowerer + jitter(0.09)),
      AU5_UpperLidRaise: clamp01(p.aus.AU5_UpperLidRaise + jitter(0.07)),
      AU6_CheekRaiser: clamp01(p.aus.AU6_CheekRaiser + jitter(0.07)),
      AU9_NoseWrinkler: clamp01(p.aus.AU9_NoseWrinkler + jitter(0.07)),
      AU12_LipCornerPuller: clamp01(p.aus.AU12_LipCornerPuller + jitter(0.08)),
      AU15_LipCornerDepressor: clamp01(p.aus.AU15_LipCornerDepressor + jitter(0.08)),
      AU23_LipPressClench: clamp01(p.aus.AU23_LipPressClench + jitter(0.08)),
      AU26_JawDrop: clamp01(p.aus.AU26_JawDrop + jitter(0.06)),
    };

    if (now - this.lastMicroAt > 3600 && Math.random() < 0.25) {
      this.lastMicroAt = now;
      this.eventSeq++;
      this.microEvents.unshift({
        id: `sim-me-${this.eventSeq}`,
        timestamp: now,
        durationMs: Math.round(85 + Math.random() * 210),
        actionUnit: p.microLabel.code,
        label: p.microLabel.label,
        intensity: Number((0.45 + Math.random() * 0.45).toFixed(2)),
        inferredEmotion: p.microLabel.emotion,
      });
      if (this.microEvents.length > 8) this.microEvents.pop();
    }

    const dominantPair = (Object.entries(aus) as Array<[keyof ActionUnits, number]>).sort(
      (a, b) => b[1] - a[1]
    )[0];

    const hrBpm = Math.round(clamp(p.hrBpm + jitter(6), 52, 136));
    const hrvMs = Math.round(clamp(p.hrvMs + jitter(7), 14, 98));
    const ppgFreq = (hrBpm / 60) * 0.42;
    const ppgWaveform: number[] = [];
    for (let i = 0; i < 48; i++) {
      // Synthesize systolic + dicrotic notch PPG pulse shape
      const t = i * ppgFreq + this.phase * 1.4;
      const pulse = Math.sin(t) * 0.72 + Math.sin(t * 2 + 0.8) * 0.28;
      ppgWaveform.push(clamp(pulse + (Math.random() - 0.5) * 0.08, -1, 1));
    }

    const microExpression: MicroExpressionMetrics = {
      actionUnits: aus,
      dominantAU: dominantPair[0].replace(/_/g, ' '),
      microEvents: [...this.microEvents],
      facialTension: Number(
        clamp01(
          0.35 * aus.AU4_BrowLowerer +
            0.25 * aus.AU23_LipPressClench +
            0.2 * aus.AU9_NoseWrinkler +
            0.2 * aus.AU15_LipCornerDepressor
        ).toFixed(2)
      ),
      smileScore: Number(
        clamp01(0.65 * aus.AU12_LipCornerPuller + 0.35 * aus.AU6_CheekRaiser).toFixed(2)
      ),
      facialAsymmetry: Number(clamp01(p.asymmetry + jitter(0.06)).toFixed(2)),
      headPose: {
        pitchDeg: Math.round(p.pitchDeg + jitter(4)),
        yawDeg: Math.round(p.yawDeg + jitter(5)),
        rollDeg: Math.round(p.rollDeg + jitter(3)),
        headStability: Number(clamp01(p.headStability + jitter(0.06)).toFixed(2)),
      },
      rppg: {
        heartRateBpm: hrBpm,
        hrvRmssdMs: hrvMs,
        signalQuality: 0.88,
        ppgWaveform,
      },
      affect: {
        valence: clamp(p.valence + jitter(0.1), -1, 1),
        arousal: clamp(p.arousal + jitter(0.1), -1, 1),
        stress: clamp01(p.stress + jitter(0.08)),
        confidence: 0.9,
        active: true,
        source: 'simulated',
      },
    };

    // 2. Eye Gaze + PERCLOS + Blink Duration
    const gazeX = clamp(
      Math.sin(this.phase * (0.7 + p.saccadeSpeed * 2.2)) * p.gazeSpread + jitter(0.18),
      -0.95,
      0.95
    );
    const gazeY = clamp(
      (preset === 'fatigued' ? 0.35 : 0) +
        Math.cos(this.phase * (0.5 + p.saccadeSpeed * 1.9)) * p.gazeSpread +
        jitter(0.14),
      -0.95,
      0.95
    );
    this.gazeTrail.push({ x: gazeX, y: gazeY });
    if (this.gazeTrail.length > 34) this.gazeTrail.shift();

    const eyeGaze: EyeGazeMetrics = {
      gazeX: Number(gazeX.toFixed(2)),
      gazeY: Number(gazeY.toFixed(2)),
      fixationStability: Number(clamp01(1 - p.gazeSpread + jitter(0.08)).toFixed(2)),
      saccadeVelocity: Number(clamp01(p.saccadeSpeed + jitter(0.1)).toFixed(2)),
      blinkRateBpm: Math.max(4, Math.round(p.blinkRate + jitter(4))),
      blinkDurationMs: Math.round(clamp(p.blinkDurationMs + jitter(30), 80, 520)),
      perclosPct: Number(clamp(p.perclosPct + jitter(2.5), 1, 45).toFixed(1)),
      eyeAspectRatio: Number(
        clamp(preset === 'fatigued' ? 0.2 : 0.29 + jitter(0.03), 0.14, 0.38).toFixed(2)
      ),
      gazeEntropy: Number(clamp01(p.gazeSpread + jitter(0.09)).toFixed(2)),
      gazeTrail: [...this.gazeTrail],
      affect: {
        valence: clamp(p.valence * 0.8 + jitter(0.12), -1, 1),
        arousal: clamp(p.arousal * 0.95 + jitter(0.12), -1, 1),
        stress: clamp01(p.stress + jitter(0.09)),
        confidence: 0.82,
        active: true,
        source: 'simulated',
      },
    };

    // 3. Voice / SER + 13 MFCCs + Jitter/Shimmer/HNR/Speaking Rate
    const waveform: number[] = [];
    for (let i = 0; i < 64; i++) {
      const freq = 0.25 + (p.pitchHz / 260) * 0.45;
      const harmonic =
        Math.sin(i * freq + this.phase * 2.5) * 0.65 +
        Math.sin(i * freq * 2.1 + this.phase * 4.1) * 0.35;
      const envelope = Math.sin((i / 63) * Math.PI);
      waveform.push(
        clamp(harmonic * envelope * (0.25 + p.rms * 0.95) + (Math.random() - 0.5) * p.zcr * 0.25, -1, 1)
      );
    }
    const spectrum: number[] = [];
    const peakBin = Math.floor(clamp((p.centroid / 3500) * 24, 2, 26));
    for (let i = 0; i < 32; i++) {
      const dist = Math.abs(i - peakBin);
      const base = Math.exp(-(dist * dist) / 28) * (0.35 + p.rms * 0.7);
      spectrum.push(clamp01(base + Math.random() * 0.12));
    }
    const mfccs: number[] = Array.from({ length: 13 }, (_, idx) => {
      const base =
        idx === 0
          ? p.rms * 1.4 - 0.6
          : Math.sin((idx + 1) * 0.85 + p.centroid / 900) * (0.35 + p.stress * 0.45);
      return Number(clamp(base + jitter(0.12), -1, 1).toFixed(2));
    });

    const voice: VoiceMetrics = {
      rmsEnergy: Number(clamp01(p.rms + jitter(0.1)).toFixed(2)),
      pitchHz: Math.round(Math.max(85, p.pitchHz + jitter(24))),
      pitchVariability: Number(clamp01(p.pitchVar + jitter(0.08)).toFixed(2)),
      jitterPct: Number(clamp(p.jitterPct + jitter(0.35), 0.2, 6).toFixed(2)),
      shimmerPct: Number(clamp(p.shimmerPct + jitter(0.8), 0.8, 15).toFixed(2)),
      hnrDb: Number(clamp(p.hnrDb + jitter(1.6), 4, 26).toFixed(1)),
      spectralCentroidHz: Math.round(Math.max(400, p.centroid + jitter(220))),
      zeroCrossingRate: Number(clamp01(p.zcr + jitter(0.06)).toFixed(2)),
      voicedRatio: Number(clamp01(1 - p.pauseRatio + jitter(0.08)).toFixed(2)),
      speakingRateSps: Number(clamp(p.speakingRate + jitter(0.5), 1, 7).toFixed(1)),
      pauseRatio: Number(clamp01(p.pauseRatio + jitter(0.08)).toFixed(2)),
      mfccs,
      waveform,
      spectrum,
      affect: {
        valence: clamp(p.valence + jitter(0.14), -1, 1),
        arousal: clamp(p.arousal + jitter(0.12), -1, 1),
        stress: clamp01(p.stress + jitter(0.1)),
        confidence: 0.85,
        active: true,
        source: 'simulated',
      },
    };

    // 4. Keyboard + Rollover, Hesitations, Burst Length, Undo
    const keyboard: KeyboardMetrics = {
      dwellTimeMs: Math.round(Math.max(40, p.dwellMs + jitter(16))),
      flightTimeMs: Math.round(Math.max(55, p.flightMs + jitter(24))),
      typingSpeedWpm: Math.max(12, Math.round(p.wpm + jitter(10))),
      rhythmIrregularity: Number(clamp01(p.rhythmIrr + jitter(0.08)).toFixed(2)),
      backspaceRate: Number(clamp01(p.backspaceRate + jitter(0.03)).toFixed(3)),
      rolloverRatio: Number(clamp01(p.rollover + jitter(0.07)).toFixed(2)),
      hesitationPauses: Math.max(0, Math.round(p.hesitations + jitter(1.2))),
      meanBurstLength: Math.max(3, Math.round(p.burstLen + jitter(3))),
      undoCount: Math.max(0, Math.round(p.undoCount + jitter(0.8))),
      keystrokesWindow: 48,
      affect: {
        valence: clamp(p.valence * 0.85 + jitter(0.12), -1, 1),
        arousal: clamp(p.arousal * 0.85 + jitter(0.12), -1, 1),
        stress: clamp01(p.stress + jitter(0.09)),
        confidence: 0.78,
        active: true,
        source: 'simulated',
      },
    };

    // 5. Mouse Kinematics + Scroll Thrash, Hover Hesitation, Overshoots, Sub-movements
    const mx = clamp01(
      0.5 + Math.sin(this.phase * (0.45 + p.jerk * 1.4)) * 0.34 + jitter(p.jerk * 0.12)
    );
    const my = clamp01(
      0.5 + Math.cos(this.phase * (0.35 + p.jerk * 1.6)) * 0.32 + jitter(p.jerk * 0.12)
    );
    const spd = Math.max(40, p.mouseSpeed + jitter(180));
    this.mouseTrail.push({ x: mx, y: my, speed: clamp01(spd / 1600) });
    if (this.mouseTrail.length > 65) this.mouseTrail.shift();

    const mouse: MouseMetrics = {
      velocityPxS: Math.round(spd),
      accelerationPxS2: Math.round(spd * (1.8 + p.jerk * 2.5)),
      jerkIndex: Number(clamp01(p.jerk + jitter(0.08)).toFixed(2)),
      pathStraightness: Number(clamp01(p.straightness + jitter(0.08)).toFixed(2)),
      directionFlipsPerSec: Number(Math.max(0.4, p.flips + jitter(1.4)).toFixed(1)),
      clickDwellMs: Math.round(85 + p.stress * 45 + jitter(12)),
      clicksPerMin: Math.round(12 + p.arousal * 14 + p.stress * 18),
      scrollThrashPerMin: Math.max(0, Math.round(p.scrollThrash + jitter(3))),
      hoverHesitationMs: Math.round(Math.max(60, p.hoverHesitationMs + jitter(80))),
      overshootCount: Math.max(0, Math.round(p.overshoots + jitter(1.2))),
      subMovementPeaks: Number(Math.max(1, p.subPeaks + jitter(0.5)).toFixed(1)),
      trail: [...this.mouseTrail],
      affect: {
        valence: clamp(p.valence * 0.75 + jitter(0.14), -1, 1),
        arousal: clamp(p.arousal * 0.85 + jitter(0.12), -1, 1),
        stress: clamp01(p.stress + jitter(0.1)),
        confidence: 0.72,
        active: true,
        source: 'simulated',
      },
    };

    return { microExpression, eyeGaze, voice, keyboard, mouse };
  }
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function clamp01(v: number) {
  return clamp(v, 0, 1);
}
