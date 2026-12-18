export type EmotionLabel =
  | 'Calm / Flow'
  | 'Joy / Engaged'
  | 'Stressed / Anxious'
  | 'Frustrated / Angry'
  | 'Fatigued / Sad'
  | 'Alert / Surprised';

export const EMOTION_LABELS: EmotionLabel[] = [
  'Calm / Flow',
  'Joy / Engaged',
  'Stressed / Anxious',
  'Frustrated / Angry',
  'Fatigued / Sad',
  'Alert / Surprised',
];

export const EMOTION_COLORS: Record<EmotionLabel, string> = {
  'Calm / Flow': '#34d399',
  'Joy / Engaged': '#22d3ee',
  'Stressed / Anxious': '#fbbf24',
  'Frustrated / Angry': '#fb7185',
  'Fatigued / Sad': '#818cf8',
  'Alert / Surprised': '#f472b6',
};

export type SimulatorPreset =
  | 'calm'
  | 'stress'
  | 'joy'
  | 'frustrated'
  | 'fatigued';

export interface ModalityAffectEstimate {
  valence: number; // -1 to +1
  arousal: number; // -1 to +1
  stress: number; // 0 to 1
  confidence: number; // 0 to 1
  active: boolean;
  source: 'live' | 'simulated' | 'off';
}

export interface MicroExpressionEvent {
  id: string;
  timestamp: number;
  durationMs: number; // Micro-expressions: 40-333ms (Li et al., IEEE TAC 2022)
  actionUnit: string;
  label: string;
  intensity: number; // 0 to 1
  inferredEmotion: EmotionLabel;
}

export interface ActionUnits {
  AU1_InnerBrowRaise: number;
  AU2_OuterBrowRaise: number;
  AU4_BrowLowerer: number;
  AU5_UpperLidRaise: number;
  AU6_CheekRaiser: number;
  AU9_NoseWrinkler: number;
  AU12_LipCornerPuller: number;
  AU15_LipCornerDepressor: number;
  AU23_LipPressClench: number;
  AU26_JawDrop: number;
}

export interface HeadPoseMetrics {
  pitchDeg: number; // nod up/down
  yawDeg: number; // turn left/right
  rollDeg: number; // tilt
  headStability: number; // 0 to 1
}

export interface RppgMetrics {
  heartRateBpm: number; // 50-140 BPM
  hrvRmssdMs: number; // 15-100 ms (lower = higher sympathetic stress)
  signalQuality: number; // 0 to 1
  ppgWaveform: number[]; // 48 normalized samples (-1 to 1)
}

export interface MicroExpressionMetrics {
  actionUnits: ActionUnits;
  dominantAU: string;
  microEvents: MicroExpressionEvent[];
  facialTension: number; // 0 to 1
  smileScore: number; // 0 to 1
  facialAsymmetry: number; // 0 to 1 (left/right delta)
  headPose: HeadPoseMetrics;
  rppg: RppgMetrics;
  affect: ModalityAffectEstimate;
}

export interface EyeGazeMetrics {
  gazeX: number; // -1 (left) to +1 (right)
  gazeY: number; // -1 (up) to +1 (down)
  fixationStability: number; // 0 to 1
  saccadeVelocity: number; // 0 to 1
  blinkRateBpm: number;
  blinkDurationMs: number; // mean ms per blink (>300ms = fatigue)
  perclosPct: number; // % time eyes >80% closed (0-100)
  eyeAspectRatio: number;
  gazeEntropy: number; // 0 to 1
  gazeTrail: Array<{ x: number; y: number }>;
  affect: ModalityAffectEstimate;
}

export interface VoiceMetrics {
  rmsEnergy: number; // 0 to 1
  pitchHz: number; // 75-400 Hz
  pitchVariability: number; // 0 to 1
  jitterPct: number; // cycle-to-cycle F0 perturbation %
  shimmerPct: number; // amplitude perturbation %
  hnrDb: number; // Harmonics-to-Noise Ratio (dB)
  spectralCentroidHz: number;
  zeroCrossingRate: number; // 0 to 1
  voicedRatio: number; // 0 to 1
  speakingRateSps: number; // syllables/sec proxy
  pauseRatio: number; // 0 to 1
  mfccs: number[]; // 13 normalized MFCC coefficients (-1 to 1)
  waveform: number[]; // 64 samples
  spectrum: number[]; // 32 bins
  affect: ModalityAffectEstimate;
}

export interface KeyboardMetrics {
  dwellTimeMs: number;
  flightTimeMs: number;
  typingSpeedWpm: number;
  rhythmIrregularity: number; // CV 0 to 1
  backspaceRate: number; // 0 to 1
  rolloverRatio: number; // 0 to 1 (key overlap fluency)
  hesitationPauses: number; // pauses >1.5s in window
  meanBurstLength: number; // chars typed between pauses/corrections
  undoCount: number; // Ctrl+Z / Cmd+Z clusters in window
  keystrokesWindow: number;
  affect: ModalityAffectEstimate;
}

export interface MouseMetrics {
  velocityPxS: number;
  accelerationPxS2: number;
  jerkIndex: number; // 0 to 1
  pathStraightness: number; // 0 to 1
  directionFlipsPerSec: number;
  clickDwellMs: number;
  clicksPerMin: number;
  scrollThrashPerMin: number; // rapid up/down wheel reversals
  hoverHesitationMs: number; // pre-click stationary dwell
  overshootCount: number; // target overshoot reversals in window
  subMovementPeaks: number; // avg velocity peaks per stroke
  trail: Array<{ x: number; y: number; speed: number }>;
  affect: ModalityAffectEstimate;
}

export interface BaselineProfile {
  calibratedAt: number;
  sampleCount: number;
  means: number[];
  stds: number[];
  restingStressMean: number;
  restingStressStd: number;
  restingHrBpm: number;
}

export interface LatencyStats {
  lastMs: number;
  p50Ms: number;
  p95Ms: number;
  hz: number;
}

export interface FusedEmotionState {
  timestamp: number;
  primaryEmotion: EmotionLabel;
  confidence: number; // 0 to 1
  valence: number; // -1 to 1
  arousal: number; // -1 to 1
  stressIndex: number; // 0 to 100
  cognitiveLoad: number; // 0 to 100
  crossModalIncongruence: number; // 0 to 100 (disagreement across active sensors)
  baselineStressZScore: number | null; // null if uncalibrated
  probabilities: Record<EmotionLabel, number>;
  modelUsed: 'literature-fusion' | 'personalized-mlp';
  modalityWeights: {
    microExpression: number;
    eyeGaze: number;
    voice: number;
    keyboard: number;
    mouse: number;
  };
  featureVector: number[]; // 26 normalized multimodal features
}

export interface TimelinePoint {
  timestamp: number;
  valence: number;
  arousal: number;
  stressIndex: number;
  incongruence: number;
}

export interface TrainingSample {
  id: string;
  label: EmotionLabel;
  features: number[];
  timestamp: number;
}

export interface ValidationReport {
  trainCount: number;
  testCount: number;
  trainAccuracy: number;
  testAccuracy: number;
  macroF1: number;
  overfitGap: number; // trainAccuracy - testAccuracy
  precisionByClass: Record<EmotionLabel, number>;
  recallByClass: Record<EmotionLabel, number>;
  confusionMatrix: number[][]; // [actual][predicted] 6x6
  lossHistory: number[];
}

export interface ResearchPaper {
  id: string;
  title: string;
  authors: string;
  year: number;
  venue: string;
  modality: 'Eye Gaze' | 'Micro-Expressions' | 'Voice / SER' | 'Keyboard' | 'Mouse' | 'Multimodal Fusion';
  algorithms: string[];
  featuresUsed: string[];
  keyFindings: string;
  doiOrUrl: string;
}

export interface WebLibraryEntry {
  name: string;
  npmPackage: string;
  modalities: string[];
  runtime: string;
  modelsSupported: string;
  latencyProfile: string;
  bestFor: string;
  limitations: string;
}

// --- User Accounts & Semester Project Tracker (Vibecoding-Style Kanban) ---

export type UserRole = 'instructor' | 'student';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  cohort: string; // e.g., "SQ-2027-A"
  passwordHash: string; // SHA-256 hex digest
  createdAt: number;
  tutorialCompleted: boolean;
}

export type KanbanStatus = 'backlog' | 'in_progress' | 'qa_review' | 'completed';
export type IsoQualityTag =
  | 'Usability'
  | 'Reliability'
  | 'Performance'
  | 'Privacy / Security'
  | 'ML Quality'
  | 'Maintainability';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface BiosignalSessionSnapshot {
  id: string;
  capturedAt: number;
  capturedBy: string;
  primaryEmotion: EmotionLabel;
  stressIndex: number;
  cognitiveLoad: number;
  incongruence: number;
  heartRateBpm: number;
  hrvRmssdMs: number;
  perclosPct: number;
  scrollThrashPerMin: number;
  backspaceRatePct: number;
  p95LatencyMs: number;
  modelUsed: 'literature-fusion' | 'personalized-mlp';
  notes: string;
}

export interface TrackerCard {
  id: string;
  ownerId: string;
  ownerName: string;
  title: string;
  weekLabel: string; // e.g., "Week 3"
  status: KanbanStatus;
  priority: 'high' | 'medium' | 'low';
  isoTag: IsoQualityTag;
  hypothesis: string;
  checklist: ChecklistItem[];
  sessions: BiosignalSessionSnapshot[];
  createdAt: number;
  updatedAt: number;
}

export interface SessionMetadataInput {
  testName: string;
  groupName: string;
  participantCode: string;
  linkedCardId: string | null;
  notes: string;
}

export interface RecordedTestSession {
  id: string;
  ownerId: string;
  ownerName: string;
  testName: string;
  groupName: string;
  participantCode: string;
  linkedCardId: string | null;
  notes: string;
  startedAt: number;
  endedAt: number;
  durationSec: number;
  sampleCount: number;
  dominantEmotion: EmotionLabel;
  avgStress: number;
  peakStress: number;
  avgCognitiveLoad: number;
  avgIncongruence: number;
  avgValence: number;
  avgArousal: number;
  avgHrBpm: number;
  avgHrvMs: number;
  avgPerclosPct: number;
  avgScrollThrash: number;
  avgBackspacePct: number;
  p95LatencyMs: number;
  modelUsed: 'literature-fusion' | 'personalized-mlp';
}
