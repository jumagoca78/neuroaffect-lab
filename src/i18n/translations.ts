import { EmotionLabel, IsoQualityTag, KanbanStatus, SimulatorPreset } from '../types/biosignals';

export type LanguageCode = 'en' | 'es' | 'de';

export const LANGUAGE_META: Record<LanguageCode, { label: string; nativeName: string; short: string }> = {
  en: { label: 'English', nativeName: 'English', short: 'EN' },
  es: { label: 'Spanish', nativeName: 'Español', short: 'ES' },
  de: { label: 'German', nativeName: 'Deutsch', short: 'DE' },
};

export interface TourStepTranslation {
  title: string;
  badge: string;
  summary: string;
  bullets: string[];
  ctaLabel?: string;
}

export interface TranslationBundle {
  // Brand & Nav
  appTitle: string;
  appSubtitle: string;
  navLive: string;
  navCalibration: string;
  navTracker: string;
  navResearch: string;
  guideBtn: string;
  exportJsonBtn: string;
  themeClear: string;
  themeDark: string;
  roleInstructor: string;
  roleStudent: string;

  // Control Strip
  modeLabel: string;
  modeHybrid: string;
  modeLiveOnly: string;
  trackingActive: string;
  trackingPaused: string;
  startSessionBtn: string;
  stopSaveSessionBtn: string;
  recordingLabel: string;
  enableKeyboard: string;
  enableMouse: string;
  sessionModalTag: string;
  sessionModalTitle: string;
  sessionTestName: string;
  sessionTestNamePh: string;
  sessionGroupName: string;
  sessionGroupNamePh: string;
  sessionParticipant: string;
  sessionLinkedCard: string;
  sessionNoCard: string;
  sessionNotes: string;
  sessionNotesPh: string;
  sessionStartSubmit: string;
  kanbanViewTab: string;
  groupedSessionsTab: string;
  groupComparisonTitle: string;
  sessionsWord: string;
  avgStressCol: string;
  peakStressCol: string;
  avgLoadCol: string;
  durationCol: string;
  participantCol: string;
  emotionCol: string;
  exportSessionsCsv: string;
  exportSciReport: string;
  litInterpretationTitle: string;
  abLiteratureTitle: string;
  qaRecommendationsTitle: string;
  noSessionsYet: string;
  presetLabel: string;
  presets: Record<SimulatorPreset, string>;
  calibrateBaseline: string;
  recordingBaseline: string;
  baselineReady: string;
  recalibrate: string;
  restLabel: string;
  localLabel: string;

  // Emotions
  emotions: Record<EmotionLabel, string>;
  emotionsShort: Record<EmotionLabel, string>;

  // Hero Cards
  fusionLateTag: string;
  fusionMlpTag: string;
  confLabel: string;
  stressIndex: string;
  cognitiveLoad: string;
  incongruence: string;
  vsRest: string;
  circumplexTag: string;
  circumplexTitle: string;
  highArousal: string;
  lowArousal: string;
  negVal: string;
  posVal: string;
  quadStress: string;
  quadJoy: string;
  quadFatigue: string;
  quadCalm: string;
  legendFace: string;
  legendGaze: string;
  legendVoice: string;
  legendKey: string;
  legendMouse: string;
  timelineTag: string;
  timelineTitle: string;
  valenceScale: string;
  arousalScale: string;
  activeFusionWeights: string;

  // Sources
  sourceLive: string;
  sourceSimulated: string;
  sourceOff: string;

  // Vision Card
  visionTag: string;
  visionTitle: string;
  enableCam: string;
  loadingLabel: string;
  camPlaceholder: string;
  rppgPulse: string;
  spottedMicroTitle: string;
  spottedMicroEmpty: string;
  poseLabel: string;
  stabilityLabel: string;
  asymLabel: string;
  aus: {
    AU4: string;
    AU23: string;
    AU12: string;
    AU6: string;
    AU1: string;
    AU15: string;
  };

  // Gaze Card
  gazeTag: string;
  gazeTitle: string;
  fixationStab: string;
  saccadeVel: string;
  perclosLabel: string;
  blinkRate: string;
  blinkDur: string;
  gazeEntropy: string;
  gazeVector: string;

  // Voice Card
  voiceTag: string;
  voiceTitle: string;
  enableMic: string;
  pitchF0: string;
  jitterShim: string;
  hnrClarity: string;
  speakRate: string;
  pauseRatio: string;
  centroidLabel: string;
  voicedLabel: string;

  // Keyboard Card
  keyboardTag: string;
  keyboardTitle: string;
  typingPlaceholder: string;
  keystrokesWindow: string;
  clearBtn: string;
  dwellFlight: string;
  speedWpm: string;
  rolloverLabel: string;
  backspacePct: string;
  pausesOver15: string;
  burstUndo: string;
  rhythmIrreg: string;
  stressProxy: string;

  // Mouse Card
  mouseTag: string;
  mouseTitle: string;
  mouseCanvasHint: string;
  jerkTremor: string;
  scrollThrash: string;
  pathEffic: string;
  hoverHesit: string;
  overshootsLabel: string;
  subPeaks: string;
  flipsLabel: string;
  dwellLabel: string;
  resetBtn: string;

  // Calibration Lab
  calTag: string;
  calTitle: string;
  litFusionBtn: string;
  persMlpBtn: string;
  untrainedLabel: string;
  calDescPrefix: string;
  calDescSplit: string;
  calDescMatrix: string;
  calDescMacro: string;
  calDescOverfit: string;
  calDescLatency: string;
  captureSnapshot: string;
  seedBalanced: string;
  seedImbalanced: string;
  trainValidate: string;
  samplesWord: string;
  trainAccLabel: string;
  testAccLabel: string;
  macroF1Label: string;
  overfitGapLabel: string;
  lossMatrixTitle: string;
  finalLossLabel: string;
  overfitWarn: string;
  healthyGen: string;
  actualPredHeader: string;
  precRecHeader: string;
  calEmptyHint: string;
  liveFeatureVectorTitle: string;
  featureNames: string[];

  // Semester Tracker
  trackerTag: string;
  trackerTitle: string;
  allCohort: string;
  myTests: string;
  exportCsv: string;
  newCardBtn: string;
  kpiCompletion: string;
  kpiSignedOff: string;
  kpiLoggedRuns: string;
  kpiMeanStress: string;
  kpiMeanLoad: string;
  allFilter: string;
  isoTags: Record<IsoQualityTag, string>;
  columns: Record<KanbanStatus, string>;
  priorities: Record<'high' | 'medium' | 'low', string>;
  formTestTitle: string;
  formTestTitlePh: string;
  formWeek: string;
  formIsoAttr: string;
  formHypothesis: string;
  formHypothesisPh: string;
  formChecklist: string;
  priorityPrefix: string;
  cancelBtn: string;
  addToBacklog: string;
  dropCardHere: string;
  ownerLabel: string;
  checklistLabel: string;
  attachLiveSnapshot: string;
  runsSingular: string;
  runsPlural: string;

  // Tutorial Modal
  tutorialWelcomePrefix: string;
  tutorialWelcomeSuffix: string;
  skipTour: string;
  backBtn: string;
  nextBtn: string;
  finishTour: string;
  tourSteps: TourStepTranslation[];

  // Account Modal
  accountTag: string;
  accountTitle: string;
  profilesTab: string;
  signInTab: string;
  createAccountTab: string;
  baselineCalibrated: string;
  noBaseline: string;
  mlSamplesLabel: string;
  testCardsLabel: string;
  activeLabel: string;
  switchBtn: string;
  backupLabel: string;
  exportBackupBtn: string;
  restoreJsonBtn: string;
  demoCredsHint: string;
  emailLabel: string;
  passwordLabel: string;
  signInBtn: string;
  fullNameLabel: string;
  roleLabel: string;
  roleOptionStudent: string;
  roleOptionInstructor: string;
  cohortLabel: string;
  passwordHashHint: string;
  createSwitchBtn: string;

  // Research Tab
  researchEvidenceTag: string;
  researchPapersTitle: string;
  algorithmsHeading: string;
  featuresHeading: string;
  doiReference: string;
  webStackTag: string;
  webStackTitle: string;
  tblLibrary: string;
  tblModalities: string;
  tblRuntime: string;
  tblModels: string;
  tblLatency: string;
  tblStrengths: string;
  limitPrefix: string;
  archTag: string;
  archTitle: string;
  archSteps: Array<{ num: string; title: string; body: string }>;
  researchModalities: Record<
    'All' | 'Eye Gaze' | 'Micro-Expressions' | 'Voice / SER' | 'Keyboard' | 'Mouse' | 'Multimodal Fusion',
    string
  >;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    appTitle: 'NeuroAffect Lab',
    appSubtitle: '5-Modality Biosignal Affect Classifier & Software Quality Test Suite',
    navLive: 'Live Classifier',
    navCalibration: 'ML Calibration',
    navTracker: 'Semester Tracker',
    navResearch: 'Papers & Stack',
    guideBtn: 'Guide',
    exportJsonBtn: 'JSON',
    themeClear: 'Clear',
    themeDark: 'Dark',
    roleInstructor: 'Instructor',
    roleStudent: 'Student',

    modeLabel: 'Mode:',
    modeHybrid: 'Hybrid (Live + Sim)',
    modeLiveOnly: 'Live Hardware Only',
    trackingActive: 'Tracking ON',
    trackingPaused: 'Tracking Paused',
    startSessionBtn: 'Start Test Session',
    stopSaveSessionBtn: 'Stop & Save',
    recordingLabel: 'REC',
    enableKeyboard: 'Enable Keys',
    enableMouse: 'Enable Mouse',
    sessionModalTag: 'Structured Usability & QA Experiment',
    sessionModalTitle: 'Start New Grouped Test Session',
    sessionTestName: 'Test / Task Name',
    sessionTestNamePh: 'Task 1: Checkout Form Validation',
    sessionGroupName: 'Group / Condition (for A/B Grouping)',
    sessionGroupNamePh: 'Group A · Clean UI',
    sessionParticipant: 'Participant Code (anonymized)',
    sessionLinkedCard: 'Link to Semester Tracker Card (optional)',
    sessionNoCard: 'None (save to Grouped Sessions only)',
    sessionNotes: 'Test Notes / Context',
    sessionNotesPh: 'Browser, task instructions, or UI defects under evaluation…',
    sessionStartSubmit: 'Start Recording Session',
    kanbanViewTab: 'Kanban Board',
    groupedSessionsTab: 'Grouped Sessions',
    groupComparisonTitle: 'Group / Condition A/B Comparison',
    sessionsWord: 'sessions',
    avgStressCol: 'Avg Stress',
    peakStressCol: 'Peak Stress',
    avgLoadCol: 'Avg Load',
    durationCol: 'Duration',
    participantCol: 'Participant',
    emotionCol: 'Dominant Emotion',
    exportSessionsCsv: 'Export Sessions CSV',
    exportSciReport: 'Scientific Report (.md)',
    litInterpretationTitle: 'Literature-Backed Session Interpretation',
    abLiteratureTitle: 'A/B Evidence Summary (Peer-Reviewed Literature)',
    qaRecommendationsTitle: 'ISO/IEC 25010 QA Recommendations',
    noSessionsYet: 'No recorded sessions yet. Click "Start Test Session" in the top bar to record and group a test.',
    presetLabel: 'Preset:',
    presets: {
      calm: 'Calm Flow',
      joy: 'Joyful Engaged',
      stress: 'Acute Stress',
      frustrated: 'Frustrated',
      fatigued: 'Fatigued / Sad',
    },
    calibrateBaseline: 'Calibrate Baseline (10s)',
    recordingBaseline: 'Recording Resting Baseline…',
    baselineReady: 'Baseline Ready',
    recalibrate: 'Recalibrate',
    restLabel: 'Rest',
    localLabel: 'Local',

    emotions: {
      'Calm / Flow': 'Calm / Flow',
      'Joy / Engaged': 'Joy / Engaged',
      'Stressed / Anxious': 'Stressed / Anxious',
      'Frustrated / Angry': 'Frustrated / Angry',
      'Fatigued / Sad': 'Fatigued / Sad',
      'Alert / Surprised': 'Alert / Surprised',
    },
    emotionsShort: {
      'Calm / Flow': 'Calm',
      'Joy / Engaged': 'Joy',
      'Stressed / Anxious': 'Stress',
      'Frustrated / Angry': 'Frust',
      'Fatigued / Sad': 'Fatig',
      'Alert / Surprised': 'Alert',
    },

    fusionLateTag: 'Confidence-Weighted Late Fusion',
    fusionMlpTag: 'Personalized 26-D MLP',
    confLabel: 'Conf',
    stressIndex: 'Stress Index',
    cognitiveLoad: 'Cognitive Load',
    incongruence: 'Incongruence',
    vsRest: 'vs rest',
    circumplexTag: "Russell's Circumplex",
    circumplexTitle: 'Valence × Arousal Space',
    highArousal: 'HIGH AROUSAL (+)',
    lowArousal: 'LOW AROUSAL (−)',
    negVal: '−Val',
    posVal: '+Val',
    quadStress: 'Stressed / Angry',
    quadJoy: 'Joy / Engaged',
    quadFatigue: 'Fatigued / Sad',
    quadCalm: 'Calm / Flow',
    legendFace: 'Face',
    legendGaze: 'Gaze',
    legendVoice: 'Voice',
    legendKey: 'Key',
    legendMouse: 'Mouse',
    timelineTag: 'Continuous Stream',
    timelineTitle: 'Multimodal Affect Timeline',
    valenceScale: 'Valence (0–100)',
    arousalScale: 'Arousal (0–100)',
    activeFusionWeights: 'Active Fusion Weights',

    sourceLive: 'live',
    sourceSimulated: 'simulated',
    sourceOff: 'off',

    visionTag: 'FACS + rPPG + Head Pose',
    visionTitle: 'Micro-Expressions & Pulse',
    enableCam: 'Enable Cam',
    loadingLabel: 'Loading…',
    camPlaceholder: 'Enable Webcam for MediaPipe 478-pt FaceMesh, rPPG Pulse & Head Pose',
    rppgPulse: 'rPPG Pulse',
    spottedMicroTitle: 'Spotted Micro-Expressions (40–333 ms)',
    spottedMicroEmpty: 'Monitoring rapid onset–apex–offset facial transients…',
    poseLabel: 'Pose',
    stabilityLabel: 'Stability',
    asymLabel: 'Asym',
    aus: {
      AU4: 'AU4 Brow Lower',
      AU23: 'AU23 Lip Press',
      AU12: 'AU12 Lip Smile',
      AU6: 'AU6 Cheek Raise',
      AU1: 'AU1 Inner Brow',
      AU15: 'AU15 Lip Frown',
    },

    gazeTag: 'Iris · PERCLOS · Blinks',
    gazeTitle: 'Webcam Eye Gaze',
    fixationStab: 'Fixation Stab.',
    saccadeVel: 'Saccade Vel.',
    perclosLabel: 'PERCLOS',
    blinkRate: 'Blink Rate',
    blinkDur: 'Blink Dur.',
    gazeEntropy: 'Gaze Entropy',
    gazeVector: 'Gaze',

    voiceTag: 'Web Audio SER · MFCC-13',
    voiceTitle: 'Voice Emotion',
    enableMic: 'Enable Mic',
    pitchF0: 'Pitch (F0)',
    jitterShim: 'Jitter / Shim',
    hnrClarity: 'HNR Clarity',
    speakRate: 'Speak Rate',
    pauseRatio: 'Pause Ratio',
    centroidLabel: 'Centroid',
    voicedLabel: 'Voiced',

    keyboardTag: 'Keystroke Biometrics',
    keyboardTitle: 'Keyboard Dynamics',
    typingPlaceholder:
      'Type naturally (or test Backspace / Ctrl+Z) to stream live dwell, rollover fluency, hesitation pauses, and burst length…',
    keystrokesWindow: 'keystrokes in 25s window',
    clearBtn: 'Clear',
    dwellFlight: 'Dwell / Flight',
    speedWpm: 'Speed (WPM)',
    rolloverLabel: 'Rollover',
    backspacePct: 'Backspace %',
    pausesOver15: 'Pauses >1.5s',
    burstUndo: 'Burst / Undo',
    rhythmIrreg: 'Rhythm irregularity (CV)',
    stressProxy: 'Stress proxy',

    mouseTag: 'MouStress + Scroll Thrash',
    mouseTitle: 'Mouse Movement',
    mouseCanvasHint: 'Move mouse or scroll anywhere to track kinematics',
    jerkTremor: 'Jerk / Tremor',
    scrollThrash: 'Scroll Thrash',
    pathEffic: 'Path Effic.',
    hoverHesit: 'Hover Hesit.',
    overshootsLabel: 'Overshoots',
    subPeaks: 'Sub-Peaks',
    flipsLabel: 'Flips',
    dwellLabel: 'Dwell',
    resetBtn: 'Reset',

    calTag: 'In-Browser 26-D MLP · Stratified Train/Test Validation',
    calTitle: 'ML Calibration Lab & Quality Diagnostics',
    litFusionBtn: 'Literature Fusion',
    persMlpBtn: 'Personalized MLP',
    untrainedLabel: 'Untrained',
    calDescPrefix: 'Trains a client-side 26 → 20 (LeakyReLU) → 6 (Softmax) neural network with an automatic',
    calDescSplit: '75% Train / 25% Held-Out Validation Split',
    calDescMatrix: '6×6 Confusion Matrix',
    calDescMacro: 'Macro-F1',
    calDescOverfit: 'Overfit Gap',
    calDescLatency: 'Live inference latency:',
    captureSnapshot: 'Capture Snapshot as',
    seedBalanced: 'Seed 40 Balanced Samples',
    seedImbalanced: 'Seed Imbalanced QA Demo',
    trainValidate: 'Train & Validate',
    samplesWord: 'samples',
    trainAccLabel: 'Train Accuracy',
    testAccLabel: 'Held-Out Test Acc',
    macroF1Label: 'Macro-F1 Score',
    overfitGapLabel: 'Overfit Gap (Train − Test)',
    lossMatrixTitle: 'Cross-Entropy Loss & 6×6 Confusion Matrix (Held-Out Test)',
    finalLossLabel: 'Final Loss',
    overfitWarn: 'Overfitting / class-imbalance risk detected!',
    healthyGen: 'Healthy generalization on held-out split.',
    actualPredHeader: 'Actual \\ Pred',
    precRecHeader: 'Prec / Rec',
    calEmptyHint:
      'Capture at least 6 samples across 2+ classes (or click Seed 40 Balanced Samples) and press Train & Validate to inspect the loss curve, Macro-F1, and held-out Confusion Matrix.',
    liveFeatureVectorTitle: 'Live 26-D Multimodal Feature Vector (Input Tensor X)',
    featureNames: [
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
    ],

    trackerTag: 'Vibecoding-Style Kanban · Software Quality Semester Board',
    trackerTitle: 'Semester User-Test Progress Tracker',
    allCohort: 'All Cohort',
    myTests: 'My Tests',
    exportCsv: 'Export CSV',
    newCardBtn: 'New User-Test Card',
    kpiCompletion: 'Semester Completion',
    kpiSignedOff: 'Tests Signed Off',
    kpiLoggedRuns: 'Logged Biosignal Runs',
    kpiMeanStress: 'Mean Logged Stress',
    kpiMeanLoad: 'Mean Cognitive Load',
    allFilter: 'All',
    isoTags: {
      Usability: 'Usability',
      Reliability: 'Reliability',
      Performance: 'Performance',
      'Privacy / Security': 'Privacy / Security',
      'ML Quality': 'ML Quality',
      Maintainability: 'Maintainability',
    },
    columns: {
      backlog: 'Backlog / Planned',
      in_progress: 'In Progress / Testing',
      qa_review: 'QA Review / Audit',
      completed: 'Completed / Signed Off',
    },
    priorities: { high: 'high', medium: 'medium', low: 'low' },
    formTestTitle: 'Test Title',
    formTestTitlePh: 'Week 8: Mobile Form Accessibility Stress Test',
    formWeek: 'Week / Sprint',
    formIsoAttr: 'ISO/IEC 25010 Quality Attribute',
    formHypothesis: 'Test Hypothesis / Quality Goal',
    formHypothesisPh: 'What quality defect or affective response are you evaluating?',
    formChecklist: 'Acceptance Checklist (one item per line)',
    priorityPrefix: 'Priority:',
    cancelBtn: 'Cancel',
    addToBacklog: 'Add to Backlog',
    dropCardHere: 'Drop a user-test card here',
    ownerLabel: 'Owner',
    checklistLabel: 'Checklist',
    attachLiveSnapshot: 'Attach Live Snapshot',
    runsSingular: 'run',
    runsPlural: 'runs',

    tutorialWelcomePrefix: 'Signed in as',
    tutorialWelcomeSuffix: 'You can reopen this guide anytime from the header.',
    skipTour: 'Skip Tour',
    backBtn: 'Back',
    nextBtn: 'Next',
    finishTour: 'Finish & Start Lab',
    tourSteps: [
      {
        title: 'Welcome to NeuroAffect Lab',
        badge: 'Step 1 of 6 · Overview',
        summary:
          'NeuroAffect Lab is a 100% client-side multimodal biosignal emotion & stress classifier designed for research and Software Quality engineering courses.',
        bullets: [
          'Zero raw video, audio, or keystrokes ever leave your browser — verify it anytime in Chrome DevTools → Network.',
          'Combines 5 live sensor streams into Russell’s Circumplex (Valence × Arousal), Stress Index, Cognitive Load, and Cross-Modal Incongruence.',
          'Starts in Hybrid Mode so you can explore realistic biosignal presets immediately or switch to Live Hardware Only.',
        ],
      },
      {
        title: '5 Upgraded Multimodal Biosignal Streams',
        badge: 'Step 2 of 6 · Sensors & Metrics',
        summary: 'Every peripheral you already own acts as an unobtrusive affective biosignal sensor:',
        bullets: [
          'Webcam Micro-Expressions + rPPG: MediaPipe 478-pt FaceMesh, FACS Action Units (incl. AU23 Lip Clench & Asymmetry), Head Pose (Pitch/Yaw/Roll), and forehead green-channel Heart Rate & HRV (RMSSD).',
          'Webcam Eye Gaze: Iris scanpath, Fixation Stability, Saccade Velocity, Blink Duration (ms), and PERCLOS drowsiness %.',
          'Voice (Web Audio SER): 13-band MFCCs, Pitch F0, Jitter %, Shimmer %, HNR clarity (dB), and Speaking Rate.',
          'Keyboard & Mouse: Dwell/Flight latency, Key Rollover fluency, Hesitation Pauses, Ctrl+Z Undo clusters, Mouse Jerk, Scroll Thrashing, Hover Hesitation, and Target Overshoots.',
        ],
      },
      {
        title: 'Calibrate Your Resting Baseline (Z-Score)',
        badge: 'Step 3 of 6 · Individual Baseline',
        summary:
          'People differ dramatically in resting heart rate, typing speed, and cursor movement (Freihaut & Göritz, 2021).',
        bullets: [
          'Click "Calibrate Baseline (10s)" in the top control strip while sitting calmly to record your personal resting mean and standard deviation.',
          'Once calibrated, the dashboard displays your live Stress Δ Z-Score (e.g., +2.1σ above your personal resting baseline).',
          'Watch the Cross-Modal Incongruence score to detect when one sensor disagrees with others (e.g., polite smile while mouse jerk & errors spike).',
        ],
        ctaLabel: 'Open Live Classifier',
      },
      {
        title: 'ML Calibration Lab & Overfitting Diagnostics',
        badge: 'Step 4 of 6 · ML Quality',
        summary:
          'Train a live 26-feature Neural Network (MLP) in your browser and inspect true Software/ML Quality metrics.',
        bullets: [
          'Capture labeled snapshots of your live signals—or click "Seed 40 Balanced Samples" to test immediately.',
          'Inspect the Stratified 75% Train / 25% Held-Out Test Split, 6×6 Confusion Matrix, Macro-F1, and Overfit Gap warning.',
          'Try "Seed Imbalanced QA Demo" in class to demonstrate how 100% training accuracy can mask poor test generalization!',
        ],
        ctaLabel: 'Jump to ML Calibration Lab',
      },
      {
        title: 'Semester User-Test Kanban Tracker',
        badge: 'Step 5 of 6 · Vibecoding-Style Progress Board',
        summary:
          'Track Software Quality user tests across the entire 16-week semester on a lightweight Kanban board inspired by vibecoding-project-tracker.',
        bullets: [
          'Drag cards across Backlog → In Progress → QA Review → Completed with ISO/IEC 25010 tags and acceptance checklists.',
          'Click "Attach Live Snapshot" on any test card to log your live Stress, HR/HRV, PERCLOS, Scroll Thrashing, and p95 Latency.',
          'Export semester progress and telemetry metrics to CSV or JSON for grading and statistical analysis.',
        ],
        ctaLabel: 'Jump to Semester Tracker',
      },
      {
        title: 'User Accounts & Research Library',
        badge: 'Step 6 of 6 · Ready to Start',
        summary:
          'Each student or instructor gets an isolated local profile storing their resting baseline, ML samples, and tracked user tests.',
        bullets: [
          'Use the top-right Account menu to register new Student or Instructor accounts, or quick-switch between demo roles.',
          'Instructors can filter the Semester Tracker across All Cohort or by individual participant.',
          'Visit the Papers & Stack tab anytime for all 9 peer-reviewed citations and WebGPU/WASM library comparisons.',
        ],
        ctaLabel: 'Explore Research Papers',
      },
    ],

    accountTag: 'Local Auth (SHA-256)',
    accountTitle: 'User Accounts & Classroom Profiles',
    profilesTab: 'Profiles',
    signInTab: 'Sign In',
    createAccountTab: 'Create Account',
    baselineCalibrated: 'Baseline Calibrated',
    noBaseline: 'No Baseline',
    mlSamplesLabel: 'ML samples',
    testCardsLabel: 'test cards',
    activeLabel: 'Active',
    switchBtn: 'Switch',
    backupLabel: 'Classroom Data Backup (Accounts, Baselines, Samples & Kanban Board):',
    exportBackupBtn: 'Export Backup JSON',
    restoreJsonBtn: 'Restore JSON',
    demoCredsHint: 'Demo credentials:',
    emailLabel: 'Email',
    passwordLabel: 'Password',
    signInBtn: 'Sign In',
    fullNameLabel: 'Full Name',
    roleLabel: 'Role',
    roleOptionStudent: 'Student / Participant',
    roleOptionInstructor: 'Instructor / Professor',
    cohortLabel: 'Cohort / Section',
    passwordHashHint: 'Password (stored hashed via Web Crypto SHA-256)',
    createSwitchBtn: 'Create & Switch to Account',

    researchEvidenceTag: 'Peer-Reviewed Evidence',
    researchPapersTitle: 'Scientific Papers Proving ML & Deep Learning Affect Classification',
    algorithmsHeading: 'Algorithms:',
    featuresHeading: 'Biosignal Features:',
    doiReference: 'DOI / Reference',
    webStackTag: 'Client-Side WebGPU / WASM Stack',
    webStackTitle: 'ML & Biosignal Libraries That Run Directly in the Browser',
    tblLibrary: 'Library',
    tblModalities: 'Target Modalities',
    tblRuntime: 'Browser Runtime',
    tblModels: 'Supported Models',
    tblLatency: 'Latency',
    tblStrengths: 'Strengths & Trade-offs',
    limitPrefix: 'Limit:',
    archTag: 'System Architecture',
    archTitle: 'Multimodal Fusion Pipeline Implemented in NeuroAffect Lab',
    archSteps: [
      {
        num: '01',
        title: 'Privacy-First Edge Capture',
        body: 'All 5 biosignal streams (Webcam 478-pt FaceMesh + rPPG + Iris, Web Audio MFCC/Pitch, Keyboard dwell/rollover, Mouse jerk/scroll thrash) run 100% locally in the browser.',
      },
      {
        num: '02',
        title: 'Modality Feature Extraction',
        body: 'Extracts FACS Action Units, 40–333 ms micro-expressions, HR/HRV, PERCLOS, MFCC-13/Jitter/HNR, typing fluency, and mouse sub-movements.',
      },
      {
        num: '03',
        title: 'Confidence-Weighted Late Fusion',
        body: 'Following Poria et al. (2017), each sensor reports dynamic signal quality so missing channels drop to 0% weight while Cross-Modal Incongruence flags sensor conflict.',
      },
      {
        num: '04',
        title: 'Personal MLP & Validation Suite',
        body: 'Concatenates all 26 normalized features for in-browser neural training with stratified 75/25 validation, Confusion Matrix, and resting Z-score baselines.',
      },
    ],
    researchModalities: {
      All: 'All',
      'Eye Gaze': 'Eye Gaze',
      'Micro-Expressions': 'Micro-Expressions',
      'Voice / SER': 'Voice / SER',
      Keyboard: 'Keyboard',
      Mouse: 'Mouse',
      'Multimodal Fusion': 'Multimodal Fusion',
    },
  },

  es: {
    appTitle: 'NeuroAffect Lab',
    appSubtitle: 'Clasificador Multimodal de Bioseñales Afectivas y Suite de Calidad de Software',
    navLive: 'Clasificador en Vivo',
    navCalibration: 'Calibración ML',
    navTracker: 'Seguimiento Semestral',
    navResearch: 'Artículos y Librerías',
    guideBtn: 'Guía',
    exportJsonBtn: 'JSON',
    themeClear: 'Claro',
    themeDark: 'Oscuro',
    roleInstructor: 'Docente',
    roleStudent: 'Estudiante',

    modeLabel: 'Modo:',
    modeHybrid: 'Híbrido (Vivo + Sim)',
    modeLiveOnly: 'Solo Hardware Real',
    trackingActive: 'Tracking Activo',
    trackingPaused: 'Tracking Pausado',
    startSessionBtn: 'Iniciar Sesión',
    stopSaveSessionBtn: 'Detener y Guardar',
    recordingLabel: 'GRAB',
    enableKeyboard: 'Activar Teclado',
    enableMouse: 'Activar Ratón',
    sessionModalTag: 'Experimento Estructurado de QA y Usabilidad',
    sessionModalTitle: 'Iniciar Nueva Sesión de Prueba Agrupada',
    sessionTestName: 'Nombre de la Prueba / Tarea',
    sessionTestNamePh: 'Tarea 1: Validación de Formulario Checkout',
    sessionGroupName: 'Grupo / Condición (para Agrupar A/B)',
    sessionGroupNamePh: 'Grupo A · UI Limpia',
    sessionParticipant: 'Código de Participante (anonimizado)',
    sessionLinkedCard: 'Vincular a Tarjeta del Semester Tracker (opcional)',
    sessionNoCard: 'Ninguna (guardar solo en Sesiones Agrupadas)',
    sessionNotes: 'Notas / Contexto de la Prueba',
    sessionNotesPh: 'Navegador, instrucciones de tarea o defectos de UI evaluados…',
    sessionStartSubmit: 'Comenzar Grabación de Sesión',
    kanbanViewTab: 'Tablero Kanban',
    groupedSessionsTab: 'Sesiones Agrupadas',
    groupComparisonTitle: 'Comparativa Agrupada por Condición / Grupo',
    sessionsWord: 'sesiones',
    avgStressCol: 'Estrés Medio',
    peakStressCol: 'Pico Estrés',
    avgLoadCol: 'Carga Media',
    durationCol: 'Duración',
    participantCol: 'Participante',
    emotionCol: 'Emoción Dominante',
    exportSessionsCsv: 'Exportar Sesiones CSV',
    exportSciReport: 'Reporte Científico (.md)',
    litInterpretationTitle: 'Interpretación Científica Basada en la Literatura',
    abLiteratureTitle: 'Resumen Comparativo A/B (Evidencia Científica)',
    qaRecommendationsTitle: 'Recomendaciones de Calidad de Software (ISO/IEC 25010)',
    noSessionsYet: 'Aún no hay sesiones grabadas. Pulsa "Iniciar Sesión" en la barra superior para grabar y agrupar una prueba.',
    presetLabel: 'Escenario:',
    presets: {
      calm: 'Calma / Flujo',
      joy: 'Alegría Activa',
      stress: 'Estrés Agudo',
      frustrated: 'Frustración',
      fatigued: 'Fatiga / Tristeza',
    },
    calibrateBaseline: 'Calibrar Línea Base (10s)',
    recordingBaseline: 'Grabando línea base en reposo…',
    baselineReady: 'Línea Base Lista',
    recalibrate: 'Recalibrar',
    restLabel: 'Reposo',
    localLabel: 'Local',

    emotions: {
      'Calm / Flow': 'Calma / Flujo',
      'Joy / Engaged': 'Alegría / Compromiso',
      'Stressed / Anxious': 'Estrés / Ansiedad',
      'Frustrated / Angry': 'Frustración / Ira',
      'Fatigued / Sad': 'Fatiga / Tristeza',
      'Alert / Surprised': 'Alerta / Sorpresa',
    },
    emotionsShort: {
      'Calm / Flow': 'Calma',
      'Joy / Engaged': 'Alegría',
      'Stressed / Anxious': 'Estrés',
      'Frustrated / Angry': 'Frust.',
      'Fatigued / Sad': 'Fatiga',
      'Alert / Surprised': 'Alerta',
    },

    fusionLateTag: 'Fusión Tardía Ponderada por Confianza',
    fusionMlpTag: 'MLP Personalizado 26-D',
    confLabel: 'Conf.',
    stressIndex: 'Índice de Estrés',
    cognitiveLoad: 'Carga Cognitiva',
    incongruence: 'Incongruencia',
    vsRest: 'vs reposo',
    circumplexTag: 'Circunplejo de Russell',
    circumplexTitle: 'Espacio Valencia × Activación',
    highArousal: 'ALTA ACTIVACIÓN (+)',
    lowArousal: 'BAJA ACTIVACIÓN (−)',
    negVal: '−Val',
    posVal: '+Val',
    quadStress: 'Estrés / Ira',
    quadJoy: 'Alegría / Flujo',
    quadFatigue: 'Fatiga / Tristeza',
    quadCalm: 'Calma / Relajación',
    legendFace: 'Rostro',
    legendGaze: 'Mirada',
    legendVoice: 'Voz',
    legendKey: 'Teclado',
    legendMouse: 'Ratón',
    timelineTag: 'Flujo Continuo',
    timelineTitle: 'Línea Temporal Afectiva Multimodal',
    valenceScale: 'Valencia (0–100)',
    arousalScale: 'Activación (0–100)',
    activeFusionWeights: 'Pesos Activos de Fusión',

    sourceLive: 'en vivo',
    sourceSimulated: 'simulado',
    sourceOff: 'apagado',

    visionTag: 'FACS + rPPG + Pose Craneal',
    visionTitle: 'Microexpresiones y Pulso',
    enableCam: 'Activar Cámara',
    loadingLabel: 'Cargando…',
    camPlaceholder: 'Activa la webcam para MediaPipe 478 pts, pulso rPPG y pose craneal',
    rppgPulse: 'Pulso rPPG',
    spottedMicroTitle: 'Microexpresiones Detectadas (40–333 ms)',
    spottedMicroEmpty: 'Monitoreando destellos faciales rápidos (inicio–ápice–fin)…',
    poseLabel: 'Pose',
    stabilityLabel: 'Estabilidad',
    asymLabel: 'Asim.',
    aus: {
      AU4: 'AU4 Ceño Fruncido',
      AU23: 'AU23 Labios Tensos',
      AU12: 'AU12 Sonrisa',
      AU6: 'AU6 Mejillas',
      AU1: 'AU1 Ceja Interna',
      AU15: 'AU15 Comisura Baja',
    },

    gazeTag: 'Iris · PERCLOS · Parpadeo',
    gazeTitle: 'Mirada por Webcam',
    fixationStab: 'Estab. Fijación',
    saccadeVel: 'Vel. Sacádica',
    perclosLabel: 'PERCLOS',
    blinkRate: 'Parpadeos',
    blinkDur: 'Dur. Parpadeo',
    gazeEntropy: 'Entropía Mirada',
    gazeVector: 'Mirada',

    voiceTag: 'Web Audio SER · MFCC-13',
    voiceTitle: 'Emoción en Voz',
    enableMic: 'Activar Micro',
    pitchF0: 'Tono (F0)',
    jitterShim: 'Jitter / Shim',
    hnrClarity: 'Claridad HNR',
    speakRate: 'Vel. Habla',
    pauseRatio: 'Ratio Pausas',
    centroidLabel: 'Centroide',
    voicedLabel: 'Voz activa',

    keyboardTag: 'Biometría de Tecleo',
    keyboardTitle: 'Dinámica de Teclado',
    typingPlaceholder:
      'Escribe naturalmente (o prueba Retroceso / Ctrl+Z) para medir tiempo de presión, solapamiento, pausas y ráfagas…',
    keystrokesWindow: 'teclas en ventana de 25s',
    clearBtn: 'Limpiar',
    dwellFlight: 'Presión / Vuelo',
    speedWpm: 'Velocidad (PPM)',
    rolloverLabel: 'Solapamiento',
    backspacePct: 'Errores %',
    pausesOver15: 'Pausas >1.5s',
    burstUndo: 'Ráfaga / Ctrl+Z',
    rhythmIrreg: 'Irregularidad rítmica (CV)',
    stressProxy: 'Estrés teclado',

    mouseTag: 'MouStress + Scroll Frenético',
    mouseTitle: 'Movimiento de Ratón',
    mouseCanvasHint: 'Mueve el ratón o haz scroll para analizar la cinemática',
    jerkTremor: 'Tirón / Temblor',
    scrollThrash: 'Scroll Frenético',
    pathEffic: 'Eficiencia Ruta',
    hoverHesit: 'Duda Pre-Clic',
    overshootsLabel: 'Sobrepasos',
    subPeaks: 'Sub-Picos',
    flipsLabel: 'Giros',
    dwellLabel: 'Clic',
    resetBtn: 'Reiniciar',

    calTag: 'MLP 26-D en Navegador · Validacion Estratificada',
    calTitle: 'Laboratorio de Calibracion ML y Calidad',
    litFusionBtn: 'Fusion Literatura',
    persMlpBtn: 'MLP Personalizado',
    untrainedLabel: 'Sin entrenar',
    calDescPrefix: 'Entrena una red neuronal cliente 26 → 20 (LeakyReLU) → 6 (Softmax) con',
    calDescSplit: 'Division 75% Entrenamiento / 25% Prueba',
    calDescMatrix: 'Matriz de Confusion 6×6',
    calDescMacro: 'Macro-F1',
    calDescOverfit: 'Brecha de Sobreajuste',
    calDescLatency: 'Latencia de inferencia:',
    captureSnapshot: 'Capturar Muestra como',
    seedBalanced: 'Generar 40 Muestras Balanceadas',
    seedImbalanced: 'Demo QA Desbalanceada',
    trainValidate: 'Entrenar y Validar',
    samplesWord: 'muestras',
    trainAccLabel: 'Precision Entrenamiento',
    testAccLabel: 'Precision Prueba',
    macroF1Label: 'Puntuacion Macro-F1',
    overfitGapLabel: 'Brecha Sobreajuste (Entr. − Prueba)',
    lossMatrixTitle: 'Perdida Entropia Cruzada y Matriz de Confusion 6×6 (Prueba)',
    finalLossLabel: 'Perdida Final',
    overfitWarn: 'Riesgo de sobreajuste o desbalance de clases detectado!',
    healthyGen: 'Generalizacion saludable en conjunto de prueba.',
    actualPredHeader: 'Real \\ Pred',
    precRecHeader: 'Prec / Rec',
    calEmptyHint:
      'Captura al menos 6 muestras de 2+ clases (o pulsa Generar 40 Muestras Balanceadas) y presiona Entrenar y Validar para ver la curva de perdida, Macro-F1 y la Matriz de Confusion.',
    liveFeatureVectorTitle: 'Vector Multimodal en Vivo de 26 Caracteristicas (Tensor X)',
    featureNames: [
      'AU4 Ceno Fruncido',
      'AU12 Comisura Sonrisa',
      'AU15 Labio Deprimido',
      'AU23 Presion Labial',
      'Tension Facial',
      'Asimetria Facial',
      'Estabilidad Craneal',
      'Frec. Cardiaca rPPG (norm)',
      'VFC RMSSD rPPG (norm)',
      'Estabilidad de Fijacion',
      'Velocidad Sacadica',
      'Somnolencia PERCLOS (norm)',
      'Duracion Parpadeo (norm)',
      'Entropia de Mirada',
      'Energia RMS de Voz',
      'Tono Vocal F0 (norm)',
      'Jitter Vocal (norm)',
      'Claridad HNR Voz (norm)',
      'Velocidad de Habla (norm)',
      'Tiempo Presion Tecla (norm)',
      'Irregularidad Ritmica Teclado',
      'Tasa de Retroceso/Error',
      'Fluidez Solapamiento Teclas',
      'Tiron / Temblor de Raton',
      'Rectitud de Trayectoria',
      'Scroll Frenetico (norm)',
    ],

    trackerTag: 'Kanban Estilo Vibecoding · Tablero Semestral de Calidad de Software',
    trackerTitle: 'Seguimiento de Pruebas de Usuario del Semestre',
    allCohort: 'Todo el Curso',
    myTests: 'Mis Pruebas',
    exportCsv: 'Exportar CSV',
    newCardBtn: 'Nueva Prueba de Usuario',
    kpiCompletion: 'Avance Semestral',
    kpiSignedOff: 'Pruebas Aprobadas',
    kpiLoggedRuns: 'Sesiones Biosenal',
    kpiMeanStress: 'Estres Promedio',
    kpiMeanLoad: 'Carga Cognitiva Media',
    allFilter: 'Todas',
    isoTags: {
      Usability: 'Usabilidad',
      Reliability: 'Fiabilidad',
      Performance: 'Rendimiento',
      'Privacy / Security': 'Privacidad / Seguridad',
      'ML Quality': 'Calidad ML',
      Maintainability: 'Mantenibilidad',
    },
    columns: {
      backlog: 'Pendientes / Plan',
      in_progress: 'En Progreso / Pruebas',
      qa_review: 'Revision QA / Auditoria',
      completed: 'Completadas / Aprobadas',
    },
    priorities: { high: 'alta', medium: 'media', low: 'baja' },
    formTestTitle: 'Titulo de la Prueba',
    formTestTitlePh: 'Semana 8: Prueba de Estres de Accesibilidad en Formulario',
    formWeek: 'Semana / Sprint',
    formIsoAttr: 'Atributo ISO/IEC 25010',
    formHypothesis: 'Hipotesis / Objetivo de Calidad',
    formHypothesisPh: 'Que defecto de calidad o respuesta afectiva estas evaluando?',
    formChecklist: 'Lista de Aceptacion (un criterio por linea)',
    priorityPrefix: 'Prioridad:',
    cancelBtn: 'Cancelar',
    addToBacklog: 'Anadir a Pendientes',
    dropCardHere: 'Arrastra una tarjeta de prueba aqui',
    ownerLabel: 'Responsable',
    checklistLabel: 'Criterios',
    attachLiveSnapshot: 'Adjuntar Captura en Vivo',
    runsSingular: 'sesion',
    runsPlural: 'sesiones',

    tutorialWelcomePrefix: 'Sesion iniciada como',
    tutorialWelcomeSuffix: 'Puedes reabrir esta guia en cualquier momento desde la barra superior.',
    skipTour: 'Omitir Guia',
    backBtn: 'Anterior',
    nextBtn: 'Siguiente',
    finishTour: 'Finalizar e Iniciar',
    tourSteps: [
      {
        title: 'Bienvenido a NeuroAffect Lab',
        badge: 'Paso 1 de 6 · Introduccion',
        summary:
          'NeuroAffect Lab es un clasificador multimodal de emociones y estres 100% en el navegador, disenado para investigacion y cursos de Calidad de Software.',
        bullets: [
          'Cero video, audio o texto sale de tu navegador — compruebalo en Chrome DevTools → Red.',
          'Fusiona 5 sensores en vivo sobre el Circunplejo de Russell (Valencia × Activacion), Indice de Estres, Carga Cognitiva e Incongruencia Cross-Modal.',
          'Inicia en Modo Hibrido para explorar escenarios realistas al instante o cambia a Solo Hardware Real.',
        ],
      },
      {
        title: '5 Canales de Biosenales Avanzadas',
        badge: 'Paso 2 de 6 · Sensores y Metricas',
        summary: 'Cada periferico que ya tienes actua como un sensor afectivo no intrusivo:',
        bullets: [
          'Webcam Microexpresiones + rPPG: MediaPipe 478 pts, Unidades de Accion FACS (incl. AU23 presion labial y asimetria), Pose Craneal y Pulso/VFC (RMSSD) desde la frente.',
          'Mirada por Webcam: Trayectoria del iris, Estabilidad de Fijacion, Velocidad Sacadica, Duracion de Parpadeo y somnolencia PERCLOS %.',
          'Voz (Web Audio SER): 13 bandas MFCC, Tono F0, Jitter %, Shimmer %, Claridad HNR (dB) y Velocidad de Habla.',
          'Teclado y Raton: Presion/Vuelo, Solapamiento de teclas, Pausas >1.5s, rafagas Ctrl+Z, Tiron/Temblor del raton, Scroll Frenetico, Duda Pre-Clic y Sobrepasos.',
        ],
      },
      {
        title: 'Calibra tu Linea Base en Reposo (Z-Score)',
        badge: 'Paso 3 de 6 · Linea Base Personal',
        summary:
          'Cada persona tiene distinto pulso, velocidad de tecleo y estilo de raton (Freihaut & Göritz, 2021).',
        bullets: [
          'Pulsa "Calibrar Linea Base (10s)" en la barra superior mientras permaneces en calma para registrar tu media y desviacion en reposo.',
          'Una vez calibrado, veras tu puntuacion Δ Z-Score de Estres en vivo (ej. +2.1σ sobre tu reposo).',
          'Observa la Incongruencia Cross-Modal para detectar emociones enmascaradas o ruido de sensores.',
        ],
        ctaLabel: 'Ir al Clasificador en Vivo',
      },
      {
        title: 'Laboratorio ML y Diagnostico de Sobreajuste',
        badge: 'Paso 4 de 6 · Calidad ML',
        summary:
          'Entrena una red neuronal (MLP) de 26 caracteristicas en tu navegador y evalua metricas reales de Calidad de Software/ML.',
        bullets: [
          'Captura muestras etiquetadas en vivo o pulsa "Generar 40 Muestras Balanceadas" para probar de inmediato.',
          'Inspecciona la division 75% Entrenamiento / 25% Prueba, la Matriz de Confusion 6×6, Macro-F1 y la Brecha de Sobreajuste.',
          'Usa "Demo QA Desbalanceada" en clase para demostrar como un 100% en entrenamiento puede ocultar mala generalizacion.',
        ],
        ctaLabel: 'Ir a Calibracion ML',
      },
      {
        title: 'Tablero Kanban de Pruebas del Semestre',
        badge: 'Paso 5 de 6 · Seguimiento Estilo Vibecoding',
        summary:
          'Organiza el progreso de pruebas de usuario de Calidad de Software durante las 16 semanas del semestre.',
        bullets: [
          'Arrastra tarjetas entre Pendientes → En Progreso → Revision QA → Completadas con etiquetas ISO/IEC 25010 y listas de verificacion.',
          'Pulsa "Adjuntar Captura en Vivo" en cualquier tarjeta para guardar Estres, Pulso/VFC, PERCLOS, Scroll Frenetico y latencia p95.',
          'Exporta el progreso semestral completo a CSV o JSON para calificacion o analisis estadistico.',
        ],
        ctaLabel: 'Ir al Seguimiento Semestral',
      },
      {
        title: 'Cuentas de Usuario y Biblioteca Cientifica',
        badge: 'Paso 6 de 6 · Listo para Comenzar',
        summary:
          'Cada estudiante o docente tiene un perfil local aislado con su linea base, muestras ML y tarjetas de prueba.',
        bullets: [
          'Usa el boton de cuenta arriba a la derecha para registrar perfiles de Estudiante o Docente, o alternar rapidamente entre roles.',
          'Los docentes pueden filtrar el tablero por Todo el Curso o por participante.',
          'Explora "Articulos y Librerias" para consultar los 9 articulos revisados por pares y la matriz de librerias WebGPU/WASM.',
        ],
        ctaLabel: 'Explorar Articulos Cientificos',
      },
    ],

    accountTag: 'Autenticacion Local (SHA-256)',
    accountTitle: 'Cuentas de Usuario y Perfiles del Aula',
    profilesTab: 'Perfiles',
    signInTab: 'Iniciar Sesion',
    createAccountTab: 'Crear Cuenta',
    baselineCalibrated: 'Linea Base Calibrada',
    noBaseline: 'Sin Linea Base',
    mlSamplesLabel: 'muestras ML',
    testCardsLabel: 'tarjetas',
    activeLabel: 'Activo',
    switchBtn: 'Cambiar',
    backupLabel: 'Respaldo del Aula (Cuentas, Lineas Base, Muestras y Tablero Kanban):',
    exportBackupBtn: 'Exportar Respaldo JSON',
    restoreJsonBtn: 'Restaurar JSON',
    demoCredsHint: 'Credenciales de demostracion:',
    emailLabel: 'Correo electronico',
    passwordLabel: 'Contrasena',
    signInBtn: 'Iniciar Sesion',
    fullNameLabel: 'Nombre completo',
    roleLabel: 'Rol',
    roleOptionStudent: 'Estudiante / Participante',
    roleOptionInstructor: 'Docente / Profesor',
    cohortLabel: 'Grupo / Seccion',
    passwordHashHint: 'Contrasena (cifrada con Web Crypto SHA-256)',
    createSwitchBtn: 'Crear y Cambiar a Cuenta',

    researchEvidenceTag: 'Evidencia Revisada por Pares',
    researchPapersTitle: 'Articulos Cientificos de Clasificacion Afectiva con ML y Deep Learning',
    algorithmsHeading: 'Algoritmos:',
    featuresHeading: 'Caracteristicas de Biosenales:',
    doiReference: 'DOI / Referencia',
    webStackTag: 'Stack WebGPU / WASM en Cliente',
    webStackTitle: 'Librerias de ML y Biosenales que Corren Directamente en el Navegador',
    tblLibrary: 'Libreria',
    tblModalities: 'Modalidades',
    tblRuntime: 'Motor en Navegador',
    tblModels: 'Modelos Soportados',
    tblLatency: 'Latencia',
    tblStrengths: 'Fortalezas y Limites',
    limitPrefix: 'Limite:',
    archTag: 'Arquitectura del Sistema',
    archTitle: 'Pipeline de Fusion Multimodal Implementado en NeuroAffect Lab',
    archSteps: [
      {
        num: '01',
        title: 'Captura Local Privada',
        body: 'Los 5 flujos de biosenales (Webcam 478 pts + rPPG + Iris, Web Audio MFCC/F0, Teclado y Raton) se procesan 100% localmente sin enviar datos crudos.',
      },
      {
        num: '02',
        title: 'Extraccion por Modalidad',
        body: 'Extrae Unidades FACS, microexpresiones (40–333 ms), Pulso/VFC, PERCLOS, MFCC-13/Jitter/HNR, fluidez de tecleo y sub-movimientos del raton.',
      },
      {
        num: '03',
        title: 'Fusion Tardia Ponderada',
        body: 'Siguiendo a Poria et al. (2017), cada sensor reporta calidad dinamica para degradar suavemente canales ausentes y medir Incongruencia Cross-Modal.',
      },
      {
        num: '04',
        title: 'MLP Personalizado y Validacion',
        body: 'Concatena las 26 caracteristicas normalizadas para entrenar en el navegador con division 75/25, Matriz de Confusion y Z-Score de linea base.',
      },
    ],
    researchModalities: {
      All: 'Todos',
      'Eye Gaze': 'Mirada',
      'Micro-Expressions': 'Microexpresiones',
      'Voice / SER': 'Voz / SER',
      Keyboard: 'Teclado',
      Mouse: 'Raton',
      'Multimodal Fusion': 'Fusion Multimodal',
    },
  },

  de: {
    appTitle: 'NeuroAffect Lab',
    appSubtitle: 'Multimodaler Biosignal-Emotionsklassifikator & Software-Qualitäts-Suite',
    navLive: 'Live-Klassifikator',
    navCalibration: 'ML-Kalibrierung',
    navTracker: 'Semester-Tracker',
    navResearch: 'Papers & Stack',
    guideBtn: 'Anleitung',
    exportJsonBtn: 'JSON',
    themeClear: 'Hell',
    themeDark: 'Dunkel',
    roleInstructor: 'Dozent',
    roleStudent: 'Studierend',

    modeLabel: 'Modus:',
    modeHybrid: 'Hybrid (Live + Sim)',
    modeLiveOnly: 'Nur Live-Hardware',
    trackingActive: 'Tracking AN',
    trackingPaused: 'Tracking Pausiert',
    startSessionBtn: 'Testsitzung starten',
    stopSaveSessionBtn: 'Stoppen & Speichern',
    recordingLabel: 'AUFN',
    enableKeyboard: 'Tastatur an',
    enableMouse: 'Maus an',
    sessionModalTag: 'Strukturiertes Usability- & QA-Experiment',
    sessionModalTitle: 'Neue Gruppierte Testsitzung starten',
    sessionTestName: 'Test- / Aufgabenname',
    sessionTestNamePh: 'Aufgabe 1: Checkout-Formularvalidierung',
    sessionGroupName: 'Gruppe / Bedingung (für A/B-Gruppierung)',
    sessionGroupNamePh: 'Gruppe A · Saubere UI',
    sessionParticipant: 'Teilnehmercode (anonymisiert)',
    sessionLinkedCard: 'Mit Semester-Tracker-Karte verknüpfen (optional)',
    sessionNoCard: 'Keine (nur in Gruppierten Sitzungen speichern)',
    sessionNotes: 'Testnotizen / Kontext',
    sessionNotesPh: 'Browser, Aufgabenstellung oder geprüfte UI-Mängel…',
    sessionStartSubmit: 'Aufzeichnung starten',
    kanbanViewTab: 'Kanban-Board',
    groupedSessionsTab: 'Gruppierte Sitzungen',
    groupComparisonTitle: 'Gruppen- / Bedingungsvergleich (A/B)',
    sessionsWord: 'Sitzungen',
    avgStressCol: 'Ø Stress',
    peakStressCol: 'Max. Stress',
    avgLoadCol: 'Ø Last',
    durationCol: 'Dauer',
    participantCol: 'Teilnehmend',
    emotionCol: 'Dominante Emotion',
    exportSessionsCsv: 'Sitzungen als CSV',
    exportSciReport: 'Wissenschaftsbericht (.md)',
    litInterpretationTitle: 'Literaturbasierte Sitzungsinterpretation',
    abLiteratureTitle: 'A/B-Evidenzübersicht (Peer-Review-Literatur)',
    qaRecommendationsTitle: 'ISO/IEC 25010 QA-Empfehlungen',
    noSessionsYet: 'Noch keine Sitzungen erfasst. Klicke oben auf "Testsitzung starten", um eine Prüfung aufzuzeichnen.',
    presetLabel: 'Profil:',
    presets: {
      calm: 'Ruhe / Flow',
      joy: 'Freude / Aktiv',
      stress: 'Akuter Stress',
      frustrated: 'Frustration',
      fatigued: 'Müdigkeit',
    },
    calibrateBaseline: 'Basislinie kalibrieren (10s)',
    recordingBaseline: 'Ruhe-Basislinie wird erfasst…',
    baselineReady: 'Basislinie bereit',
    recalibrate: 'Neu kalibrieren',
    restLabel: 'Ruhe',
    localLabel: 'Lokal',

    emotions: {
      'Calm / Flow': 'Ruhe / Flow',
      'Joy / Engaged': 'Freude / Engagement',
      'Stressed / Anxious': 'Stress / Angst',
      'Frustrated / Angry': 'Frustration / Ärger',
      'Fatigued / Sad': 'Müdigkeit / Traurigkeit',
      'Alert / Surprised': 'Wachsamkeit / Überraschung',
    },
    emotionsShort: {
      'Calm / Flow': 'Ruhe',
      'Joy / Engaged': 'Freude',
      'Stressed / Anxious': 'Stress',
      'Frustrated / Angry': 'Frust',
      'Fatigued / Sad': 'Müde',
      'Alert / Surprised': 'Wach',
    },

    fusionLateTag: 'Konfidenzgewichtete Spätfusion',
    fusionMlpTag: 'Personalisiertes 26-D MLP',
    confLabel: 'Konf.',
    stressIndex: 'Stress-Index',
    cognitiveLoad: 'Kognitive Last',
    incongruence: 'Inkongruenz',
    vsRest: 'vs Ruhe',
    circumplexTag: 'Russells Circumplex',
    circumplexTitle: 'Valenz × Aktivierungsraum',
    highArousal: 'HOHE AKTIVIERUNG (+)',
    lowArousal: 'NIEDRIGE AKTIVIERUNG (−)',
    negVal: '−Val',
    posVal: '+Val',
    quadStress: 'Stress / Ärger',
    quadJoy: 'Freude / Aktiv',
    quadFatigue: 'Müde / Traurig',
    quadCalm: 'Ruhe / Flow',
    legendFace: 'Gesicht',
    legendGaze: 'Blick',
    legendVoice: 'Stimme',
    legendKey: 'Tastatur',
    legendMouse: 'Maus',
    timelineTag: 'Echtzeit-Strom',
    timelineTitle: 'Multimodale Affekt-Zeitreihe',
    valenceScale: 'Valenz (0–100)',
    arousalScale: 'Aktivierung (0–100)',
    activeFusionWeights: 'Aktive Fusionsgewichte',

    sourceLive: 'live',
    sourceSimulated: 'simuliert',
    sourceOff: 'aus',

    visionTag: 'FACS + rPPG + Kopfpose',
    visionTitle: 'Mikroexpressionen & Puls',
    enableCam: 'Kamera an',
    loadingLabel: 'Laedt…',
    camPlaceholder: 'Webcam aktivieren fuer MediaPipe 478-Pkt FaceMesh, rPPG-Puls & Kopfpose',
    rppgPulse: 'rPPG-Puls',
    spottedMicroTitle: 'Erkannte Mikroexpressionen (40–333 ms)',
    spottedMicroEmpty: 'Ueberwache schnelle mimische Transienten (Beginn–Peak–Ende)…',
    poseLabel: 'Pose',
    stabilityLabel: 'Stabilitaet',
    asymLabel: 'Asym.',
    aus: {
      AU4: 'AU4 Stirnrunzeln',
      AU23: 'AU23 Lippenpressen',
      AU12: 'AU12 Laecheln',
      AU6: 'AU6 Wangenheber',
      AU1: 'AU1 Innenbraue',
      AU15: 'AU15 Mundwinkel ab',
    },

    gazeTag: 'Iris · PERCLOS · Blinzeln',
    gazeTitle: 'Webcam-Blickerfassung',
    fixationStab: 'Fixationsstab.',
    saccadeVel: 'Sakkaden-Geschw.',
    perclosLabel: 'PERCLOS',
    blinkRate: 'Blinzelrate',
    blinkDur: 'Blinzeldauer',
    gazeEntropy: 'Blick-Entropie',
    gazeVector: 'Blick',

    voiceTag: 'Web Audio SER · MFCC-13',
    voiceTitle: 'Stimm-Emotion',
    enableMic: 'Mikro an',
    pitchF0: 'Tonhoehe (F0)',
    jitterShim: 'Jitter / Shim',
    hnrClarity: 'HNR-Klarheit',
    speakRate: 'Sprechrate',
    pauseRatio: 'Pausenanteil',
    centroidLabel: 'Zentroid',
    voicedLabel: 'Stimmhaft',

    keyboardTag: 'Tipp-Biometrie',
    keyboardTitle: 'Tastaturdynamik',
    typingPlaceholder:
      'Tippe natuerlich (oder teste Backspace / Strg+Z) fuer Haltezeit, Rollover-Fluessigkeit, Pausen und Tipp-Bursts…',
    keystrokesWindow: 'Anschlaege im 25s-Fenster',
    clearBtn: 'Leeren',
    dwellFlight: 'Halte / Flug',
    speedWpm: 'Tempo (WPM)',
    rolloverLabel: 'Rollover',
    backspacePct: 'Fehler %',
    pausesOver15: 'Pausen >1,5s',
    burstUndo: 'Burst / Undo',
    rhythmIrreg: 'Rhythmus-Unregelmaessigkeit (CV)',
    stressProxy: 'Tastatur-Stress',

    mouseTag: 'MouStress + Scroll-Hektik',
    mouseTitle: 'Mausbewegung',
    mouseCanvasHint: 'Maus bewegen oder scrollen fuer Kinematik-Analyse',
    jerkTremor: 'Ruck / Tremor',
    scrollThrash: 'Scroll-Hektik',
    pathEffic: 'Pfadeffizienz',
    hoverHesit: 'Hover-Zoegern',
    overshootsLabel: 'Ueberschwinger',
    subPeaks: 'Teil-Peaks',
    flipsLabel: 'Richtungswechsel',
    dwellLabel: 'Klick',
    resetBtn: 'Reset',

    calTag: '26-D MLP im Browser · Stratifizierte Validierung',
    calTitle: 'ML-Kalibrierungslabor & Qualitaetsdiagnostik',
    litFusionBtn: 'Literatur-Fusion',
    persMlpBtn: 'Personalisiertes MLP',
    untrainedLabel: 'Untrainiert',
    calDescPrefix: 'Trainiert ein clientseitiges 26 → 20 (LeakyReLU) → 6 (Softmax) Netz mit',
    calDescSplit: '75% Training / 25% Test-Split',
    calDescMatrix: '6×6 Konfusionsmatrix',
    calDescMacro: 'Macro-F1',
    calDescOverfit: 'Overfitting-Luecke',
    calDescLatency: 'Live-Inferenzlatenz:',
    captureSnapshot: 'Sample erfassen als',
    seedBalanced: '40 Balancierte Samples erzeugen',
    seedImbalanced: 'Unbalancierte QA-Demo',
    trainValidate: 'Trainieren & Validieren',
    samplesWord: 'Samples',
    trainAccLabel: 'Train-Genauigkeit',
    testAccLabel: 'Test-Genauigkeit',
    macroF1Label: 'Macro-F1-Wert',
    overfitGapLabel: 'Overfit-Luecke (Train − Test)',
    lossMatrixTitle: 'Kreuzentropie-Verlust & 6×6 Konfusionsmatrix (Test-Split)',
    finalLossLabel: 'Endverlust',
    overfitWarn: 'Overfitting- oder Klassen-Ungleichgewichtsrisiko erkannt!',
    healthyGen: 'Stabile Generalisierung auf dem Test-Split.',
    actualPredHeader: 'Ist \\ Vorh.',
    precRecHeader: 'Praz / Rec',
    calEmptyHint:
      'Erfasse mindestens 6 Samples ueber 2+ Klassen (oder klicke 40 Balancierte Samples erzeugen) und starte Trainieren & Validieren fuer Verlustkurve, Macro-F1 und Konfusionsmatrix.',
    liveFeatureVectorTitle: 'Live 26-D Multimodaler Merkmalsvektor (Eingabetensor X)',
    featureNames: [
      'AU4 Brauensenker',
      'AU12 Laechelzug',
      'AU15 Mundwinkel ab',
      'AU23 Lippenpressen',
      'Gesichtsspannung',
      'Gesichtsasymmetrie',
      'Kopfstabilitaet',
      'rPPG Herzfrequenz (norm)',
      'rPPG HRV RMSSD (norm)',
      'Fixationsstabilitaet',
      'Sakkadengeschwindigkeit',
      'PERCLOS Muedigkeit (norm)',
      'Blinzeldauer (norm)',
      'Blick-Entropie',
      'Stimme RMS-Energie',
      'Stimme Tonhoehe F0 (norm)',
      'Stimme Jitter (norm)',
      'Stimme HNR-Klarheit (norm)',
      'Sprechgeschwindigkeit (norm)',
      'Tasten-Haltezeit (norm)',
      'Tipp-Rhythmusvarianz',
      'Backspace-Fehlerrate',
      'Tasten-Rollover-Fluessigkeit',
      'Maus-Ruck / Tremor',
      'Maus-Pfadgeradlinigkeit',
      'Maus-Scroll-Hektik (norm)',
    ],

    trackerTag: 'Vibecoding-Kanban · Software-Qualitaets-Semesterboard',
    trackerTitle: 'Semester-Fortschrittstracker fuer Nutzertests',
    allCohort: 'Gesamter Kurs',
    myTests: 'Meine Tests',
    exportCsv: 'CSV exportieren',
    newCardBtn: 'Neue Testkarte',
    kpiCompletion: 'Semester-Fortschritt',
    kpiSignedOff: 'Abgenommene Tests',
    kpiLoggedRuns: 'Biosignal-Läufe',
    kpiMeanStress: 'Mittlerer Stress',
    kpiMeanLoad: 'Mittlere Kogn. Last',
    allFilter: 'Alle',
    isoTags: {
      Usability: 'Benutzbarkeit',
      Reliability: 'Zuverlässigkeit',
      Performance: 'Effizienz',
      'Privacy / Security': 'Datenschutz / Sicherheit',
      'ML Quality': 'ML-Qualität',
      Maintainability: 'Wartbarkeit',
    },
    columns: {
      backlog: 'Backlog / Geplant',
      in_progress: 'In Arbeit / Test',
      qa_review: 'QA-Review / Audit',
      completed: 'Abgeschlossen',
    },
    priorities: { high: 'hoch', medium: 'mittel', low: 'niedrig' },
    formTestTitle: 'Testtitel',
    formTestTitlePh: 'Woche 8: Barrierefreiheits-Stresstest fuer Formulare',
    formWeek: 'Woche / Sprint',
    formIsoAttr: 'ISO/IEC 25010 Qualitaetsmerkmal',
    formHypothesis: 'Testhypothese / Qualitaetsziel',
    formHypothesisPh: 'Welchen Qualitaetsmangel oder affektiven Effekt pruefst du?',
    formChecklist: 'Akzeptanzkriterien (ein Punkt pro Zeile)',
    priorityPrefix: 'Prioritaet:',
    cancelBtn: 'Abbrechen',
    addToBacklog: 'Zum Backlog hinzufuegen',
    dropCardHere: 'Testkarte hier ablegen',
    ownerLabel: 'Verantwortlich',
    checklistLabel: 'Checkliste',
    attachLiveSnapshot: 'Live-Snapshot anhaengen',
    runsSingular: 'Lauf',
    runsPlural: 'Laeufe',

    tutorialWelcomePrefix: 'Angemeldet als',
    tutorialWelcomeSuffix: 'Du kannst diese Anleitung jederzeit oben rechts erneut oeffnen.',
    skipTour: 'Ueberspringen',
    backBtn: 'Zurueck',
    nextBtn: 'Weiter',
    finishTour: 'Abschliessen & Starten',
    tourSteps: [
      {
        title: 'Willkommen bei NeuroAffect Lab',
        badge: 'Schritt 1 von 6 · Ueberblick',
        summary:
          'NeuroAffect Lab ist ein 100% browserbasierter multimodaler Biosignal-Emotions- & Stressklassifikator fuer Forschung und Software-Qualitaetskurse.',
        bullets: [
          'Keine rohen Video-, Audio- oder Tastatureingaben verlassen deinen Browser — pruefbar in Chrome DevTools → Netzwerk.',
          'Verbindet 5 Live-Sensorstroeme zu Russells Circumplex (Valenz × Aktivierung), Stress-Index, Kognitiver Last und Cross-Modal-Inkongruenz.',
          'Startet im Hybrid-Modus fuer sofortige realistische Profile oder reinen Live-Hardware-Betrieb.',
        ],
      },
      {
        title: '5 Erweiterte Multimodale Biosignal-Stroeme',
        badge: 'Schritt 2 von 6 · Sensoren & Metriken',
        summary: 'Jedes vorhandene Peripheriegeraet dient als nicht-invasiver Affekt-Sensor:',
        bullets: [
          'Webcam Mikroexpressionen + rPPG: MediaPipe 478-Pkt FaceMesh, FACS Action Units (inkl. AU23 Lippenpressen & Asymmetrie), Kopfpose sowie Herzfrequenz & HRV (RMSSD).',
          'Webcam-Blickerfassung: Iris-Scanpath, Fixationsstabilitaet, Sakkaden, Blinzeldauer (ms) und PERCLOS-Muedigkeit (%).',
          'Stimme (Web Audio SER): 13-Band-MFCCs, Tonhoehe F0, Jitter %, Shimmer %, HNR (dB) und Sprechrate.',
          'Tastatur & Maus: Halte-/Flugzeit, Rollover-Fluessigkeit, Pausen >1,5s, Strg+Z-Undo, Maus-Ruck, Scroll-Hektik, Hover-Zoegern und Ueberschwinger.',
        ],
      },
      {
        title: 'Ruhe-Basislinie kalibrieren (Z-Score)',
        badge: 'Schritt 3 von 6 · Individuelle Normierung',
        summary:
          'Ruhepuls, Tipprhythmus und Mausmotorik unterscheiden sich stark zwischen Personen (Freihaut & Göritz, 2021).',
        bullets: [
          'Klicke oben auf "Basislinie kalibrieren (10s)", waehrend du entspannt sitzt, um deinen persoenlichen Ruhe-Mittelwert aufzuzeichnen.',
          'Danach zeigt der Stress-Index live deine Abweichung als Δ Z-Score (z. B. +2,1σ ueber Ruhe).',
          'Die Cross-Modal-Inkongruenz erkennt Konflikte zwischen Sensoren (z. B. Hoeflichkeitslaecheln bei hohem Maus-Tremor).',
        ],
        ctaLabel: 'Live-Klassifikator oeffnen',
      },
      {
        title: 'ML-Kalibrierung & Overfitting-Diagnostik',
        badge: 'Schritt 4 von 6 · ML-Qualitaet',
        summary:
          'Trainiere ein 26-Feature Neuronales Netz (MLP) direkt im Browser und pruefe echte ML-Qualitaetsmetriken.',
        bullets: [
          'Erfasse gelabelte Live-Samples oder klicke auf "40 Balancierte Samples erzeugen" fuer einen Schnelltest.',
          'Pruefe den stratifizierten 75%/25%-Split, die 6×6 Konfusionsmatrix, Macro-F1 und die Overfit-Luecke.',
          'Nutze "Unbalancierte QA-Demo" in der Vorlesung, um Overfitting trotz 100% Train-Genauigkeit zu demonstrieren.',
        ],
        ctaLabel: 'Zur ML-Kalibrierung',
      },
      {
        title: 'Semester-Kanban fuer Nutzertests',
        badge: 'Schritt 5 von 6 · Vibecoding-Fortschrittsboard',
        summary:
          'Verfolge Software-Qualitaets-Nutzertests ueber das gesamte Semester in einem schlanken Kanban-Board.',
        bullets: [
          'Ziehe Karten ueber Backlog → In Arbeit → QA-Review → Abgeschlossen inkl. ISO/IEC 25010 Tags und Checklisten.',
          'Klicke auf "Live-Snapshot anhaengen", um Stress, Puls/HRV, PERCLOS, Scroll-Hektik und p95-Latenz direkt an der Karte zu speichern.',
          'Exportiere alle Semesterdaten als CSV oder JSON fuer Bewertung und Statistik.',
        ],
        ctaLabel: 'Zum Semester-Tracker',
      },
      {
        title: 'Benutzerkonten & Forschungsbibliothek',
        badge: 'Schritt 6 von 6 · Startklar',
        summary:
          'Jede Person erhaelt ein lokales Profil mit eigener Basislinie, ML-Samples und Testkarten.',
        bullets: [
          'Oeffne oben rechts das Kontomenue fuer neue Studierenden-/Dozierendenkonten oder schnellen Rollenwechsel.',
          'Dozierende koennen den Tracker ueber den gesamten Kurs oder pro Person filtern.',
          'Im Tab "Papers & Stack" findest du alle 9 begutachteten Fachartikel und WebGPU/WASM-Bibliotheken.',
        ],
        ctaLabel: 'Forschungsartikel ansehen',
      },
    ],

    accountTag: 'Lokale Authentifizierung (SHA-256)',
    accountTitle: 'Benutzerkonten & Kursprofile',
    profilesTab: 'Profile',
    signInTab: 'Anmelden',
    createAccountTab: 'Konto erstellen',
    baselineCalibrated: 'Basislinie kalibriert',
    noBaseline: 'Keine Basislinie',
    mlSamplesLabel: 'ML-Samples',
    testCardsLabel: 'Testkarten',
    activeLabel: 'Aktiv',
    switchBtn: 'Wechseln',
    backupLabel: 'Kurs-Datensicherung (Konten, Basislinien, Samples & Kanban-Board):',
    exportBackupBtn: 'Backup JSON exportieren',
    restoreJsonBtn: 'JSON wiederherstellen',
    demoCredsHint: 'Demo-Zugangsdaten:',
    emailLabel: 'E-Mail',
    passwordLabel: 'Passwort',
    signInBtn: 'Anmelden',
    fullNameLabel: 'Vollstaendiger Name',
    roleLabel: 'Rolle',
    roleOptionStudent: 'Studierend / Teilnehmend',
    roleOptionInstructor: 'Dozierend / Lehrkraft',
    cohortLabel: 'Kurs / Gruppe',
    passwordHashHint: 'Passwort (gehasht via Web Crypto SHA-256)',
    createSwitchBtn: 'Erstellen & wechseln',

    researchEvidenceTag: 'Peer-Reviewte Evidenz',
    researchPapersTitle: 'Wissenschaftliche Papers zur ML- & Deep-Learning-Emotionserkennung',
    algorithmsHeading: 'Algorithmen:',
    featuresHeading: 'Biosignal-Merkmale:',
    doiReference: 'DOI / Referenz',
    webStackTag: 'Clientseitiger WebGPU / WASM Stack',
    webStackTitle: 'ML- & Biosignal-Bibliotheken direkt im Browser',
    tblLibrary: 'Bibliothek',
    tblModalities: 'Modalitaeten',
    tblRuntime: 'Browser-Runtime',
    tblModels: 'Unterstuetzte Modelle',
    tblLatency: 'Latenz',
    tblStrengths: 'Staerken & Grenzen',
    limitPrefix: 'Grenze:',
    archTag: 'Systemarchitektur',
    archTitle: 'Multimodale Fusions-Pipeline in NeuroAffect Lab',
    archSteps: [
      {
        num: '01',
        title: 'Datenschutzfreundliche Edge-Erfassung',
        body: 'Alle 5 Biosignale (Webcam 478-Pkt + rPPG + Iris, Web Audio MFCC/F0, Tastatur & Maus) laufen 100% lokal im Browser.',
      },
      {
        num: '02',
        title: 'Modalitaetsspezifische Merkmale',
        body: 'Extrahiert FACS Action Units, 40–333 ms Mikroexpressionen, Puls/HRV, PERCLOS, MFCC-13/Jitter/HNR, Tippfluessigkeit und Maus-Subbewegungen.',
      },
      {
        num: '03',
        title: 'Konfidenzgewichtete Spaetfusion',
        body: 'Nach Poria et al. (2017) meldet jeder Sensor dynamische Qualitaetsgewichte; fehlende Kanaele fallen auf 0% und Inkongruenz warnt vor Konflikten.',
      },
      {
        num: '04',
        title: 'Personalisiertes MLP & Validierung',
        body: 'Verbindet alle 26 normierten Features fuer In-Browser-Training mit 75/25-Split, Konfusionsmatrix und Ruhe-Z-Score-Basislinie.',
      },
    ],
    researchModalities: {
      All: 'Alle',
      'Eye Gaze': 'Blick',
      'Micro-Expressions': 'Mikroexpressionen',
      'Voice / SER': 'Stimme / SER',
      Keyboard: 'Tastatur',
      Mouse: 'Maus',
      'Multimodal Fusion': 'Multimodale Fusion',
    },
  },
};
