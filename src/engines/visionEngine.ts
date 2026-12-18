import {
  ActionUnits,
  EmotionLabel,
  EyeGazeMetrics,
  HeadPoseMetrics,
  MicroExpressionEvent,
  MicroExpressionMetrics,
  RppgMetrics,
} from '../types/biosignals';

type FaceLandmarkerInstance = {
  detectForVideo: (
    video: HTMLVideoElement,
    timestampMs: number
  ) => {
    faceLandmarks?: Array<Array<{ x: number; y: number; z: number }>>;
    faceBlendshapes?: Array<{
      categories: Array<{ categoryName: string; score: number }>;
    }>;
    facialTransformationMatrixes?: Array<{
      data: number[] | Float32Array;
    }>;
  };
  close: () => void;
};

interface AuTransientTracker {
  active: boolean;
  startAt: number;
  peakValue: number;
}

export interface VisionFrameOutput {
  microExpression: MicroExpressionMetrics;
  eyeGaze: EyeGazeMetrics;
  landmarks: Array<{ x: number; y: number; z: number }> | null;
}

const DEFAULT_AUS: ActionUnits = {
  AU1_InnerBrowRaise: 0,
  AU2_OuterBrowRaise: 0,
  AU4_BrowLowerer: 0,
  AU5_UpperLidRaise: 0,
  AU6_CheekRaiser: 0,
  AU9_NoseWrinkler: 0,
  AU12_LipCornerPuller: 0,
  AU15_LipCornerDepressor: 0,
  AU23_LipPressClench: 0,
  AU26_JawDrop: 0,
};

/**
 * Real-time client-side Computer Vision engine powered by @mediapipe/tasks-vision
 * FaceLandmarker (478 3D landmarks + iris tracking + 52 ARKit blendshapes + 4x4 Head Pose matrix).
 *
 * Implements:
 * 1. Iris Eye Gaze vector, fixation stability, saccades, EAR, PERCLOS & Blink Duration
 * 2. FACS Action Units (incl. AU23/AU24 lip press & asymmetry) + 40-333ms Micro-Expression Spotting
 * 3. Head Pose (Pitch, Yaw, Roll & Stability)
 * 4. Remote PPG (rPPG) forehead green-channel Heart Rate (BPM) & HRV (RMSSD ms)
 */
export class WebcamVisionEngine {
  private landmarker: FaceLandmarkerInstance | null = null;
  private stream: MediaStream | null = null;
  private videoEl: HTMLVideoElement | null = null;
  private rppgCanvas: HTMLCanvasElement | null = null;
  private rppgCtx: CanvasRenderingContext2D | null = null;
  private ready = false;
  private loading = false;
  private lastVideoTime = -1;

  // Temporal tracking buffers
  private gazeHistory: Array<{ x: number; y: number; t: number }> = [];
  private blinkRecords: Array<{ t: number; durationMs: number }> = [];
  private eyeClosedSamples: Array<{ t: number; closed: boolean }> = [];
  private eyeClosed = false;
  private eyeClosedAt = 0;

  private poseHistory: Array<{ pitch: number; yaw: number; roll: number; t: number }> = [];
  private rppgBuffer: Array<{ t: number; g: number }> = [];
  private lastHrBpm = 72;
  private lastHrvMs = 48;

  private microEvents: MicroExpressionEvent[] = [];
  private auTrackers: Record<string, AuTransientTracker> = {};
  private baselineAus: Record<string, number> = {};
  private eventCounter = 0;

  async start(videoEl: HTMLVideoElement): Promise<void> {
    if (this.loading || this.ready) return;
    this.loading = true;
    this.videoEl = videoEl;

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Webcam API is unavailable in this browser context.');
      }

      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
        audio: false,
      });

      videoEl.srcObject = this.stream;
      await videoEl.play();

      // Offscreen 96x72 canvas for low-overhead forehead green-channel rPPG sampling
      this.rppgCanvas = document.createElement('canvas');
      this.rppgCanvas.width = 96;
      this.rppgCanvas.height = 72;
      this.rppgCtx = this.rppgCanvas.getContext('2d', { willReadFrequently: true });

      const vision = await import('@mediapipe/tasks-vision');
      const filesetResolver = await vision.FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm'
      );

      const createLandmarker = async (delegate: 'GPU' | 'CPU') =>
        (await vision.FaceLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
            delegate,
          },
          runningMode: 'VIDEO',
          numFaces: 1,
          outputFaceBlendshapes: true,
          outputFacialTransformationMatrixes: true,
        })) as unknown as FaceLandmarkerInstance;

      try {
        this.landmarker = await createLandmarker('GPU');
      } catch {
        this.landmarker = await createLandmarker('CPU');
      }

      this.ready = true;
    } catch (err) {
      this.stop();
      throw err;
    } finally {
      this.loading = false;
    }
  }

  stop() {
    this.ready = false;
    this.loading = false;
    if (this.landmarker) {
      try {
        this.landmarker.close();
      } catch {
        // ignore close errors
      }
      this.landmarker = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.videoEl) {
      this.videoEl.srcObject = null;
      this.videoEl = null;
    }
    this.rppgCanvas = null;
    this.rppgCtx = null;
    this.rppgBuffer = [];
    this.lastVideoTime = -1;
  }

  isActive() {
    return this.ready;
  }

  processFrame(): VisionFrameOutput | null {
    if (!this.ready || !this.landmarker || !this.videoEl) return null;
    if (this.videoEl.readyState < 2) return null;

    const now = performance.now();
    if (this.videoEl.currentTime === this.lastVideoTime) return null;
    this.lastVideoTime = this.videoEl.currentTime;

    const res = this.landmarker.detectForVideo(this.videoEl, now);
    const landmarks = res.faceLandmarks?.[0] ?? null;
    const blendshapes = res.faceBlendshapes?.[0]?.categories ?? [];
    const matrix = res.facialTransformationMatrixes?.[0]?.data ?? null;

    if (!landmarks || landmarks.length < 468) {
      return {
        landmarks: null,
        microExpression: this.emptyMicroMetrics(true),
        eyeGaze: this.emptyGazeMetrics(true),
      };
    }

    const bs = new Map<string, number>();
    for (const c of blendshapes) {
      bs.set(c.categoryName, c.score);
    }

    // --- 1. Extract FACS Action Units (including AU23/AU24 lip press & asymmetry) ---
    const smileL = bs.get('mouthSmileLeft') ?? 0;
    const smileR = bs.get('mouthSmileRight') ?? 0;
    const browDownL = bs.get('browDownLeft') ?? 0;
    const browDownR = bs.get('browDownRight') ?? 0;
    const lipPress = avg(bs.get('mouthPressLeft') ?? 0, bs.get('mouthPressRight') ?? 0);

    const actionUnits: ActionUnits = {
      AU1_InnerBrowRaise: bs.get('browInnerUp') ?? 0,
      AU2_OuterBrowRaise: avg(bs.get('browOuterUpLeft') ?? 0, bs.get('browOuterUpRight') ?? 0),
      AU4_BrowLowerer: avg(browDownL, browDownR),
      AU5_UpperLidRaise: avg(bs.get('eyeWideLeft') ?? 0, bs.get('eyeWideRight') ?? 0),
      AU6_CheekRaiser: avg(bs.get('cheekSquintLeft') ?? 0, bs.get('cheekSquintRight') ?? 0),
      AU9_NoseWrinkler: avg(bs.get('noseSneerLeft') ?? 0, bs.get('noseSneerRight') ?? 0),
      AU12_LipCornerPuller: avg(smileL, smileR),
      AU15_LipCornerDepressor: avg(bs.get('mouthFrownLeft') ?? 0, bs.get('mouthFrownRight') ?? 0),
      AU23_LipPressClench: clamp01(lipPress * 0.8 + (bs.get('mouthPucker') ?? 0) * 0.25),
      AU26_JawDrop: bs.get('jawOpen') ?? 0,
    };

    const facialAsymmetry = clamp01(
      Math.abs(smileL - smileR) * 1.4 + Math.abs(browDownL - browDownR) * 1.2
    );

    // --- 2. Head Pose Dynamics from 4x4 Facial Transformation Matrix ---
    const headPose = this.extractHeadPose(matrix, now);

    // --- 3. Forehead Green-Channel rPPG Heart Rate & HRV ---
    const rppg = this.sampleRppg(landmarks, now);

    // --- 4. Spot Micro-Expressions (40-333 ms rapid involuntary bursts) ---
    this.updateMicroExpressionSpotter(actionUnits, now);

    const auEntries = Object.entries(actionUnits) as Array<[keyof ActionUnits, number]>;
    auEntries.sort((a, b) => b[1] - a[1]);
    const dominantAU = auEntries[0][1] > 0.14 ? formatAuName(auEntries[0][0]) : 'Neutral Baseline';

    const smileScore = clamp01(
      0.65 * actionUnits.AU12_LipCornerPuller + 0.35 * actionUnits.AU6_CheekRaiser
    );
    const facialTension = clamp01(
      0.35 * actionUnits.AU4_BrowLowerer +
        0.22 * actionUnits.AU23_LipPressClench +
        0.18 * actionUnits.AU9_NoseWrinkler +
        0.15 * actionUnits.AU15_LipCornerDepressor +
        0.1 * actionUnits.AU5_UpperLidRaise
    );

    const hrvStress = rppg.signalQuality > 0.35 ? clamp01(1 - (rppg.hrvRmssdMs - 20) / 55) : 0.35;
    const recentMicroBoost = this.microEvents.filter((e) => now - e.timestamp < 5000).length * 0.12;
    const faceStress = clamp01(facialTension * 0.72 + hrvStress * 0.2 + recentMicroBoost);
    const faceValence = clamp(
      smileScore * 1.2 -
        actionUnits.AU4_BrowLowerer * 0.75 -
        actionUnits.AU23_LipPressClench * 0.45 -
        actionUnits.AU15_LipCornerDepressor * 0.85 -
        actionUnits.AU9_NoseWrinkler * 0.55 -
        facialAsymmetry * 0.25,
      -1,
      1
    );
    const faceArousal = clamp(
      actionUnits.AU5_UpperLidRaise * 0.8 +
        actionUnits.AU26_JawDrop * 0.55 +
        actionUnits.AU4_BrowLowerer * 0.5 +
        actionUnits.AU23_LipPressClench * 0.35 +
        smileScore * 0.35 -
        0.35,
      -1,
      1
    );

    // --- 5. Iris Eye Gaze, PERCLOS & Blink Duration ---
    const hasIris = landmarks.length >= 474;
    let gazeX: number;
    let gazeY: number;

    if (hasIris) {
      const lOuter = landmarks[33];
      const lInner = landmarks[133];
      const lTop = landmarks[159];
      const lBot = landmarks[145];
      const lIris = landmarks[468];

      const rInner = landmarks[362];
      const rOuter = landmarks[263];
      const rTop = landmarks[386];
      const rBot = landmarks[374];
      const rIris = landmarks[473];

      const lX = ((lIris.x - lOuter.x) / Math.max(0.001, lInner.x - lOuter.x)) * 2 - 1;
      const rX = ((rIris.x - rInner.x) / Math.max(0.001, rOuter.x - rInner.x)) * 2 - 1;
      const lY = ((lIris.y - lTop.y) / Math.max(0.001, lBot.y - lTop.y)) * 2 - 1;
      const rY = ((rIris.y - rTop.y) / Math.max(0.001, rBot.y - rTop.y)) * 2 - 1;

      gazeX = clamp(-((lX + rX) / 2) * 1.8, -1, 1);
      gazeY = clamp(((lY + rY) / 2) * 1.8, -1, 1);
    } else {
      const lookOut = avg(bs.get('eyeLookOutLeft') ?? 0, bs.get('eyeLookInRight') ?? 0);
      const lookIn = avg(bs.get('eyeLookInLeft') ?? 0, bs.get('eyeLookOutRight') ?? 0);
      const lookUp = avg(bs.get('eyeLookUpLeft') ?? 0, bs.get('eyeLookUpRight') ?? 0);
      const lookDown = avg(bs.get('eyeLookDownLeft') ?? 0, bs.get('eyeLookDownRight') ?? 0);
      gazeX = clamp(lookIn - lookOut, -1, 1);
      gazeY = clamp(lookDown - lookUp, -1, 1);
    }

    const leftEar =
      dist2D(landmarks[159], landmarks[145]) / Math.max(0.001, dist2D(landmarks[33], landmarks[133]));
    const rightEar =
      dist2D(landmarks[386], landmarks[374]) / Math.max(0.001, dist2D(landmarks[362], landmarks[263]));
    const ear = avg(leftEar, rightEar);
    const blinkScore = avg(bs.get('eyeBlinkLeft') ?? 0, bs.get('eyeBlinkRight') ?? 0);

    const isBlinkingNow = ear < 0.17 || blinkScore > 0.58;
    if (isBlinkingNow && !this.eyeClosed) {
      this.eyeClosed = true;
      this.eyeClosedAt = now;
    } else if (!isBlinkingNow && this.eyeClosed) {
      this.eyeClosed = false;
      const dur = Math.max(60, Math.min(1200, now - this.eyeClosedAt));
      this.blinkRecords.push({ t: now, durationMs: dur });
    }

    const minuteCutoff = now - 60000;
    while (this.blinkRecords.length > 0 && this.blinkRecords[0].t < minuteCutoff) {
      this.blinkRecords.shift();
    }
    this.eyeClosedSamples.push({ t: now, closed: isBlinkingNow || blinkScore > 0.72 });
    while (this.eyeClosedSamples.length > 0 && this.eyeClosedSamples[0].t < minuteCutoff) {
      this.eyeClosedSamples.shift();
    }

    const blinkRateBpm = this.blinkRecords.length;
    const blinkDurationMs =
      this.blinkRecords.length > 0
        ? Math.round(
            this.blinkRecords.reduce((a, b) => a + b.durationMs, 0) / this.blinkRecords.length
          )
        : 165;
    const closedFrames = this.eyeClosedSamples.filter((s) => s.closed).length;
    const perclosPct = Number(
      ((closedFrames / Math.max(1, this.eyeClosedSamples.length)) * 100).toFixed(1)
    );

    this.gazeHistory.push({ x: gazeX, y: gazeY, t: now });
    const gazeCutoff = now - 6000;
    while (this.gazeHistory.length > 0 && this.gazeHistory[0].t < gazeCutoff) {
      this.gazeHistory.shift();
    }

    let saccadeSum = 0;
    let saccadeCount = 0;
    let meanX = 0;
    let meanY = 0;
    for (let i = 0; i < this.gazeHistory.length; i++) {
      meanX += this.gazeHistory[i].x;
      meanY += this.gazeHistory[i].y;
      if (i > 0) {
        const dt = Math.max(0.016, (this.gazeHistory[i].t - this.gazeHistory[i - 1].t) / 1000);
        const step = Math.hypot(
          this.gazeHistory[i].x - this.gazeHistory[i - 1].x,
          this.gazeHistory[i].y - this.gazeHistory[i - 1].y
        );
        saccadeSum += step / dt;
        saccadeCount++;
      }
    }
    const count = Math.max(1, this.gazeHistory.length);
    meanX /= count;
    meanY /= count;
    const dispersion = Math.sqrt(
      this.gazeHistory.reduce((acc, p) => acc + (p.x - meanX) ** 2 + (p.y - meanY) ** 2, 0) / count
    );

    const saccadeVelocity = clamp01(saccadeCount > 0 ? saccadeSum / saccadeCount / 4.5 : 0);
    const gazeEntropy = clamp01(dispersion * 1.7);
    const fixationStability = clamp01(1 - gazeEntropy);

    const blinkStress = clamp01(Math.abs(blinkRateBpm - 15) / 18);
    const fatigueFactor = clamp01(perclosPct / 22 + Math.max(0, blinkDurationMs - 240) / 350);
    const gazeStress = clamp01(0.4 * saccadeVelocity + 0.35 * gazeEntropy + 0.25 * blinkStress);
    const gazeArousal = clamp(
      saccadeVelocity * 1.05 + gazeEntropy * 0.5 - fatigueFactor * 0.85 - 0.45,
      -1,
      1
    );
    const gazeValence = clamp(
      0.3 * fixationStability - 0.5 * gazeStress - fatigueFactor * 0.35 - (gazeY > 0.35 ? 0.25 : 0),
      -1,
      1
    );

    return {
      landmarks,
      microExpression: {
        actionUnits,
        dominantAU,
        microEvents: [...this.microEvents],
        facialTension: Number(facialTension.toFixed(2)),
        smileScore: Number(smileScore.toFixed(2)),
        facialAsymmetry: Number(facialAsymmetry.toFixed(2)),
        headPose,
        rppg,
        affect: {
          valence: faceValence,
          arousal: faceArousal,
          stress: faceStress,
          confidence: 0.92,
          active: true,
          source: 'live',
        },
      },
      eyeGaze: {
        gazeX: Number(gazeX.toFixed(2)),
        gazeY: Number(gazeY.toFixed(2)),
        fixationStability: Number(fixationStability.toFixed(2)),
        saccadeVelocity: Number(saccadeVelocity.toFixed(2)),
        blinkRateBpm,
        blinkDurationMs,
        perclosPct,
        eyeAspectRatio: Number(ear.toFixed(2)),
        gazeEntropy: Number(gazeEntropy.toFixed(2)),
        gazeTrail: this.gazeHistory.slice(-36).map((p) => ({ x: p.x, y: p.y })),
        affect: {
          valence: gazeValence,
          arousal: gazeArousal,
          stress: gazeStress,
          confidence: 0.84,
          active: true,
          source: 'live',
        },
      },
    };
  }

  private extractHeadPose(matrix: number[] | Float32Array | null, now: number): HeadPoseMetrics {
    if (!matrix || matrix.length < 16) {
      return { pitchDeg: 0, yawDeg: 0, rollDeg: 0, headStability: 0.9 };
    }
    // Column-major 4x4 transformation matrix -> Euler angles in degrees
    const r00 = matrix[0];
    const r10 = matrix[1];
    const r20 = matrix[2];
    const r21 = matrix[6];
    const r22 = matrix[10];

    const pitchDeg = Math.round((Math.atan2(r21, r22) * 180) / Math.PI);
    const yawDeg = Math.round((Math.atan2(-r20, Math.hypot(r21, r22)) * 180) / Math.PI);
    const rollDeg = Math.round((Math.atan2(r10, r00) * 180) / Math.PI);

    this.poseHistory.push({ pitch: pitchDeg, yaw: yawDeg, roll: rollDeg, t: now });
    while (this.poseHistory.length > 0 && this.poseHistory[0].t < now - 5000) {
      this.poseHistory.shift();
    }

    let motion = 0;
    for (let i = 1; i < this.poseHistory.length; i++) {
      motion +=
        Math.abs(this.poseHistory[i].pitch - this.poseHistory[i - 1].pitch) +
        Math.abs(this.poseHistory[i].yaw - this.poseHistory[i - 1].yaw);
    }
    const avgMotion = this.poseHistory.length > 1 ? motion / (this.poseHistory.length - 1) : 0;
    const headStability = Number(clamp01(1 - avgMotion / 4.5).toFixed(2));

    return { pitchDeg, yawDeg, rollDeg, headStability };
  }

  /**
   * Remote Photoplethysmography (rPPG) using forehead ROI green-channel pulse extraction.
   */
  private sampleRppg(landmarks: Array<{ x: number; y: number; z: number }>, now: number): RppgMetrics {
    if (!this.rppgCtx || !this.rppgCanvas || !this.videoEl) {
      return {
        heartRateBpm: this.lastHrBpm,
        hrvRmssdMs: this.lastHrvMs,
        signalQuality: 0,
        ppgWaveform: new Array(48).fill(0),
      };
    }

    const w = this.rppgCanvas.width;
    const h = this.rppgCanvas.height;
    this.rppgCtx.drawImage(this.videoEl, 0, 0, w, h);

    // Forehead landmark 10 (top center) & 151 (glabella/mid-forehead)
    const fh = landmarks[151] ?? landmarks[10];
    const rx = Math.max(2, Math.min(w - 14, Math.floor(fh.x * w - 6)));
    const ry = Math.max(2, Math.min(h - 10, Math.floor(fh.y * h - 4)));

    const img = this.rppgCtx.getImageData(rx, ry, 12, 8).data;
    let gSum = 0;
    const pxCount = img.length / 4;
    for (let i = 0; i < img.length; i += 4) {
      gSum += img[i + 1]; // Green channel has strongest hemoglobin absorption contrast
    }
    const gMean = gSum / Math.max(1, pxCount);
    this.rppgBuffer.push({ t: now, g: gMean });

    const cutoff = now - 11000;
    while (this.rppgBuffer.length > 0 && this.rppgBuffer[0].t < cutoff) {
      this.rppgBuffer.shift();
    }

    if (this.rppgBuffer.length < 36) {
      return {
        heartRateBpm: this.lastHrBpm,
        hrvRmssdMs: this.lastHrvMs,
        signalQuality: Number(clamp01(this.rppgBuffer.length / 45).toFixed(2)),
        ppgWaveform: new Array(48).fill(0),
      };
    }

    // Detrend (subtract moving mean) + smooth
    const vals = this.rppgBuffer.map((b) => b.g);
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const detrended = vals.map((v) => v - mean);
    const smoothed = detrended.map((_, i) => {
      const a = detrended[Math.max(0, i - 1)];
      const b = detrended[i];
      const c = detrended[Math.min(detrended.length - 1, i + 1)];
      return (a + 2 * b + c) / 4;
    });

    const maxAbs = Math.max(0.05, ...smoothed.map((v) => Math.abs(v)));
    const normSig = smoothed.map((v) => clamp(v / maxAbs, -1, 1));

    // Systolic peak detection with physiological refractory guard (420ms..1300ms => 46..142 BPM)
    const peakTimes: number[] = [];
    for (let i = 2; i < normSig.length - 2; i++) {
      if (
        normSig[i] > 0.25 &&
        normSig[i] > normSig[i - 1] &&
        normSig[i] >= normSig[i + 1]
      ) {
        const pt = this.rppgBuffer[i].t;
        if (peakTimes.length === 0 || pt - peakTimes[peakTimes.length - 1] > 420) {
          peakTimes.push(pt);
        }
      }
    }

    const ibis: number[] = [];
    for (let i = 1; i < peakTimes.length; i++) {
      const dt = peakTimes[i] - peakTimes[i - 1];
      if (dt >= 420 && dt <= 1250) ibis.push(dt);
    }

    let signalQuality = 0.25;
    if (ibis.length >= 3) {
      const meanIbi = ibis.reduce((a, b) => a + b, 0) / ibis.length;
      const bpm = clamp(60000 / meanIbi, 52, 138);
      this.lastHrBpm = Math.round(this.lastHrBpm * 0.7 + bpm * 0.3);

      let sqDiff = 0;
      for (let i = 1; i < ibis.length; i++) {
        sqDiff += (ibis[i] - ibis[i - 1]) ** 2;
      }
      const rmssd = clamp(Math.sqrt(sqDiff / Math.max(1, ibis.length - 1)), 14, 110);
      this.lastHrvMs = Math.round(this.lastHrvMs * 0.7 + rmssd * 0.3);
      signalQuality = clamp01(0.45 + ibis.length * 0.08);
    }

    const waveform = normSig.slice(-48);
    while (waveform.length < 48) waveform.unshift(0);

    return {
      heartRateBpm: this.lastHrBpm,
      hrvRmssdMs: this.lastHrvMs,
      signalQuality: Number(signalQuality.toFixed(2)),
      ppgWaveform: waveform,
    };
  }

  private updateMicroExpressionSpotter(aus: ActionUnits, now: number) {
    const monitored: Array<{
      key: keyof ActionUnits;
      code: string;
      label: string;
      emotion: EmotionLabel;
    }> = [
      { key: 'AU4_BrowLowerer', code: 'AU4', label: 'Brow Furrow Flash', emotion: 'Frustrated / Angry' },
      { key: 'AU23_LipPressClench', code: 'AU23', label: 'Lip Press Tension', emotion: 'Stressed / Anxious' },
      { key: 'AU1_InnerBrowRaise', code: 'AU1', label: 'Inner Brow Distress', emotion: 'Stressed / Anxious' },
      { key: 'AU12_LipCornerPuller', code: 'AU12', label: 'Micro-Smile Twitch', emotion: 'Joy / Engaged' },
      { key: 'AU15_LipCornerDepressor', code: 'AU15', label: 'Lip Depressor Flash', emotion: 'Fatigued / Sad' },
      { key: 'AU9_NoseWrinkler', code: 'AU9', label: 'Nose Wrinkle Flash', emotion: 'Frustrated / Angry' },
      { key: 'AU5_UpperLidRaise', code: 'AU5', label: 'Startle Lid Widening', emotion: 'Alert / Surprised' },
    ];

    for (const item of monitored) {
      const val = aus[item.key];
      const prevBase = this.baselineAus[item.key] ?? val;
      this.baselineAus[item.key] = prevBase * 0.94 + val * 0.06;
      const delta = val - this.baselineAus[item.key];

      const tracker = this.auTrackers[item.key] ?? {
        active: false,
        startAt: 0,
        peakValue: 0,
      };

      if (!tracker.active && delta > 0.14) {
        tracker.active = true;
        tracker.startAt = now;
        tracker.peakValue = val;
      } else if (tracker.active) {
        tracker.peakValue = Math.max(tracker.peakValue, val);
        const duration = now - tracker.startAt;
        if (delta < 0.06 || duration > 420) {
          if (duration >= 40 && duration <= 360 && tracker.peakValue > 0.22) {
            this.eventCounter++;
            this.microEvents.unshift({
              id: `me-${this.eventCounter}`,
              timestamp: now,
              durationMs: Math.round(duration),
              actionUnit: item.code,
              label: item.label,
              intensity: Number(tracker.peakValue.toFixed(2)),
              inferredEmotion: item.emotion,
            });
            if (this.microEvents.length > 10) {
              this.microEvents.pop();
            }
          }
          tracker.active = false;
        }
      }
      this.auTrackers[item.key] = tracker;
    }
  }

  private emptyMicroMetrics(active: boolean): MicroExpressionMetrics {
    return {
      actionUnits: { ...DEFAULT_AUS },
      dominantAU: active ? 'Searching for face...' : 'Camera Off',
      microEvents: [...this.microEvents],
      facialTension: 0,
      smileScore: 0,
      facialAsymmetry: 0,
      headPose: { pitchDeg: 0, yawDeg: 0, rollDeg: 0, headStability: 1 },
      rppg: { heartRateBpm: 0, hrvRmssdMs: 0, signalQuality: 0, ppgWaveform: new Array(48).fill(0) },
      affect: {
        valence: 0,
        arousal: 0,
        stress: 0.2,
        confidence: 0,
        active,
        source: active ? 'live' : 'off',
      },
    };
  }

  private emptyGazeMetrics(active: boolean): EyeGazeMetrics {
    return {
      gazeX: 0,
      gazeY: 0,
      fixationStability: 0.5,
      saccadeVelocity: 0,
      blinkRateBpm: 0,
      blinkDurationMs: 0,
      perclosPct: 0,
      eyeAspectRatio: 0.28,
      gazeEntropy: 0,
      gazeTrail: [],
      affect: {
        valence: 0,
        arousal: 0,
        stress: 0.2,
        confidence: 0,
        active,
        source: active ? 'live' : 'off',
      },
    };
  }
}

function avg(a: number, b: number) {
  return (a + b) / 2;
}

function dist2D(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function clamp01(v: number) {
  return clamp(v, 0, 1);
}

function formatAuName(key: keyof ActionUnits): string {
  const map: Record<keyof ActionUnits, string> = {
    AU1_InnerBrowRaise: 'AU1 Inner Brow Raise',
    AU2_OuterBrowRaise: 'AU2 Outer Brow Raise',
    AU4_BrowLowerer: 'AU4 Brow Lowerer',
    AU5_UpperLidRaise: 'AU5 Upper Lid Raise',
    AU6_CheekRaiser: 'AU6 Cheek Raiser',
    AU9_NoseWrinkler: 'AU9 Nose Wrinkler',
    AU12_LipCornerPuller: 'AU12 Lip Corner Pull',
    AU15_LipCornerDepressor: 'AU15 Lip Depressor',
    AU23_LipPressClench: 'AU23 Lip Press / Clench',
    AU26_JawDrop: 'AU26 Jaw Drop',
  };
  return map[key];
}
